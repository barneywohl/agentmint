import path from 'node:path';
import fs from 'fs-extra';
import { AgentmintProject } from '../project/schema.js';

export async function exportOpenclaw(opts: { projectDir: string; outDir: string; project: AgentmintProject }) {
  const { outDir } = opts;

  // Minimal: emit env template + notes.
  const env = [
    '# agentmint (openclaw) export',
    '# By default we do NOT materialize secrets. Store them in your vault provider.',
    '',
    '# Example provider wiring (fill via agentmint provisioners):',
    '# TELEGRAM_BOT_TOKEN=op://vault/item/field  OR bw://item/field',
    '# SLACK_BOT_TOKEN=...',
    ''
  ].join('\n');

  const readme = [
    'agentmint export: openclaw',
    '',
    'Files:',
    '- .env.example (wire tokens/secrets here, preferably via your vault provider)',
    '',
    'Next:',
    '- run `agentmint provision` (coming next) to auto-create vault items and populate refs',
    ''
  ].join('\n');

  await fs.writeFile(path.join(outDir, '.env.example'), env, 'utf8');
  await fs.writeFile(path.join(outDir, 'OPENCLAW_EXPORT.md'), readme, 'utf8');
}
