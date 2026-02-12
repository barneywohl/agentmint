import { Command } from 'commander';
import path from 'node:path';
import { readProject } from '../project/store.js';
import { runDoctor } from '../doctor/runDoctor.js';

export const upCommand = new Command('up')
  .description('Provision + export in one go (simple default)')
  .argument('[target]', 'Export target: openclaw|nanoclaw|openwork', 'openclaw')
  .option('-p, --project <dir>', 'Project directory', '.')
  .action(async (target, opts) => {
    const projectDir = path.resolve(process.cwd(), opts.project);
    const proj = await readProject(projectDir);

    // v0: just doctor + export scaffolding.
    // Next: call provider provisioners.
    console.log(`[agentmint] up: project=${projectDir} target=${target}`);

    const report = await runDoctor(projectDir, proj);
    console.log(report.text);

    console.log('\nNext: implement provisioners (bitwarden/1password/telegram/slack) + export wiring.');
  });
