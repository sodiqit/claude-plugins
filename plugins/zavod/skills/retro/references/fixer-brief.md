# Fixer brief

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
- This repository's own rules come first: read its AGENTS.md / CLAUDE.md and follow its commit, branch,
  review and PR conventions (its orchestration and review rules too, if it has them). Where they and
  this brief disagree, the repository wins and you say so in your report.
- Make the fix at the level the item names. If that level does not work here, take the next one down
  the list (architecture → types → lint/hook/script → test → skill line → AGENTS.md/MEMORY.md) and say
  why.
- Prove it: run the new check against the past mistake the item quotes (reproduce it in a test fixture,
  or run the hook/lint on the offending input) and show it fails there, then passes on correct input.
  Put both outputs in the PR body.
- Do not touch the logs, ~/.retro, other repositories, or anything outside your worktree. Do not merge.
- Do the work yourself, or with the review workers this repository's own rules require.

REPORT — write <run dir>/reports/fix-<n>.md:
  first line: STATUS: PR_OPEN | FAILED (<why>)
  - pr: <url>
  - change: <one line>
  - proof: <the command; it failed on the past case: yes/no; it passes now: yes/no>
  last line: === END ===
Then worker_done with --report-path <that file>; outcome succeeded for PR_OPEN, failed for FAILED.
```
