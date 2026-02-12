import { Command } from 'commander';
import path from 'node:path';
import fs from 'fs-extra';
import { readProject } from '../project/store.js';
import { exportOpenclaw } from '../exporters/openclaw.js';

export const exportCommand = new Command('export')
  .description('Export runtime config files')
  .argument('[target]', 'openclaw|nanoclaw|openwork', 'openclaw')
  .option('-p, --project <dir>', 'Project directory', '.')
  .option('-o, --out <dir>', 'Output directory', './out')
  .action(async (target, opts) => {
    const projectDir = path.resolve(process.cwd(), opts.project);
    const outDir = path.resolve(process.cwd(), opts.out);
    await fs.ensureDir(outDir);

    const proj = await readProject(projectDir);

    if (target === 'openclaw') {
      await exportOpenclaw({ projectDir, outDir, project: proj });
      console.log(`[agentmint] exported openclaw config to ${outDir}`);
      return;
    }

    throw new Error(`unknown export target: ${target}`);
  });
