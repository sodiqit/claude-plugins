---
name: retro
disable-model-invocation: true
description: Find the mistakes agents keep repeating (sessions, prorab runs, Kowalski, bot memory) and propose fixes that make them impossible, through a fixed set of Orca workers. `/retro [<session id|path>]` · `/retro week [--since <date>]` · `--project <repo>` for one repository.
---

# retro

**Every agent of this run is an Orca worker started with `orca orchestration worker-start`. Never the
built-in Agent or Task tool, never native subagents, never fusion, never a Workflow.** Not "when it seems
worth it": always, and only these roles, models and counts. If Orca is not running (`orca status --json`
fails), say so and stop; do not fall back to anything else.

Why so strict: the point of this skill is that two `/retro` runs look the same. The owner's main complaint
was retros that sometimes started agents and sometimes did not, used native subagents or random models.
Every choice below is fixed so that nobody has to explain the run again.

## Hard rules

| Role | Who | Launch | How many |
| --- | --- | --- | --- |
| coordinator | you, who ran `/retro` | — | 1 |
| reader | Orca worker | `--agent claude --model sonnet --effort medium --worktree current` | exactly one per slice the slicer printed (1 in session mode, at most 10) |
| aggregator | Orca worker | `--agent claude --model opus --effort high --worktree current` | 1 |
| fixer | Orca worker | `--agent claude --model opus --effort medium --worktree new-child --repo <repo>` | one per repo of each fix the owner approved |

`scripts/start` holds this table and is the one way workers are started, waited on and budgeted: every
start and every wait of a run is a `START` call (Flow).

1. **You never read the logs.** Not a transcript, not a slice, not `state.json`. You run the slicer,
   write briefs, start workers, wait, show the summary, ask, start fixers. Reading the logs yourself is
   how a retro turns into a one-agent retro.
2. **The slicer decides the reader count.** Start exactly the slices in `plan.json`: no more, no
   fewer, no merging, no splitting, no skipping a small one.
3. **Models and efforts are the ones in the table**, set by `scripts/start`. Readers and the
   aggregator work alone: their briefs forbid subagents and Orca workers. A fixer starts only the Orca
   workers its repository's review rules require.
4. **Nothing is applied without the owner's yes**, given to the top 5 shown at step 4.
5. **The run directory is the record:** `~/.retro/<YYYYMMDD-HHMM>-<mode>[-<project>]/` with `plan.json`,
   `slices/`, `briefs/`, `reports/`, `workers.json`, `routes.md`, `summary.md`, `ask.md`. The slicer creates it; nothing of the run is written
   inside a repository except by a fixer, in its own worktree.
6. **Every brief starts with the line `RETRO-RUN: <run dir>`.** The slicer skips sessions that carry it,
   so a retro never reads its own workers next week.

## Modes

- `/retro` — the current session (`CLAUDE_CODE_SESSION_ID` or `CODEX_THREAD_ID`).
- `/retro <session id | path to .jsonl>` — one Claude Code or Codex session.
- `/retro week [--since <YYYY-MM-DD>]` — the last 7 days (or from `--since`) of every source:
  Claude Code transcripts (owner sessions, bots, Orca workers), Codex sessions, prorab runs
  (`~/.prorab/*/*/state.json`), Kowalski (`~/projects/pm-kit/projects/*/retro/ledger.jsonl`,
  `learned/*.md`; read only — Kowalski runs its own lessons engine), and dated lines added to
  `~/.orca/bots/*/MEMORY.md`.
  Owner sessions (someone typed into them) fill the slices first and keep every owner message; worker
  runs, exec runs and automations are compressed to brief, failures, review rounds and final report.
- `--project <repo>` (an Orca repo name or a path) narrows either mode to one repository: its Claude
  and Codex sessions (cwd in the repository or any of its worktrees, Orca workspaces included), its
  prorab runs, and its Kowalski: every pm-kit project whose `pm.json` `repo.path` is in the repository
  brings its bot's sessions (cwd in the bot home under `~/.orca/bots/`), its ledger and `learned/*.md`,
  and its bot's dated `MEMORY.md` lines. `/retro --project <repo>` with no session is
  `slice week --project <repo>` (the last 7 days); with a session, the slicer refuses one from another
  repository. The slicer decides membership by git common dir, or Orca's repo id for a deleted worktree.

## Flow

`START` is `node <this skill>/scripts/start`. Orca's guide owns the mail rules: run
`orca skills get orchestration` once before step 2. Briefs are text for agents: before writing the first
brief, call the Skill tool with "writing-for-agents" (in Codex: `$writing-for-agents`) and fill every
brief by it. `summary.md` is for the owner and keeps the aggregator's format. Read
[references/orca.md](references/orca.md) before step 2: it says what each `START` verdict means and how
to answer the mail a wait shows you.

1. **Slice.** `node <this skill>/scripts/slice week [--since <date>] [--project <repo>]` or
   `node <this skill>/scripts/slice session [<id|path>] [--project <repo>]`. It prints the plan and writes
   `<run dir>/plan.json`. Show the owner its `PLAN:` line as printed (`N slices[ · project <name> (<path>)[ + <bot> (<counts>)]] · <sources> · <window> · owner msgs kept: N/M · <run dir>`),
   plus the `DROPPED:` lines as they are. A non-zero exit (including a failed redaction check) stops the run:
   show the error, start nothing.
2. **Readers.** For each slice in `plan.json`, fill [references/reader-brief.md](references/reader-brief.md)
   into `briefs/NN-<source>.md` (report path `reports/NN-<source>.md`). Then `START readers <run dir>`,
   and `START wait <run dir> readers` until it prints `PHASE DONE` or `BUDGET OVER`. A reader that
   fails, stops or times out is named in the result with its reason; it is never silently skipped and never
   replaced by your own reading.
3. **Aggregator.** Fill [references/aggregator-brief.md](references/aggregator-brief.md) into
   `briefs/aggregator.md` with the paths of the reports that arrived, the failed readers from
   `workers.json`, and `previousSummaries` from `plan.json`. Then `START aggregator <run dir>` and
   `START wait <run dir> aggregator` the same way. Its output is `<run dir>/summary.md`, in Russian.
4. **Ask.** `START ask <run dir>` writes `<run dir>/ask.md`: the "fix did not hold" lines and the short
   numbered line of each top-5 item, marked "[фиксер: <repos>]" or "[вручную]" from the aggregator's routing
   ([references/fixer-brief.md](references/fixer-brief.md) says how). Ask the owner exactly that text,
   which ends with the question:
   - you are an Orca worker (your prompt has a preamble with Task and Dispatch IDs):
     `START ask <run dir> --send --from <your handle from the preamble>`, which passes `ask.md` to
     `orca orchestration ask`;
   - otherwise: show the printed text in this chat.
   Then stop the turn and wait for the answer (numbers, "all", or "none"). An empty top 5 asks
   nothing, and "none" applies nothing: go to step 6.
5. **Fix.** `START fixers <run dir> <approved numbers>` in one call, from the items `START ask` showed: one fixer per `репо` line of each
   approved item, in that repo. It prints each item's "вручную" lines: they go to the owner in the last
   message (`START` also keeps them in `workers.json`, `manual`). Then `START wait <run dir> fixers`. When a fixer reports, append its `fix:` line to
   `summary.md` ([references/fixer-brief.md](references/fixer-brief.md), "Recording the outcome"); the
   next run reads it to tell a fix that held from one that did not.
6. **Clean up.** `START wait` releases every worker whose report is in. A fixer's worktree is removed
   after its PR is merged or abandoned (its own repo's rules decide). Before the last message,
   `worker-list --run <run id> --terminal-state reclaimable` returns none.

## The last message

In the owner's language, short: the run directory; readers N/N (name the failed ones); what was applied
with PR links and the reinstall commands from the fixer reports; the "вручную" changes left to the owner;
the timed-out workers with their dispatch ids; what was dropped by the slicer (from the plan).
