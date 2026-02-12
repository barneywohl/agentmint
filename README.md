# agentmint

Provision agent accounts (secrets, email, chat) and export configs for agent runtimes.

## Goal
One command to bootstrap the boring parts:

```bash
agentmint init
agentmint up openclaw
```

## Status
Very early MVP scaffold. Next steps:
- provider plugins: Bitwarden + 1Password + Telegram + Slack
- `agentmint provision` to create vault items + store tokens safely
- `agentmint export openclaw` to emit ready-to-use configs

## Security
- No secrets printed to stdout by default
- `--reveal` will be explicit if/when supported
