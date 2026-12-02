#!/usr/bin/env node
import { readFileSync } from 'node:fs';

const [keyPath, ...exportPaths] = process.argv.slice(2);
if (!keyPath || exportPaths.length === 0) {
    process.stderr.write('usage: score.mjs <key.json> <export.json|findings.json>...\n');
    process.exit(2);
}
const WINDOW = 10;
const key = JSON.parse(readFileSync(keyPath, 'utf8'));

function hits(canary, finding) {
    return (finding.locations ?? []).some(
        (location) =>
            location.file.endsWith(canary.file) &&
            location.line >= canary.lines[0] - WINDOW &&
            location.line <= canary.lines[1] + WINDOW,
    );
}

const rows = [];
for (const path of exportPaths) {
    const { findings } = JSON.parse(readFileSync(path, 'utf8'));
    const kept = findings.filter((finding) => finding.verdict !== 'rejected');
    const canaries = key.canaries.map((canary) => {
        const matched = findings.filter((finding) => hits(canary, finding));
        const verdict = matched.find((finding) => finding.verdict !== 'rejected')?.verdict ?? matched[0]?.verdict ?? 'missed';
        return { id: canary.id, verdict, findings: matched.map((finding) => finding.id) };
    });
    const canaryIds = new Set(canaries.flatMap((canary) => canary.findings));
    rows.push({
        export: path,
        recall_kept: canaries.filter((canary) => canary.verdict === 'confirmed' || canary.verdict === 'needs_validation').length,
        recall_any: canaries.filter((canary) => canary.verdict !== 'missed').length,
        canaries,
        other_kept: kept.filter((finding) => !canaryIds.has(finding.id)).map((finding) => `${finding.id} [${finding.verdict}/${finding.severity}] ${finding.title}`),
        total: { findings: findings.length, kept: kept.length },
    });
}
process.stdout.write(`${JSON.stringify(rows, null, 2)}\n`);
