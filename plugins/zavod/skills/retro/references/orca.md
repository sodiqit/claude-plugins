# Orca commands for a retro run

Read this before step 2. `ORCA` is the executable `orca skills get orchestration` ran from. Every start
and list here carries `--environment local`. Specs are files (`--spec-file`), never inline text.

## One Run

```sh
ORCA orchestration run-create --environment local --objective "retro <mode>: <run dir>" --json
```

Keep the run id. Every `worker-start` below passes `--run <run id>`.

## Readers (step 2)

One shell command per group of up to 4, each with its own receipt and error file:

```sh
d=<run dir>/briefs
ORCA orchestration worker-start --environment local --run <run id> --spec-file "$d/01-claude.md" \
  --task-title "retro · reader 01-claude" --worktree current \
  --agent claude --model sonnet --effort medium --json >"$d/01-claude.receipt" 2>"$d/01-claude.err" & p1=$!
# … one line per slice of the group …
s=0; wait "$p1" || s=$?; echo "01 exit $s"
for f in "$d"/*.receipt "$d"/*.err; do echo "== $f"; cat "$f"; done
```

Record each `dispatchId`. A receipt with `ok: false` or a `failedStage` is a failed reader: follow its
`nextCommands`, do not start it again, name it in the result. A missing receipt is an unknown outcome:
`worker-list --environment local --run <run id> --json` before anything else.

**Preflight, ~30 seconds after the last start:** `ORCA orchestration worker-read --dispatch <id> --json`
for each reader. A screen stuck on a usage limit, a login or a trust prompt is a failed reader
(`worker-stop --dispatch <id>`); do not answer the prompt for it.

## Waiting

End the turn after the starts; Orca wakes you on each report. No polling, no `check --wait`. Before ending
the turn, arm one reserve timer for the 20-minute budget:

```sh
nohup bash -c 'sleep 1200; exec orca terminal send --terminal "$0" --text "RETRO BUDGET: go on with the reports that are in" --enter' "$ORCA_TERMINAL_HANDLE" >/dev/null 2>&1 &
```

On each wake handle every message:

- `worker_done` — check the report file: first line `STATUS:`, last line `=== END ===`. Complete:
  `worker-release --dispatch <id>`. Missing or cut: one `send --to dispatch:<id> --subject "report
  missing" --body "write <path> now"`; a second miss is `failed (no report)`.
- `question` — `reply --id <message id> --body "decide yourself, state the assumption in the report"`.
- `escalation` with `payload.approval` — `deny --dispatch <id> --prompt <approval id> --reason
  "read-only task"` for a reader or the aggregator.
- `escalation` with `stopReason` — `finished`/`errored`/`needs-input`: one `send` asking for the report;
  `exited`/`lost`: failed.

At `RETRO BUDGET`, go on with the reports that are in; the missing readers are `timed out`. Leave a
timed-out worker running (silence is not proof it stopped) and name it with its dispatch id at the end.

## Aggregator (step 3)

```sh
ORCA orchestration worker-start --environment local --run <run id> --spec-file <run dir>/briefs/aggregator.md \
  --task-title "retro · aggregator" --worktree current --agent claude --model opus --effort high --json
```

Same wait, same timer (20 minutes).

## Fixers (step 5)

The project comes from the item's "where" path: `ORCA repo list --json` gives the repo whose path
contains it. A fix in a skill of this collection goes to the claude-plugins repo; a fix in `~/.agents` or
`~/.claude` that no repo tracks is not a fixer task: show the owner the one-line change instead.

```sh
ORCA orchestration worker-start --environment local --run <run id> --spec-file <run dir>/briefs/fix-<n>.md \
  --task-title "retro · fix <n>" --worktree new-child --repo id:<repoId> --name retro-fix-<n> \
  --agent claude --model opus --effort medium --json
```

A new-child worker is kept open by default: release it (`worker-release --dispatch <id>`) after its
`worker_done`, and remove its worktree (`ORCA worktree rm` per the orca-cli guide) once its PR is merged
or closed.

## Cleanup

`ORCA orchestration worker-list --environment local --run <run id> --terminal-state reclaimable --json`
returns none before the last message.
