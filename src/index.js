const CHECKS = [
  { id: 'install', points: 9, message: 'Shows install or direct-run instructions.', test: t => /(npm install|pnpm add|yarn add|bun add|npx|npmx|brew install|curl .*install)/i.test(t) },
  { id: 'usage-synopsis', points: 10, message: 'Includes a clear command synopsis.', test: t => /(usage:|command:|\b[a-z0-9][a-z0-9-]+\s+<[^>]+>|\b[a-z0-9][a-z0-9-]+\s+\[[^\]]+\])/i.test(t) },
  { id: 'help-flag', points: 8, message: 'Mentions --help or -h.', test: t => /(--help|-h\b|help flag)/i.test(t) },
  { id: 'options-table', points: 10, message: 'Documents flags/options and their meaning.', test: t => /(\|\s*option\s*\||\|\s*flag\s*\||options?:[\s\S]*(--[a-z0-9-]+))/i.test(t) && /--[a-z0-9-]+/i.test(t) },
  { id: 'examples', points: 10, message: 'Provides copy-pasteable examples.', test: t => /(```(?:bash|sh|shell)?[\s\S]*\b[a-z0-9][a-z0-9-]+\b|examples?:[\s\S]*(npx|node|npm|\$))/i.test(t) },
  { id: 'input-output', points: 8, message: 'Explains input/output behavior.', test: t => /(stdin|stdout|stderr|input file|output file|writes? to|reads? from|pipe|JSON output|--json)/i.test(t) },
  { id: 'exit-codes', points: 9, message: 'Documents exit codes for automation.', test: t => /(exit code|exits? with|status code|returns? 0|non[- ]zero|code 1|code 2)/i.test(t) },
  { id: 'env-vars', points: 7, message: 'Lists environment variables or says none are required.', test: t => /(environment variables?|env vars?|no environment variables)/i.test(t) || /\b[A-Z][A-Z0-9_]{3,}\b/.test(t) },
  { id: 'config', points: 7, message: 'Explains config file behavior or says no config is needed.', test: t => /(config file|configuration|\.rc\b|\.json|\.ya?ml|no config|zero config)/i.test(t) },
  { id: 'ci', points: 7, message: 'Shows CI or script usage.', test: t => /(github actions|ci usage|continuous integration|npm run|\.github\/workflows|run in ci|automation)/i.test(t) },
  { id: 'errors', points: 8, message: 'Explains common errors/troubleshooting.', test: t => /(troubleshooting|common errors|cannot read|permission denied|invalid option|missing file|debug|verbose|fix)/i.test(t) },
  { id: 'version', points: 7, message: 'Mentions versioning or --version.', test: t => /(--version|-v\b|version|semver|changelog)/i.test(t) }
];

export function parseArgs(argv) {
  const options = { file: '', minScore: 80, json: false, help: false, expectFail: false };
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--json') options.json = true;
    else if (arg === '--expect-fail') options.expectFail = true;
    else if (arg === '--min-score') {
      const n = Number(argv[++i]);
      if (!Number.isFinite(n) || n < 0 || n > 100) throw new Error('--min-score must be 0-100');
      options.minScore = n;
    } else if (arg.startsWith('--')) throw new Error(`Unknown option: ${arg}`);
    else if (!options.file) options.file = arg;
    else throw new Error(`Unexpected argument: ${arg}`);
  }
  return options;
}

export function auditCliHelpDocs(markdown, options = {}) {
  const text = String(markdown || '');
  const checks = CHECKS.map(c => ({ id: c.id, points: c.points, passed: c.test(text), message: c.message }));
  const earned = checks.filter(c => c.passed).reduce((s, c) => s + c.points, 0);
  const possible = checks.reduce((s, c) => s + c.points, 0);
  const score = Math.round((earned / possible) * 100);
  const warnings = buildWarnings(text);
  return {
    score,
    minScore: options.minScore ?? 80,
    passed: score >= (options.minScore ?? 80),
    earned,
    possible,
    checks,
    warnings,
    recommendations: checks.filter(c => !c.passed).map(c => recommendationFor(c.id))
  };
}

function buildWarnings(text) {
  const warnings = [];
  if (/--json/i.test(text) && !/(schema|example output|JSON output|machine-readable)/i.test(text)) warnings.push('If --json exists, include a small JSON output example or schema note.');
  if (/delete|remove|clean|write|overwrite/i.test(text) && !/(dry-run|backup|confirm|safe|preview)/i.test(text)) warnings.push('Destructive or write commands should document dry-run, backup, or safety behavior.');
  if (/token|key|secret/i.test(text) && !/(redact|masked|never print|security)/i.test(text)) warnings.push('Secret-related CLIs should document redaction and safe logging behavior.');
  return warnings;
}

function recommendationFor(id) {
  return {
    install: 'Add install instructions and a one-line npx command.',
    'usage-synopsis': 'Add a Usage block like: my-cli <file> [--json] [--min-score 80].',
    'help-flag': 'Mention --help and -h so users can discover options quickly.',
    'options-table': 'Add an options table with each flag, default, and description.',
    examples: 'Add copy-pasteable bash examples for common tasks.',
    'input-output': 'Explain whether the CLI reads files/stdin and writes stdout/stderr/files.',
    'exit-codes': 'Document exit codes 0, 1, and 2 for CI users.',
    'env-vars': 'List environment variables or explicitly say none are required.',
    config: 'Explain config file discovery or say the tool is zero-config.',
    ci: 'Add a GitHub Actions or npm script example.',
    errors: 'Add troubleshooting for missing files, invalid options, and permission problems.',
    version: 'Mention --version, changelog, or semver release policy.'
  }[id] || `Improve ${id}.`;
}

export function formatReport(report) {
  const lines = [`${report.passed ? '✅' : '❌'} cli-help-doctor score: ${report.score}/100 (minimum ${report.minScore})`, ''];
  for (const c of report.checks) lines.push(`${c.passed ? '✅' : '❌'} ${c.id} (+${c.points}) — ${c.message}`);
  if (report.warnings.length) lines.push('', 'Warnings:', ...report.warnings.map(w => `- ${w}`));
  if (report.recommendations.length) lines.push('', 'Recommendations:', ...report.recommendations.map(r => `- ${r}`));
  return lines.join('\n');
}
