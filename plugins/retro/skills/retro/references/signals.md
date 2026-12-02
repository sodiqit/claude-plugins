# Signals

What to hunt in a transcript. Return each finding as: pattern, kind (user or friction), evidence pointers (`<file>:L<n>`, two or more unless marked `one-off`), and a suggested destination.

## User signals

How the user works. These usually route to the mode skill, unless they name a repo rule.

- **Response style**: length, tone, language, format, "shorter" or "explain simpler" corrections.
- **Autonomy**: what the user lets the agent do without asking, what they always want asked first.
- **Delegation**: subagents, models per task, parallelism, specialised workflows and skills they reach for.
- **Verification**: what "done" means to them, live repro vs tests, reviewers they run.
- **Code and prose discipline**: principles they cite, style rules, lint and format tools.
- **Process**: worktrees, commits, PRs, review and merge habits.
- **Meta**: fixing a skill mid-task, asking for new skills.

A correction is the strongest signal: the user had to stop the agent. A repeated ask ("again, run the tests first") is a missed rule.

## Agent friction

What the environment cost the agent. These route lower on the ladder than the mode skill.

- **Navigation**: the agent searched long for a file or fact, or missed a hidden dependency between files. Candidate: a navigation pointer or a doc.
- **Automated checks**: the agent made an error a lint, type check, test, or filesystem check could catch. Read the repo's own check commands first: an existing check that sits unwired or silently broken is the finding. A repo with no guardrail at all (no pre-commit hook and no CI job running lint, typecheck or tests) is a finding too.
- **Coding standards**: the reviewer missed a mistake. Classify it: a mechanical violation gets a deterministic check (a custom rule in the repo's linter, a hook, or a CI job, whichever is cheapest there); only a judgement call (cross-file consistency, matching surrounding style) goes into the standards file.
- **Steering bloat**: `AGENTS.md` / `CLAUDE.md`, in the repo or the user's global scope, carries rules that belong in standards or checks.
- **Tool economy**: an expensive tool call (huge output, repeated reads, a token-hungry CLI or MCP) that a script, a flag, or a narrower query would replace.
- **No-ops**: steering lines that change nothing versus the model's default.
- **Information access**: a crucial fact was out of the agent's reach (dev server logs, a third-party service, a dashboard). Candidate: tee the logs to a file, read-only access, a CLI.
