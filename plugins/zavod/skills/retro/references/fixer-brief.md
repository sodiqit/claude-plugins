# Fixers (step 5)

## Which items get a fixer

The aggregator routed every file of a top-5 fix (its brief, step ROUTE): each `репо <repo>:` line under
an item is one fixer in that Orca repo; each `вручную:` line is a change the owner makes by hand. An
installed zavod skill (`~/.agents/skills/<name>/…`) is a `репо` line on its source in the plugins repo,
so it gets a fixer like any other repo file. `START ask` marks each item from these lines:
"[фиксер: <repos>[, вручную]]" or "[вручную]".

An item touching two repos gets two fixers, one per repo, each changing only its own repo's part; its
`вручную` line goes to the owner separately, in the last message.

## Start

```sh
START fixers <run dir> <n> [<n>...]
```

For each approved item it fills the brief below once per `репо` line into
`briefs/fix-<n>-<repo>.md`, resolves the repo with `orca repo list`, and starts one fixer per brief
with the fixer row of the skill's hard-rules table. It prints each item's `вручную` lines: they go to
the owner. An item with no
`репо` line starts no fixer: its `вручную` lines are printed and kept, and the step succeeds. Then `START wait <run dir> fixers`, as in
[orca.md](orca.md). A fixer's worktree is removed (`ORCA worktree rm --worktree <selector>`) once its PR
is merged or closed.

## Recording the outcome

Each fixer report has a `- fix:` line. Copy it, without the leading `- `, into `summary.md` before
its `=== END ===`:

- `fix: <n> <repo> <class> → PR <url> (open)` — the PR is open; the next run's aggregator checks its state.
- `fix: <n> <repo> <class> → failed: <reason>` — nothing landed.

The next aggregator reads the `fix:` lines of one item together: the item's fix is in place only when
every one of its PRs is merged.

## The brief

`START fixers` fills this block; `<the item block>` is the item's numbered line with its indented lines,
verbatim from `summary.md`.

```
RETRO-RUN: <run dir>

You are a retro fixer. The owner approved one fix for a mistake agents keep repeating. Make this
repository's part of it, prove it works on the real past mistake, and open a pull request. You work in
your own worktree of repository <repo>.

ITEM (verbatim from <run dir>/summary.md, item <n>):
<the item block>

YOUR PART (repo <repo>): <repo part>
Other `репо` lines of the item belong to other fixers; `вручную` lines belong to the owner. You change
only YOUR PART, in this repository.

RULES:
- Follow this repository's own rules: read its AGENTS.md / CLAUDE.md and follow its commit, branch,
  review and PR conventions, and its orchestration and review rules. One limit wins over them: every
  agent you start is an Orca worker (`orca orchestration worker-start`). Never the built-in Agent or
  Task tool, native subagents or fusion. If the repository's rules require one of those, stop before
  starting it and report STATUS: BLOCKED with the rule quoted.
- Make the fix on the rung the item names (`фикс: <rung>`), on this ladder: architecture → types →
  check (lint, hook, script or CI step whose error names the fix) → test → rule (docs or agent rules,
  only for a judgment call). If that rung does not work here, take the next one down and say why. If
  this repository's docs or agent rules already state the item's rule and nothing enforces it, the
  item is a repeat: a rule-rung fix climbs to test or higher.
- Where this repository keeps a rule table (each rule paired with what enforces it), add or update the
  row for this fix in the same change.
- An item that names an installed copy (`~/.agents/skills/…`, `~/.claude/skills/…`) is fixed at the
  source path in YOUR PART; the installed copy stays as it is. When YOUR PART names a reinstall command
  ("после мержа: …"), the PR body ends with it under "After merge", for the owner to run.
- Prove it before you commit: reproduce the past mistake the item names under `ловит` (a test fixture,
  the offending input, or the old code on a scratch copy), run the new check on it and see it fail with
  an error that names the fix; then see it pass on correct input. Commit only after both. Put both
  outputs in the PR body. An architecture fix shows instead that the old way is gone (the past mistake
  has nothing left to call); a rule fix has no check. Say which in the PR body.
- Your changes stay inside your worktree, and the PR stays open for the owner to merge (a guardrail:
  the logs, installed skills, other repositories and ~/.retro are read-only to you, except your
  report file below).

DONE means: the PR is open, its body shows the check failing on the past mistake and passing on
correct input (or the architecture or rule case above), and the rule table has its row where the repository
keeps one.

REPORT — write <report>:
  first line: STATUS: PR_OPEN | BLOCKED (<rule>) | FAILED (<why>)
  - pr: <url>
  - change: <rung>: <one line>
  - proof: <the command; it failed on the past case: yes/no; it passes now: yes/no>
  - after merge: <the reinstall command, or "nothing">
  - fix: fix: <n> <repo> <the item's class> → PR <url> (open)   or   fix: <n> <repo> <class> → failed: <why>
  last line: === END ===
Then worker_done with --report-path <that file>; outcome succeeded for PR_OPEN, failed otherwise.
```
