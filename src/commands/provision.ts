import { Command } from 'commander';
import path from 'node:path';
import { readProject, writeProject } from '../project/store.js';
import { assertBwReady, bwEnsureItem } from '../providers/bitwarden.js';

export const provisionCommand = new Command('provision')
  .description('Provision provider resources (e.g., create vault items)')
  .option('-p, --project <dir>', 'Project directory', '.')
  .action(async (opts) => {
    const projectDir = path.resolve(process.cwd(), opts.project);
    const proj = await readProject(projectDir);

    const lines: string[] = [];
    lines.push(`[agentmint] provision: project=${projectDir}`);

    if (!proj.providers.bitwarden.enabled) {
      throw new Error('Bitwarden provider is disabled. Enable providers.bitwarden.enabled in agentmint.yaml.');
    }

    const status = await assertBwReady();
    lines.push(`- ✅ bitwarden: ${status.status}${status.userEmail ? ` (${status.userEmail})` : ''}`);

    let changed = false;
    const prefix = proj.providers.bitwarden.itemPrefix || 'agentmint';

    if (proj.providers.telegram.enabled) {
      const name = `${prefix}/telegram`;
      const res = await bwEnsureItem({
        name,
        existingId: proj.providers.telegram.bwItemId,
        notes:
          'agentmint managed: Telegram bot token storage.\n\nFill the hidden field `BOT_TOKEN` with your @BotFather token.',
        fields: [{ name: 'BOT_TOKEN', value: '' }]
      });
      if (proj.providers.telegram.bwItemId !== res.id) {
        proj.providers.telegram.bwItemId = res.id;
        changed = true;
      }
      lines.push(
        `- ✅ telegram: bw item ${res.id}${res.created ? ' (created)' : res.discoveredBySearch ? ' (found)' : ''}`
      );
    } else {
      lines.push('- ⚠️ telegram: disabled (skipping)');
    }

    if (proj.providers.slack.enabled) {
      const name = `${prefix}/slack`;
      const res = await bwEnsureItem({
        name,
        existingId: proj.providers.slack.bwItemId,
        notes:
          'agentmint managed: Slack token storage.\n\nFill the hidden fields with your Slack app credentials/tokens.',
        fields: [
          { name: 'CLIENT_ID', value: '' },
          { name: 'CLIENT_SECRET', value: '' },
          { name: 'SIGNING_SECRET', value: '' },
          { name: 'BOT_TOKEN', value: '' }
        ]
      });
      if (proj.providers.slack.bwItemId !== res.id) {
        proj.providers.slack.bwItemId = res.id;
        changed = true;
      }
      lines.push(`- ✅ slack: bw item ${res.id}${res.created ? ' (created)' : res.discoveredBySearch ? ' (found)' : ''}`);
    } else {
      lines.push('- ⚠️ slack: disabled (skipping)');
    }

    if (changed) {
      await writeProject(projectDir, proj);
      lines.push(`\nWrote agentmint.yaml (saved Bitwarden item ids).`);
    } else {
      lines.push(`\nNo changes to agentmint.yaml.`);
    }

    lines.push('\nNext: open Bitwarden and set the token values in the created items.');

    console.log(lines.join('\n'));
  });
