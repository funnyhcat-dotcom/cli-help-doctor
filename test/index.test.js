import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { auditCliHelpDocs, formatReport, parseArgs } from '../src/index.js';

const good = readFileSync(new URL('../examples/good.md', import.meta.url), 'utf8');
const bad = readFileSync(new URL('../examples/bad.md', import.meta.url), 'utf8');

test('good docs score highly', () => {
  const report = auditCliHelpDocs(good, { minScore: 90 });
  assert.equal(report.passed, true);
  assert.ok(report.score >= 95);
});

test('bad docs fail with recommendations', () => {
  const report = auditCliHelpDocs(bad, { minScore: 80 });
  assert.equal(report.passed, false);
  assert.ok(report.score < 30);
  assert.ok(report.recommendations.some(r => r.includes('Usage block')));
});

test('warnings catch unsafe docs', () => {
  const report = auditCliHelpDocs('Deletes secrets with --json token key.', { minScore: 1 });
  assert.ok(report.warnings.length >= 2);
});

test('formats readable report', () => {
  assert.match(formatReport(auditCliHelpDocs(bad)), /cli-help-doctor score/);
});

test('parses args', () => {
  assert.deepEqual(parseArgs(['README.md', '--min-score', '90', '--json']), { file: 'README.md', minScore: 90, json: true, help: false, expectFail: false });
});
