import { Command } from 'commander';
import path from 'node:path';
import fs from 'fs-extra';
import { AgentmintProject, defaultProject } from '../project/schema.js';
import { writeProject } from '../project/store.js';

export const initCommand = new Command('init')
  .description('Initialize an agentmint project manifest')
  .option('-p, --project <dir>', 'Project directory', '.')
  .action(async (opts) => {
    const projectDir = path.resolve(process.cwd(), opts.project);
    await fs.ensureDir(projectDir);

    const proj: AgentmintProject = defaultProject();
    await writeProject(projectDir, proj);

    console.log(`Initialized agentmint project at ${projectDir}`);
    console.log(`Manifest: ${path.join(projectDir, 'agentmint.yaml')}`);
  });
