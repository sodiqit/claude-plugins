# Orca commands for a retro run

Read this before step 2. `START` is `node <this skill>/scripts/start`; `ORCA` is the executable
`orca skills get orchestration` ran from. `START` owns every start, every wait and the budgets: it
creates the Run, starts workers in groups of 4 with the agent, model, effort and worktree of the hard-rules
table, writes `briefs/<name>.receipt` and `.err` per worker, and keeps `<run dir>/workers.json`. Your
part is filling briefs, running `START`, and handling the mail it shows you. Write every multi-line
text to a file first (a brief, a `--body-file`); heredocs and inline loops stay out of a retro run.

## Starting

```sh
START readers <run dir>                # step 2: one reader per slice of plan.json
START aggregator <run dir>             # step 3: writes <run dir>/routes.md, then starts the aggregator
START fixers <run dir> <n> [<n>...]    # step 5: one fixer per repo of each approved item
```

Each refuses to start anything when a brief is missing, unfilled, or does not match the plan, and
prints why: fix the brief and run the same command again. It refuses a brief that already has a
receipt: a worker is started once. A start that prints "start failed" or "unknown outcome" is a failed
worker: `START wait` names it in the result; run the recovery commands in its receipt only if the
owner asks, and never start it again.

## Waiting

```sh
START wait <run dir> readers|aggregator|fixers
```

One call is one Orca wait (`orca orchestration check --wait`, at most 9 minutes): run it with a
10-minute tool timeout (Claude Code Bash `timeout: 600000`). It prints the mail that arrived, then one
line per worker (`done`, `running` or `failed`, with the reason) and one verdict:

- `WAIT AGAIN` — answer the mail below, then run the same command again.
- `PHASE DONE` — every worker is done or failed: go to the next step.
- `BUDGET OVER` — the budget (20 minutes from the last start for readers and the aggregator, 60 for
  fixers) is spent: go on with the reports that are in. The workers still running are `timed out`;
  they stay running (silence is not proof a worker stopped) and are named with their dispatch ids at the end.

Both last verdicts store the result in `workers.json` (`phases.<phase>.result`: `done`, `failed`,
`timedOut`, one line each, reason included). FAILED READERS in the aggregator brief is copied from it.

`START wait` handles the mechanical cases itself: it releases a worker whose report is in, reminds a
worker that settled without a complete report once and fails it if the reminder brings nothing, and
stops a worker parked on a usage limit, login or trust prompt. Your part is the two kinds of mail
that need an answer:

- `question` — `ORCA orchestration reply --id <message id> --body "decide yourself, state the
  assumption in the report"`.
- `escalation` with `payload.approval` from a reader or the aggregator — `ORCA orchestration deny
  --dispatch <id> --prompt <approval id> --reason "read-only task"`. A fixer's approval goes to the
  owner.

Other mail (`worker_done`, an escalation with `stopReason`) needs no action: the next wait reads the
worker's state.

## Cleanup

`ORCA orchestration worker-list --environment local --run <run id from workers.json> --terminal-state
reclaimable --json` returns none before the last message.
