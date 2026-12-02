#!/usr/bin/env node
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const laneDir = process.argv[2];
const mode = process.argv[3] ?? 'swarm';
const triage = JSON.parse(readFileSync(join(laneDir, 'TRIAGE.json'), 'utf8'));
const attributionPath = join(laneDir, 'attribution.json');
const attribution = existsSync(attributionPath) ? JSON.parse(readFileSync(attributionPath, 'utf8')) : {};

function toVerdict(finding) {
    if (finding.verdict !== 'true_positive') return 'rejected';
    return finding.verify_verdict === 'exploitable' ? 'confirmed' : 'needs_validation';
}

function locations(finding) {
    const seen = new Map();
    const add = (file, line) => {
        if (!file) return;
        const key = `${file}:${line}`;
        if (!seen.has(key)) seen.set(key, { file, line });
    };
    add(finding.file, finding.line ?? 0);
    for (const link of finding.first_links ?? []) {
        const match = /^(.+?):(\d+)/.exec(link);
        if (match) add(match[1], Number(match[2]));
    }
    return [...seen.values()];
}

const findings = (triage.findings ?? [])
    .filter((finding) => finding.verdict !== 'duplicate')
    .map((finding) => ({
        id: `harness:${finding.id}`,
        title: finding.title,
        verdict: toVerdict(finding),
        severity: finding.severity ? finding.severity.toLowerCase() : null,
        root_cause: finding.rationale ?? '',
        locations: locations(finding),
        native: { file: 'TRIAGE.json', id: finding.id },
        found_by: attribution[finding.id]?.found_by ?? ['plain'],
        verified_by: attribution[finding.id]?.verified_by ?? ['plain'],
    }));

writeFileSync(join(laneDir, 'export.json'), `${JSON.stringify({ lane: 'harness', mode, findings }, null, 2)}\n`);
process.stdout.write(`${findings.length} findings\n`);
