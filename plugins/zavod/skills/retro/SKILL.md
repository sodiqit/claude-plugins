---
name: retro
disable-model-invocation: true
description: Find the mistakes agents keep repeating (sessions, prorab runs, Kowalski, bot memory) and propose fixes that make them impossible, through a fixed set of Orca workers. `/retro [<session id|path>]` · `/retro week [--since <date>]`.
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
| fixer | Orca worker | `--agent claude --model opus --effort medium --worktree new-child --repo <project>` | one per fix the owner approved |

1. **You never read the logs.** Not a transcript, not a slice, not `state.json`. You run the slicer,
   write briefs, start workers, wait, show the summary, ask, start fixers. Reading the logs yourself is
   how a retro turns into a one-agent retro.
2. **The slicer decides the reader count.** Start exactly the slices in `plan.json`: no more, no
   fewer, no merging, no splitting, no skipping a small one.
3. **Models and efforts are the ones in the table.** No `--model` from habit, no "a quick one with haiku",
   no codex reader. Workers do the work themselves: their briefs forbid subagents and Orca workers.
4. **Nothing is applied without the owner's yes**, given in this chat to the top 5 shown.
5. **The run directory is the record:** `~/.retro/<YYYYMMDD-HHMM>-<mode>/` with `plan.json`,
   `slices/`, `briefs/`, `reports/`, `summary.md`. The slicer creates it; nothing of the run is written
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

## Flow

Orca's guides own the flags, mail and cleanup: run `orca skills get orchestration` once before step 2.
Briefs are text for agents: before writing the first brief, call the Skill tool with "writing-for-agents"
(in Codex: `$writing-for-agents`) and fill every brief by it. `summary.md` is for the owner and keeps the
aggregator's format.
The commands for starting, waiting and cleanup are in [references/orca.md](references/orca.md): read it
before step 2. The fixer commands are in the fixer brief, read at step 4.

1. **Slice.** `node <this skill>/scripts/slice week [--since <date>]` or
   `node <this skill>/scripts/slice session [<id|path>]`. It prints the plan and writes
   `<run dir>/plan.json`. Show the owner one line: `N slices · <sources> · <window> · owner msgs kept: N/M · <run dir>`,
   plus the `DROPPED:` lines as they are. A non-zero exit (including a failed redaction check) stops the run:
   show the error, start nothing.
2. **Readers.** For each slice in `plan.json`, fill [references/reader-brief.md](references/reader-brief.md)
   into `briefs/NN-<source>.md` (report path `reports/NN-<source>.md`). Start all readers in parallel
   (groups of up to 4 per shell command), then wait. Budget: 20 minutes from the last start. A reader that
   fails, stops or times out is named in the result with its reason; it is never silently skipped and never
   replaced by your own reading.
3. **Aggregator.** Fill [references/aggregator-brief.md](references/aggregator-brief.md) with the paths
   of the reports that arrived, the failed readers, and `previousSummaries` from `plan.json`; start it;
   wait (budget 20 minutes). Its output is `<run dir>/summary.md`, in Russian.
4. **Ask.** Read [references/fixer-brief.md](references/fixer-brief.md) ("Which items get a fixer").
   Show the owner the "fix did not hold" lines and the top 5 of `summary.md` exactly as written, each
   marked "фиксер" or "вручную", then ask which to apply (numbers, "all", or "none"). Stop the turn and
   wait for the answer.
5. **Fix.** For each approved "фиксер" item, fill the fixer brief and start one fixer in the repository
   the fix belongs to (commands in the same file). When a fixer reports, append its `fix:` line to
   `summary.md`; the next run reads it to tell a fix that held from one that did not.
6. **Clean up.** Release every worker as soon as its report is read; a fixer's worktree is removed after
   its PR is merged or abandoned (its own repo's rules decide). Before the last message,
   `worker-list --run <run id> --terminal-state reclaimable` returns none.

## The last message

In the owner's language, short: the run directory; readers N/N (name the failed ones); what was applied
with PR links; what was dropped by the slicer (from the plan).
