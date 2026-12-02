#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const auditDir = process.argv[2];
if (!auditDir) {
    process.stderr.write('usage: summary.mjs <audit-dir>\n');
    process.exit(2);
}

function readJson(path) {
    try {
        return JSON.parse(readFileSync(path, 'utf8'));
    } catch {
        return null;
    }
}

const SEVERITY = ['critical', 'high', 'medium', 'low', 'informational'];
const rank = (severity) => (SEVERITY.includes(severity) ? SEVERITY.indexOf(severity) : SEVERITY.length);
const audit = readJson(join(auditDir, 'audit.json')) ?? {};
const plan = readJson(join(auditDir, 'plan.json')) ?? { scopes: [] };

function readFindings(runDir) {
    const judged = readJson(join(runDir, 'swarm', 'findings.json'));
    if (judged) return judged.findings;
    const lanesDir = join(runDir, 'lanes');
    if (!existsSync(lanesDir)) return [];
    return readdirSync(lanesDir).flatMap((lane) => readJson(join(lanesDir, lane, 'export.json'))?.findings ?? []);
}

const scopeRows = [];
const kept = [];
for (const scope of plan.scopes) {
    const findings = scope.run_dir ? readFindings(scope.run_dir) : [];
    const count = (verdict) => findings.filter((finding) => finding.verdict === verdict).length;
    scopeRows.push(
        `| ${scope.id} | ${scope.priority} | ${scope.status} | ${count('confirmed')}/${count('needs_validation')}/${count('rejected')} | ${scope.run_dir ?? '-'} |`,
    );
    for (const finding of findings) {
        if (finding.verdict === 'rejected') continue;
        const location = finding.locations?.[0];
        kept.push({ ...finding, scope: scope.id, run: scope.run_dir, where: location ? `${location.file}:${location.line}` : '-' });
    }
}
kept.sort((a, b) => rank(a.severity) - rank(b.severity) || (a.verdict === 'confirmed' ? 0 : 1) - (b.verdict === 'confirmed' ? 0 : 1));

const cell = (text) => String(text ?? '').replaceAll('|', '/').replaceAll('\n', ' ');
const text = [
    `# Audit ${audit.audit_dir?.split('/').pop() ?? ''}`,
    '',
    `Commit \`${audit.source_ref ?? '?'}\`. Snapshot \`${audit.target ?? '?'}\`.`,
    '',
    '## Scopes',
    '',
    'Verdicts are confirmed/needs_validation/rejected.',
    '',
    '| Scope | Priority | Status | Verdicts | Run |',
    '| --- | --- | --- | --- | --- |',
    ...scopeRows,
    '',
    '## Kept findings',
    '',
    '| Severity | Verdict | Scope | Finding | Where | Run |',
    '| --- | --- | --- | --- | --- | --- |',
    ...kept.map((f) => `| ${f.severity ?? '-'} | ${f.verdict} | ${f.scope} | ${cell(f.title)} | \`${cell(f.where)}\` | ${f.run} |`),
    '',
];
writeFileSync(join(auditDir, 'SUMMARY.md'), text.join('\n'));
process.stdout.write(`${kept.length} kept findings in ${plan.scopes.length} scopes\n`);
