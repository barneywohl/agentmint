import { z } from 'zod';

export const AgentmintProjectSchema = z.object({
  version: z.string().default('0.0.1'),
  providers: z
    .object({
      bitwarden: z
        .object({
          enabled: z.boolean().default(false),
          /** Prefix for items created by agentmint, e.g. "agentmint/telegram" */
          itemPrefix: z.string().default('agentmint')
        })
        .default({ enabled: false, itemPrefix: 'agentmint' }),
      onepassword: z.object({
        enabled: z.boolean().default(false)
      }).default({ enabled: false }),
      telegram: z
        .object({
          enabled: z.boolean().default(false),
          /** Bitwarden item id where the Telegram bot token is stored */
          bwItemId: z.string().optional()
        })
        .default({ enabled: false }),
      slack: z
        .object({
          enabled: z.boolean().default(false),
          /** Bitwarden item id where Slack tokens/secrets are stored */
          bwItemId: z.string().optional()
        })
        .default({ enabled: false })
    })
    .default({
      bitwarden: { enabled: false, itemPrefix: 'agentmint' },
      onepassword: { enabled: false },
      telegram: { enabled: false },
      slack: { enabled: false }
    }),
  exports: z.object({
    openclaw: z.object({ enabled: z.boolean().default(true) }).default({ enabled: true })
  }).default({ openclaw: { enabled: true } })
});

export type AgentmintProject = z.infer<typeof AgentmintProjectSchema>;

export function defaultProject(): AgentmintProject {
  return AgentmintProjectSchema.parse({});
}
