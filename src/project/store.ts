import path from 'node:path';
import fs from 'fs-extra';
import YAML from 'yaml';
import { AgentmintProject, AgentmintProjectSchema } from './schema.js';

const MANIFEST = 'agentmint.yaml';

export async function readProject(projectDir: string): Promise<AgentmintProject> {
  const p = path.join(projectDir, MANIFEST);
  if (!(await fs.pathExists(p))) {
    throw new Error(`agentmint manifest not found: ${p} (run agentmint init)`);
  }
  const raw = await fs.readFile(p, 'utf8');
  const obj = YAML.parse(raw);
  return AgentmintProjectSchema.parse(obj);
}

export async function writeProject(projectDir: string, proj: AgentmintProject): Promise<void> {
  const p = path.join(projectDir, MANIFEST);
  const yaml = YAML.stringify(proj);
  await fs.writeFile(p, yaml, 'utf8');
}
