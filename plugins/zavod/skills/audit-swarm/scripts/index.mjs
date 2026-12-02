#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const repoDir = process.argv[2];
if (!repoDir) {
    process.stderr.write('usage: index.mjs <~/security-audit-skill/<repo>>\n');
    process.exit(2);
}

function readJson(path) {
    try {
        return JSON.parse(readFileSync(path, 'utf8'));
    } catch {
        return null;
    }
}

function countLines(path) {
    if (!existsSync(path)) return 0;
    return readFileSync(path, 'utf8').split('\n').filter((line) => line.trim() !== '').length;
}

function verdicts(findings) {
    const counts = { confirmed: 0, needs_validation: 0, rejected: 0 };
    for (const finding of findings) counts[finding.verdict] = (counts[finding.verdict] ?? 0) + 1;
    return `${counts.confirmed}/${counts.needs_validation}/${counts.rejected}`;
}

const runs = readdirSync(repoDir)
    .filter((name) => /^run-\d+$/.test(name))
    .sort((a, b) => Number(a.slice(4)) - Number(b.slice(4)));

const runRows = [];
const modelCounts = new Map();
for (const run of runs) {
    const runDir = join(repoDir, run);
    const meta = readJson(join(runDir, 'run.json')) ?? {};
    const swarm = readJson(join(runDir, 'swarm.json')) ?? {};
    const lanesDir = join(runDir, 'lanes');
    const lanes = existsSync(lanesDir) ? readdirSync(lanesDir) : [];
    let workers = countLines(join(runDir, 'dispatches.jsonl'));
    const laneCells = [];
    for (const lane of lanes) {
        workers += countLines(join(lanesDir, lane, 'dispatches.jsonl'));
        const exported = readJson(join(lanesDir, lane, 'export.json'));
        laneCells.push(`${lane}: ${exported ? verdicts(exported.findings) : 'none'}`);
        for (const finding of exported?.findings ?? []) {
            if (finding.verdict === 'rejected') continue;
            for (const model of finding.found_by ?? []) {
                const key = `${lane} ${model}`;
                modelCounts.set(key, (modelCounts.get(key) ?? 0) + 1);
            }
        }
    }
    const judged = readJson(join(runDir, 'swarm', 'findings.json'));
    runRows.push(
        `| ${run} | ${meta.label ?? ''} | ${swarm.plain ? 'plain' : 'swarm'} | ${(swarm.scope ?? []).join(', ')} | ${laneCells.join('; ')} | ${judged ? verdicts(judged.findings) : '-'} | ${workers} |`,
    );
}

const modelRows = [...modelCounts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([key, count]) => `| ${key} | ${count} |`);

const text = [
    '# Audit runs',
    '',
    'Verdicts are confirmed/needs_validation/rejected. Workers count the Orca workers of the run.',
    '',
    '| Run | Label | Mode | Scope | Lanes | Judge | Workers |',
    '| --- | --- | --- | --- | --- | --- | --- |',
    ...runRows,
    '',
    '## Kept findings by lane and model',
    '',
    '| Lane and model | Findings |',
    '| --- | --- |',
    ...modelRows,
    '',
].join('\n');
writeFileSync(join(repoDir, 'INDEX.md'), text);
process.stdout.write(`${runs.length} runs indexed\n`);
