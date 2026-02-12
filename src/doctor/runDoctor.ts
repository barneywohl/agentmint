import { AgentmintProject } from '../project/schema.js';
import { assertBwReady, bwCliPresent, bwGetStatus, BitwardenError } from '../providers/bitwarden.js';

export type DoctorReport = {
  ok: boolean;
  text: string;
};

export async function runDoctor(projectDir: string, proj: AgentmintProject): Promise<DoctorReport> {
  const lines: string[] = [];
  lines.push(`[agentmint doctor] project: ${projectDir}`);

  let ok = true;

  // Bitwarden: validate CLI + auth/unlock when enabled.
  if (!proj.providers.bitwarden.enabled) {
    lines.push('- ⚠️ bitwarden: disabled (enable in agentmint.yaml) | Install bw CLI and run `bw login` + `export BW_SESSION=$(bw unlock --raw)`.');
    ok = false;
  } else {
    if (!(await bwCliPresent())) {
      lines.push('- ❌ bitwarden: enabled, but `bw` CLI not found on PATH');
      lines.push('  hint: Install Bitwarden CLI (`bw`) and re-run.');
      ok = false;
    } else {
      try {
        const st = await bwGetStatus();
        if (st.status === 'unlocked') {
          lines.push(`- ✅ bitwarden: enabled + unlocked${st.userEmail ? ` (${st.userEmail})` : ''}`);
        } else if (st.status === 'locked') {
          lines.push('- ❌ bitwarden: enabled, but vault is locked');
          lines.push('  hint: `export BW_SESSION=$(bw unlock --raw)`');
          ok = false;
        } else {
          lines.push('- ❌ bitwarden: enabled, but not logged in');
          lines.push('  hint: `bw login` then `export BW_SESSION=$(bw unlock --raw)`');
          ok = false;
        }
      } catch (e) {
        lines.push('- ❌ bitwarden: enabled, but status check failed');
        lines.push(`  hint: ${(e as Error).message}`);
        ok = false;
      }

      // If unlocked, also sanity-check that commands requiring session succeed.
      try {
        await assertBwReady();
      } catch (e) {
        if (e instanceof BitwardenError) {
          lines.push(`  hint: ${e.message}`);
          ok = false;
        }
      }
    }
  }

  // Other providers (v0): just ensure they're enabled.
  const checks: Array<{ name: string; enabled: boolean; hint: string }> = [
    { name: '1password', enabled: proj.providers.onepassword.enabled, hint: 'Install op CLI and sign in (`op signin`).' },
    { name: 'telegram', enabled: proj.providers.telegram.enabled, hint: 'Create a bot token via @BotFather; we will store it in the vault.' },
    { name: 'slack', enabled: proj.providers.slack.enabled, hint: 'Create a Slack app + OAuth; we will store tokens in the vault.' }
  ];

  for (const c of checks) {
    if (!c.enabled) {
      lines.push(`- ⚠️ ${c.name}: disabled (enable in agentmint.yaml) | ${c.hint}`);
      ok = false;
    } else {
      lines.push(`- ✅ ${c.name}: enabled`);
    }
  }

  if (proj.providers.telegram.enabled || proj.providers.slack.enabled) {
    if (!proj.providers.bitwarden.enabled) {
      lines.push('\nNote: telegram/slack secrets provisioning currently requires Bitwarden (enable providers.bitwarden.enabled).');
      ok = false;
    } else {
      lines.push('\nNext: run `agentmint provision` to create/find Bitwarden items for tokens.');
    }
  }

  return { ok, text: lines.join('\n') };
}
