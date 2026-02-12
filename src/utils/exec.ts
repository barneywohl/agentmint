import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export type ExecResult = {
  stdout: string;
  stderr: string;
  exitCode: number;
};

export async function execFileText(
  file: string,
  args: string[],
  opts?: { cwd?: string; env?: NodeJS.ProcessEnv }
): Promise<ExecResult> {
  try {
    const { stdout, stderr } = await execFileAsync(file, args, {
      cwd: opts?.cwd,
      env: opts?.env,
      maxBuffer: 1024 * 1024 * 10
    });
    return { stdout: String(stdout ?? ''), stderr: String(stderr ?? ''), exitCode: 0 };
  } catch (err: any) {
    // execFile throws on non-zero exits.
    const stdout = String(err?.stdout ?? '');
    const stderr = String(err?.stderr ?? '');
    const exitCode = typeof err?.code === 'number' ? err.code : 1;
    return { stdout, stderr, exitCode };
  }
}
