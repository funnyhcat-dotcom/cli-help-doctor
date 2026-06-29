#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { auditCliHelpDocs, formatReport, parseArgs } from '../src/index.js';

function main(argv) {
  let options;
  try { options = parseArgs(argv); } catch (error) { console.error(error.message); return 2; }
  if (options.help) {
    console.log(`cli-help-doctor

Usage:
  cli-help-doctor <README.md|help.txt> [--min-score 80] [--json] [--expect-fail]

Checks whether a CLI project explains usage clearly:
  - install and npx/global/local usage
  - command synopsis, options, examples, stdin/stdout/files
  - exit codes, env vars, config files, CI usage, troubleshooting

Examples:
  cli-help-doctor README.md
  cli-help-doctor README.md --min-score 90 --json`);
    return 0;
  }
  if (!options.file) { console.error('Missing file. Run: cli-help-doctor <README.md|help.txt>'); return 2; }
  let text;
  try { text = readFileSync(resolve(options.file), 'utf8'); } catch (error) { console.error(`Cannot read ${options.file}: ${error.message}`); return 2; }
  const report = auditCliHelpDocs(text, options);
  console.log(options.json ? JSON.stringify(report, null, 2) : formatReport(report));
  const passed = report.score >= options.minScore;
  if (options.expectFail) return passed ? 1 : 0;
  return passed ? 0 : 1;
}
process.exitCode = main(process.argv.slice(2));
