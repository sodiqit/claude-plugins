import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, renameSync } from 'node:fs';
import { homedir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';

export const ROOT = join(homedir(), 'security-audit-skill');

function git(cwd, args) {
    return execFileSync('git', ['-C', cwd, ...args], { encoding: 'utf8' }).trim();
}

export function findRepoRoot(path) {
    return git(path, ['rev-parse', '--show-toplevel']);
}

function exportCommit(repoPath, sha, destination) {
    const archive = execFileSync('git', ['-C', repoPath, 'archive', '--format=tar', sha], { maxBuffer: 1 << 30 });
    execFileSync('tar', ['-x', '-C', destination], { input: archive });
    const tree = git(repoPath, ['ls-tree', '-r', sha]);
    for (const line of tree.split('\n')) {
        const match = /^160000 commit ([0-9a-f]+)\t(.+)$/.exec(line);
        if (!match) continue;
        const [, subSha, subPath] = match;
        const subRepo = join(repoPath, subPath);
        if (!existsSync(join(subRepo, '.git'))) continue;
        try {
            git(subRepo, ['cat-file', '-e', `${subSha}^{commit}`]);
        } catch {
            continue;
        }
        const target = join(destination, subPath);
        mkdirSync(target, { recursive: true });
        exportCommit(subRepo, subSha, target);
    }
}

export function snapshot(repoPath, ref) {
    const sha = git(repoPath, ['rev-parse', `${ref}^{commit}`]);
    const common = resolve(repoPath, git(repoPath, ['rev-parse', '--git-common-dir']));
    const repo = basename(dirname(common));
    const dirty = git(repoPath, ['status', '--porcelain']) !== '';
    const repoDir = join(ROOT, repo);
    const target = join(repoDir, `src-${sha.slice(0, 12)}`);
    if (!existsSync(target)) {
        mkdirSync(repoDir, { recursive: true });
        const temporary = mkdtempSync(join(repoDir, '.src-'));
        exportCommit(repoPath, sha, temporary);
        execFileSync('chmod', ['-R', 'a-w', temporary]);
        execFileSync('chmod', ['u+w', temporary]);
        renameSync(temporary, target);
        execFileSync('chmod', ['a-w', target]);
    }
    return { repo, source_ref: sha, checkout_dirty: dirty, target };
}

export function createNumberedDir(parent, prefix) {
    mkdirSync(parent, { recursive: true });
    const used = readdirSync(parent)
        .map((name) => new RegExp(`^${prefix}-(\\d+)$`).exec(name)?.[1])
        .filter(Boolean)
        .map(Number);
    const dir = join(parent, `${prefix}-${used.length === 0 ? 1 : Math.max(...used) + 1}`);
    mkdirSync(dir);
    return dir;
}
