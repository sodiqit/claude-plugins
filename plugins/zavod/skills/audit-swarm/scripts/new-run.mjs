#!/usr/bin/env node
import { mkdirSync, writeFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { createNumberedDir, findRepoRoot, ROOT, snapshot } from './lib.mjs';

const args = { positional: [] };
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--target') args.target = argv[++i];
    else if (argv[i] === '--repo') args.repo = argv[++i];
    else if (argv[i] === '--label') args.label = argv[++i];
    else args.positional.push(argv[i]);
}

let facts;
if (args.target) {
    if (!args.repo) throw new Error('--target needs --repo <name>');
    facts = { repo: args.repo, source_ref: basename(resolve(args.target)), checkout_dirty: false, target: resolve(args.target) };
} else {
    const [repoPath = process.cwd(), ref = 'HEAD'] = args.positional;
    facts = snapshot(findRepoRoot(resolve(repoPath)), ref);
}
const runDir = createNumberedDir(join(ROOT, facts.repo), 'run');
for (const sub of ['lanes', 'swarm']) mkdirSync(join(runDir, sub));
const result = { ...facts, label: args.label ?? null, run_dir: runDir, workspace: ROOT };
writeFileSync(join(runDir, 'run.json'), `${JSON.stringify(result, null, 2)}\n`);
process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
