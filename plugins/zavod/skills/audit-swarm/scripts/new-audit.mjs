#!/usr/bin/env node
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { createNumberedDir, findRepoRoot, ROOT, snapshot } from './lib.mjs';

const args = { ref: 'HEAD', budget: 3000, positional: [] };
const argv = process.argv.slice(2);
for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--ref') args.ref = argv[++i];
    else if (argv[i] === '--budget') args.budget = Number(argv[++i]);
    else args.positional.push(argv[i]);
}

const facts = snapshot(findRepoRoot(resolve(args.positional[0] ?? process.cwd())), args.ref);
const CODE = /\.(ts|tsx|js|jsx|mjs|cjs|sol|py|go|rs|sh)$/;
const SKIP = new Set(['node_modules', 'dist', 'build', 'out', 'coverage', 'cache', '.git', '.nx', '.turbo', '.next']);
const TEST_DIR = new Set(['__tests__', 'test', 'tests', 'e2e', 'fixtures', '__mocks__', 'testing']);
const TEST_FILE = /\.(spec|test)\.[a-z]+$|\.t\.sol$/;

const vendored = new Set();
const modules = join(facts.target, '.gitmodules');
if (existsSync(modules)) for (const match of readFileSync(modules, 'utf8').matchAll(/path = (.+)/g)) vendored.add(match[1].trim());

function scan(dir) {
    const node = { dir: relative(facts.target, dir) || '.', source: 0, tests: 0, files: 0, own: 0, children: [] };
    for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        const rel = relative(facts.target, path);
        if (SKIP.has(name) || vendored.has(rel)) continue;
        if (statSync(path).isDirectory()) {
            const child = scan(path);
            if (child.source + child.tests === 0) continue;
            if (TEST_DIR.has(name)) {
                node.tests += child.source + child.tests;
                continue;
            }
            node.children.push(child);
            node.source += child.source;
            node.tests += child.tests;
            node.files += child.files;
        } else if (CODE.test(name)) {
            const lines = readFileSync(path, 'utf8').split('\n').filter((line) => line.trim() !== '').length;
            if (TEST_FILE.test(name)) node.tests += lines;
            else {
                node.source += lines;
                node.own += lines;
                node.files += 1;
            }
        }
    }
    return node;
}

function split(node, out) {
    const big = node.source > args.budget && node.children.some((child) => child.source > 0);
    if (!big) {
        if (node.source > 0) out.push({ dir: node.dir, source_lines: node.source, test_lines: node.tests, files: node.files });
        return out;
    }
    if (node.own > 0) out.push({ dir: `${node.dir}/*`, source_lines: node.own, test_lines: 0, files: null });
    for (const child of node.children) split(child, out);
    return out;
}

const units = split(scan(facts.target), []);
const auditDir = createNumberedDir(join(ROOT, facts.repo, 'audits'), 'audit');
const audit = { ...facts, ref: args.ref, budget: args.budget, audit_dir: auditDir, workspace: ROOT, created_at: new Date().toISOString() };
writeFileSync(join(auditDir, 'audit.json'), `${JSON.stringify(audit, null, 2)}\n`);
writeFileSync(join(auditDir, 'map.json'), `${JSON.stringify(units, null, 2)}\n`);
process.stdout.write(`${JSON.stringify({ ...audit, units }, null, 2)}\n`);
