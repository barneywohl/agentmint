import { execFileText } from '../utils/exec.js';

export type BwStatus = {
  status: 'unauthenticated' | 'locked' | 'unlocked';
  serverUrl?: string;
  userEmail?: string;
  userId?: string;
  lastSync?: string;
};

export class BitwardenError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'BitwardenError';
  }
}

export async function bwCliPresent(): Promise<boolean> {
  const res = await execFileText('bw', ['--version']);
  return res.exitCode === 0;
}

export async function bwGetStatus(): Promise<BwStatus> {
  const res = await execFileText('bw', ['status']);
  if (res.exitCode !== 0) {
    // If bw isn't installed, status will also fail; keep message actionable.
    throw new BitwardenError(
      `Failed to run \`bw status\` (exit ${res.exitCode}). Is the Bitwarden CLI installed and on PATH?\n${res.stderr || res.stdout}`
    );
  }

  try {
    return JSON.parse(res.stdout) as BwStatus;
  } catch {
    throw new BitwardenError(`Unexpected output from \`bw status\` (expected JSON):\n${res.stdout}`);
  }
}

export async function assertBwReady(): Promise<BwStatus> {
  if (!(await bwCliPresent())) {
    throw new BitwardenError('Bitwarden CLI not found. Install `bw` and ensure it is on your PATH.');
  }

  const status = await bwGetStatus();

  if (status.status === 'unauthenticated') {
    throw new BitwardenError('Bitwarden CLI is not logged in. Run `bw login` then `export BW_SESSION=$(bw unlock --raw)` and re-run.');
  }

  if (status.status === 'locked') {
    throw new BitwardenError('Bitwarden vault is locked. Run `export BW_SESSION=$(bw unlock --raw)` and re-run.');
  }

  return status;
}

export type BwField = { name: string; value: string; type?: number };

function safeJsonParse<T>(raw: string, what: string): T {
  try {
    return JSON.parse(raw) as T;
  } catch {
    throw new BitwardenError(`Unexpected output from Bitwarden CLI while reading ${what} (expected JSON):\n${raw}`);
  }
}

export async function bwGetItem(id: string): Promise<any> {
  const res = await execFileText('bw', ['get', 'item', id]);
  if (res.exitCode !== 0) {
    throw new BitwardenError(`Failed to get Bitwarden item ${id} (exit ${res.exitCode}).\n${res.stderr || res.stdout}`);
  }
  return safeJsonParse<any>(res.stdout, `item ${id}`);
}

export async function bwFindItemByName(name: string): Promise<{ id: string; name: string } | null> {
  const res = await execFileText('bw', ['list', 'items', '--search', name]);
  if (res.exitCode !== 0) {
    throw new BitwardenError(`Failed to search Bitwarden items (exit ${res.exitCode}).\n${res.stderr || res.stdout}`);
  }
  const items = safeJsonParse<any[]>(res.stdout, 'item search');
  const exact = items.find((it) => it?.name === name);
  const it = exact ?? items[0];
  if (!it?.id) return null;
  return { id: String(it.id), name: String(it.name ?? '') };
}

export async function bwCreateSecureNote(params: {
  name: string;
  notes?: string;
  fields?: BwField[];
}): Promise<{ id: string }> {
  const item = {
    type: 2, // secureNote
    name: params.name,
    notes: params.notes ?? '',
    fields: (params.fields ?? []).map((f) => ({
      name: f.name,
      value: f.value,
      // 1 = hidden field in bw CLI
      type: typeof f.type === 'number' ? f.type : 1
    }))
  };

  const res = await execFileText('bw', ['create', 'item', JSON.stringify(item)]);
  if (res.exitCode !== 0) {
    throw new BitwardenError(`Failed to create Bitwarden item (exit ${res.exitCode}).\n${res.stderr || res.stdout}`);
  }
  const created = safeJsonParse<any>(res.stdout, 'create item');
  if (!created?.id) {
    throw new BitwardenError(`Bitwarden CLI returned unexpected create response (missing id):\n${res.stdout}`);
  }
  return { id: String(created.id) };
}

export async function bwEnsureItem(params: {
  name: string;
  notes?: string;
  fields?: BwField[];
  existingId?: string;
}): Promise<{ id: string; created: boolean; discoveredBySearch: boolean }> {
  if (params.existingId) {
    // Validate it exists.
    await bwGetItem(params.existingId);
    return { id: params.existingId, created: false, discoveredBySearch: false };
  }

  const found = await bwFindItemByName(params.name);
  if (found?.id) {
    return { id: found.id, created: false, discoveredBySearch: true };
  }

  const created = await bwCreateSecureNote({
    name: params.name,
    notes: params.notes,
    fields: params.fields
  });
  return { id: created.id, created: true, discoveredBySearch: false };
}
