#!/usr/bin/env node
import { Command } from 'commander';
import { upCommand } from './commands/up.js';
import { initCommand } from './commands/init.js';
import { doctorCommand } from './commands/doctor.js';
import { exportCommand } from './commands/export.js';
import { provisionCommand } from './commands/provision.js';

const program = new Command();
program
  .name('agentmint')
  .description('Provision agent accounts (secrets/email/chat) and export configs for agent runtimes')
  .version('0.0.1');

program.addCommand(initCommand);
program.addCommand(upCommand);
program.addCommand(doctorCommand);
program.addCommand(provisionCommand);
program.addCommand(exportCommand);

program.parseAsync(process.argv);
