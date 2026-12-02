#!/usr/bin/env node
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const laneDir = process.argv[2];
const mode = process.argv[3] ?? 'swarm';
const records = JSON.parse(readFileSync(join(laneDir, 'findings.json'), 'utf8'));
const attributionPath = join(laneDir, 'attribution.json');
const attribution = existsSync(attributionPath) ? JSON.parse(readFileSync(attributionPath, 'utf8')) : {};

function locations(record) {
    const seen = new Map();
    for (const entry of [...(record.trace ?? []), ...(record.evidence ?? [])]) {
        if (!entry.file) continue;
        const key = `${entry.file}:${entry.line ?? 0}`;
        if (!seen.has(key)) seen.set(key, { file: entry.file, line: entry.line ?? 0 });
    }
    return [...seen.values()];
}

const findings = (Array.isArray(records) ? records : records.findings ?? []).map((record) => ({
    id: `cloudflare:${record.fingerprint}`,
    title: record.title,
    verdict: record.verdict,
    severity: record.severity?.overall_severity ?? null,
    root_cause: record.root_cause ?? record.claimed_root_cause ?? '',
    locations: locations(record),
    native: { file: 'findings.json', id: record.fingerprint },
    found_by: attribution[record.fingerprint]?.found_by ?? ['plain'],
    verified_by: attribution[record.fingerprint]?.verified_by ?? ['plain'],
}));

writeFileSync(join(laneDir, 'export.json'), `${JSON.stringify({ lane: 'cloudflare', mode, findings }, null, 2)}\n`);
process.stdout.write(`${findings.length} findings\n`);
