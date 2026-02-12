import { Command } from 'commander';
import path from 'node:path';
import { readProject } from '../project/store.js';
import { runDoctor } from '../doctor/runDoctor.js';

export const doctorCommand = new Command('doctor')
  .description('Validate provider configuration and show missing steps')
  .option('-p, --project <dir>', 'Project directory', '.')
  .action(async (opts) => {
    const projectDir = path.resolve(process.cwd(), opts.project);
    const proj = await readProject(projectDir);
    const report = await runDoctor(projectDir, proj);
    console.log(report.text);
  });
