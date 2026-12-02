# Fixers (step 5)

## Which items get a fixer

Before asking the owner (step 4), sort each top-5 item by its "where" path. `ORCA repo list --json`
gives the repo whose path contains it: that item can get a fixer. A path no Orca repo contains (a file
in `~/.agents`, `~/.claude`, a bot folder) gets no fixer: show it in step 4 marked "вручную" with its
one-line change, and the owner applies it by hand. Never start a fixer with `--worktree current` or in
another repository to get around this.

## Start

```sh
ORCA orchestration worker-start --environment local --run <run id> --spec-file <run dir>/briefs/fix-<n>.md \
  --task-title "retro · fix <n>" --worktree new-child --repo id:<repoId> --name retro-fix-<n> \
  --agent claude --model opus --effort medium --json
```

One fixer per approved item, all started in parallel (groups of up to 4). A new-child worker is kept open
by default: release it (`worker-release --dispatch <id>`) after its `worker_done`, and remove its
worktree (`ORCA worktree rm --worktree <selector>`) once its PR is merged or closed.

## Recording the outcome

Append one line per fixer to `summary.md`, before its `=== END ===`:

- `fix: <n> <class> → PR <url> (open)` — the PR is open; the next run's aggregator checks its state.
- `fix: <n> <class> → failed: <reason>` — nothing landed.

Only a merged PR counts as a fix that can "not hold". The aggregator checks `gh pr view <url> --json
state` for each `fix:` line it reads.

## The brief

One brief per approved item, `briefs/fix-<n>.md`. Copy the item's line from `summary.md` verbatim into
ITEM; change nothing else.

```
RETRO-RUN: <run dir>

You are a retro fixer. The owner approved one fix for a mistake agents keep repeating. Make it, prove it
works on the real past mistake, and open a pull request. You work in your own worktree of this
repository.

ITEM (verbatim from <run dir>/summary.md, item <n>):
  <the item line>

RULES:
- Follow this repository's own rules: read its AGENTS.md / CLAUDE.md and follow its commit, branch,
  review and PR conventions, and its orchestration and review rules. One limit wins over them: every
  agent you start is an Orca worker (`orca orchestration worker-start`). Never the built-in Agent or
  Task tool, native subagents or fusion. If the repository's rules require one of those, stop before
  starting it and report STATUS: BLOCKED with the rule quoted.
- Make the fix at the level the item names. If that level does not work here, take the next one down
  the list (architecture → types → lint/hook/script → test → skill line → AGENTS.md/MEMORY.md) and say
  why.
- Prove it: run the new check against the past mistake the item quotes (reproduce it in a test fixture,
  or run the hook/lint on the offending input) and show it fails there, then passes on correct input.
  Put both outputs in the PR body.
- Your changes stay inside your worktree, and the PR stays open for the owner to merge (a guardrail:
  the logs, ~/.retro and other repositories are read-only to you).

DONE means: the PR is open, and its body shows the check failing on the past mistake and passing on
correct input.

REPORT — write <run dir>/reports/fix-<n>.md:
  first line: STATUS: PR_OPEN | BLOCKED (<rule>) | FAILED (<why>)
  - pr: <url>
  - change: <one line>
  - proof: <the command; it failed on the past case: yes/no; it passes now: yes/no>
  last line: === END ===
Then worker_done with --report-path <that file>; outcome succeeded for PR_OPEN, failed otherwise.
```
