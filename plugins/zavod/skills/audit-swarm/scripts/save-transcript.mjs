#!/usr/bin/env node
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const [marker, destination] = process.argv.slice(2);
if (!marker || !destination) {
    process.stderr.write('usage: save-transcript.mjs <marker-text> <destination-dir>\n');
    process.exit(2);
}

function walk(dir, out) {
    if (!existsSync(dir)) return out;
    for (const name of readdirSync(dir)) {
        const path = join(dir, name);
        const info = statSync(path);
        if (info.isDirectory()) walk(path, out);
        else if (name.endsWith('.jsonl')) out.push({ path, mtime: info.mtimeMs });
    }
    return out;
}

const since = Date.now() - 3 * 24 * 3600 * 1000;
const candidates = [
    ...walk(join(homedir(), '.claude', 'projects'), []),
    ...walk(join(homedir(), '.codex', 'sessions'), []),
].filter((file) => file.mtime > since && !file.path.includes('/subagents/'));

function isPromptLine(line) {
    let entry;
    try {
        entry = JSON.parse(line);
    } catch {
        return false;
    }
    if (entry.type === 'user') return typeof entry.message?.content === 'string' || entry.message?.content?.some?.((part) => part.type === 'text');
    if (entry.type === 'response_item') return entry.payload?.role === 'user';
    if (entry.type === 'event_msg') return entry.payload?.type === 'user_message';
    return false;
}

const matches = candidates.filter((file) => {
    const text = readFileSync(file.path, 'utf8');
    if (!text.includes(marker)) return false;
    const firstLine = text.split('\n').find((line) => line.includes(marker));
    return firstLine !== undefined && isPromptLine(firstLine);
});
if (matches.length === 0) {
    process.stderr.write(`no transcript holds: ${marker}\n`);
    process.exit(1);
}
matches.sort((a, b) => b.mtime - a.mtime);
const chosen = matches[0];
mkdirSync(destination, { recursive: true });
cpSync(chosen.path, join(destination, 'session.jsonl'));
const subagents = chosen.path.replace(/\.jsonl$/, '');
if (existsSync(join(subagents, 'subagents'))) cpSync(join(subagents, 'subagents'), join(destination, 'subagents'), { recursive: true });
process.stdout.write(`${JSON.stringify({ source: chosen.path, destination, other_matches: matches.length - 1 })}\n`);
