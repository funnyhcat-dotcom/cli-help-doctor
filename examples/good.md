# ship-cleaner

Zero-config CLI for removing generated build files safely.

## Install

```bash
npx ship-cleaner . --dry-run
npm install -g ship-cleaner
```

## Usage

```text
Usage: ship-cleaner <path> [--dry-run] [--json] [--verbose] [--config ship-cleaner.json]
```

Run `ship-cleaner --help` or `ship-cleaner -h` for all options. Run `ship-cleaner --version` to print the current semver version. See the changelog for release notes.

## Options

| Option | Default | Description |
|---|---:|---|
| `--dry-run` | `false` | Preview files without deleting anything. |
| `--json` | `false` | Print machine-readable JSON output to stdout. |
| `--verbose` | `false` | Print skipped files and troubleshooting details to stderr. |
| `--config <file>` | none | Read configuration from a JSON or YAML config file. |

## Input and output

The CLI reads an input file or directory path. It prints a summary to stdout, diagnostics to stderr, and never overwrites output files. JSON output includes `deleted`, `skipped`, and `errors` arrays.

## Environment variables

No environment variables are required. `SHIP_CLEANER_TOKEN` is supported for private registry checks and is masked in logs; secrets are never printed.

## Exit codes

| Code | Meaning |
|---:|---|
| 0 | Completed successfully. |
| 1 | Unsafe files were found or checks failed. |
| 2 | Invalid option, missing file, permission denied, or unreadable config file. |

## CI usage

```yaml
- run: npm run clean:check
- run: npx ship-cleaner . --dry-run --json
```

## Troubleshooting

- `Cannot read path`: check file permissions.
- `Invalid option`: run with `--help`.
- Use `--verbose` to debug skipped files.
