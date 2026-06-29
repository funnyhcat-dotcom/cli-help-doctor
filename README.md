# cli-help-doctor

A zero-dependency CLI that audits a command-line tool README or `--help` text for real user friendliness.

It checks whether users can quickly answer: how do I install it, how do I run it, what do flags mean, what goes to stdout, what exit codes mean in CI, and how do I fix common errors?

## Run

```bash
npx cli-help-doctor README.md
```

## Usage

```text
cli-help-doctor <README.md|help.txt> [--min-score 80] [--json] [--expect-fail]
```

Run `cli-help-doctor --help` or `cli-help-doctor -h` to print help. Run `cli-help-doctor --version` through npm package metadata/changelog when released.

## Options

| Option | Default | Description |
|---|---:|---|
| `--min-score <0-100>` | `80` | Minimum score required for exit code 0. |
| `--json` | `false` | Print machine-readable JSON output to stdout. |
| `--expect-fail` | `false` | Invert exit status for bad fixture tests. |
| `--help` | `false` | Print help text. |

## Input and output

The CLI reads one Markdown or text file. It writes the report to stdout and errors to stderr. JSON output includes score, checks, warnings, and recommendations.

## Environment variables

No environment variables are required. No tokens, keys, or secrets are read.

## Configuration

No config file is needed; the tool is zero-config by design.

## Exit codes

| Code | Meaning |
|---:|---|
| 0 | Score met the threshold. |
| 1 | Score was below the threshold. |
| 2 | Missing file, invalid option, or unreadable file. |

## CI usage

```yaml
- name: Audit CLI docs
  run: npx cli-help-doctor README.md --min-score 85
```

## Troubleshooting

- `Cannot read`: verify the file path and permissions.
- `Unknown option`: run `cli-help-doctor --help`.
- Low score: copy the recommendations into your README checklist.

## Development

```bash
npm test
npm run check
```

## Changelog / version

This project follows semver. See `CHANGELOG.md` for version history.
