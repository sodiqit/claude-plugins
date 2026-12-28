# Run directory and state

`~/.prorab/<repo>/<feature branch>/` — outside the repository, so no worktree hook, cleanup
script or `.gitignore` ever sees it, and outside any temp folder, so the system never purges it. It is the
run's permanent record: nothing deletes it, and a second run on the same branch takes `<feature branch>-2`. Its absolute path is written into the parent card's comment at
initialisation and is the one thing a fresh coordinator needs to find everything else.

```
state.json          the run contract (below)
briefs/             <ticket id>-<role>-r<round>[-s<n>].md — what was actually asked, written before the worker starts
reports/            <ticket id>-<role>-r<round>[-s<n>].md, <ticket id>-proofs/ of the simplify pass, batch-<id>-review-r1-<axis>.md, final-review-r<n>-<axis>.md, final-summary.md — STATUS first line, === END === last line
artifacts/<sha8>/   one folder per head of the feature PR, built from scratch: run-overview.json, visual-diff.json, img/, the check pages, summary.md and visual-diff.md of its workers; *.publish.json, the coordinator's copies with pr, commit and CI rows
tickets/            synthesized tickets only (spec items no ticket covered, the simplify pass); the real tickets stay where they are
STOP                its existence stops the run between batches; the content is not read
watchdog.pid        the armed reserve timer of `scripts/watchdog.sh`; absent when none is armed
watchdog.task       the task id of the background `sleep` that is the reserve timer of a Claude Code coordinator running as an Orca chat; absent when none is armed
```

Roles: `exec`, `eval`, `repair`, `review`, `deviation`. Files are never overwritten between rounds: `-r1`
next to `-r3` is the history of a ticket, and the handoff block of a fresh worker is quoted from it. `-s2` and up
are restarts inside a round, and the highest is in force: the manual brief of a new evaluator session, the brief
and the report of a simplify scan that goes on after a stop. Two exceptions. A repaired proof of the simplify
pass keeps its name, with the old file beside it (`references/simplify.md`, step 5). The sessions of one
evaluator round share its report draft and an append-only
`<ticket id>-eval-r<round>.progress.md`. Before a new session starts, copy the draft, when one exists,
to `<ticket id>-eval-r<round>.<stopped dispatch id>.md`. The shared file is a draft until the current
Dispatch reports it and it passes the report check.

## `state.json`

```json
{
  "spec": "<path or URL>", "tickets_source": "<dir | issue url>",
  "feature_branch": "<name>", "feature_worktree": "<absolute path>", "feature_worktree_id": "<repoId>::<path>",
  "base_branch": "main", "run_id": "<orca run id>", "single": false, "stack": null, "parallel": 2, "mode": "full|light", "evaluator": "<agent>[:<model>][:<effort>]", "reviewer": "<agent>[:<model>][:<effort>]", "brain": "<agent>[:<model>][:<effort>]",
  "models": { "<agent>:<model part>": "<actual id>" }, "rejected_findings": "<absolute path | null>", "run_dir": "<absolute path>",
  "status": "running|blocked|delivered|merged", "started_at": "<ISO 8601>", "finished_at": null,
  "phase": "batches|final-gate|stack|delivery|cleanup",
  "repo": { "gate": "<command>", "full_gate": "<command or same>", "naming": "<rule>", "commit": "<rule>",
            "review": "<workflow or null>", "mutation": "stryker <command> | manual", "gh_account": "<login or null>",
            "artifacts": { "kit": "<absolute pm-kit path>", "data": "<absolute path or null>" } | null, "customs": ["…"],
            "simplify": "<git pathspecs> over <n> | off | null" },
  "overlaps": [["03", "05"]],
  "feature_pr": null,
  "final": { "simplify": "pending | off: <why> | <ticket id>: running | <ticket id>: done, <n> landed, <m> for the owner | <ticket id>: dropped, <why>",
             "gate": "<sha the full gate was green on | null>", "reviews": ["reports/final-review-r1-<axis>.md — <verdict>"],
             "repairs": 0, "completeness": "pending|done", "summary": "pending|done",
             "artifacts": ["<sha8>: <per bin, the last stdout line, or the last stderr line when stdout is empty>"] },
  "owner": ["<ISO 8601> — <an instruction the owner gave in the coordinator chat, word for word>"],
  "settled_names": ["<the name as the code writes it, with its class or type> — <the `owner` line, spec section or brief that settles it>"],
  "lessons": ["<what failed once in this run, and what works instead>"],
  "open": ["<a message to the owner that has no answer yet>"],
  "rotations": 0,
  "handoff": { "at": "<ISO 8601>", "compactions": 2, "terminal": "<the rotating coordinator's own terminal handle | null for an Orca chat>",
               "green_at": "<HEAD the gate was green on>", "next": "<the one action the successor starts with>" },
  "batches": [
    { "id": 1, "feature_tip": "<sha>", "tickets": ["01"],
      "status": "planned|in_progress|gating|passed|blocked", "repair_rounds": 0 }
  ],
  "tickets": [
    { "id": "01", "title": "…", "ref": "<file path | issue number>", "goal": "…verbatim…",
      "depends_on": [], "touches": ["apps/api/**"], "model": "sonnet|opus",
      "guarantee": "…one sentence…", "threat": "drift|adversarial", "method": "…the approach in force…",
      "seams": ["<seam>: passes …; refuses …"],
      "criteria": [ { "text": "…", "cmd": "<scoped command, short output>", "status": "failing|passed|superseded", "evidence": "" } ],
      "status": "failing|in_progress|objective_passed|passed|blocked", "rounds": 0, "unclear_rework": null,
      "task_id": "", "dispatch_id": "", "terminal": "", "worktree_id": "", "worktree": "", "branch": "",
      "pr": null, "head": "", "merge_sha": "", "batch": 0, "notes": [],
      "eval": { "task_id": "", "dispatch_id": "", "launch": "--agent codex --model <id> --effort <level>",
                "session": 1, "filter_stops": 0, "next_check": "<ISO 8601>",
                "files": "<report and progress file: size and mtime at the last check>" } }
  ],
  "deviations": [
    { "kind": "criterion", "ticket": "03", "criterion": "…", "why": "…", "proof": "…", "confirmed_by": ["<dispatch>", "<dispatch>"] },
    { "kind": "method", "ticket": "01", "was": "…", "now": "…", "why": "…", "round": 0 },
    { "kind": "rule", "tickets": ["06", "07"], "rule": "<path:line and what it forbids>", "wanted": "…", "decided": "…",
      "code": "<path:line>", "not_taken": "<the other option and its cost>", "bypass": false }
  ],
  "untested": [
    { "ticket": "05", "what": "<code no automated test reaches>", "reason": "no test", "source": "reports/05-exec-r1.md" },
    { "ticket": "05", "what": "<file:start-end>", "reason": "not mutated: INCONCLUSIVE, 212 mutants", "source": "reports/05-eval-r1.md" }
  ]
}
```

`evaluator`, `reviewer` and `brain` hold the agent values as given, such as `codex:astra:high`, never an
actual id. Each takes the call's flag first, then the profile's slot (`evaluator`, `reviewer`), then the
default: `claude` for `evaluator` and `reviewer`, `claude:latest` for `brain`. `models` is the one line with
actual ids: each unique `<agent>:<model part>` the run uses (`codex:astra`, `codex:latest`, `claude:sonnet`)
mapped to the id the Orca catalog resolved it to. How a value becomes `worker-start` flags, or the
coordinator's launch command for `brain`, is in `SKILL.md` (An agent value, Brain launch). A `brain`
recorded without an effort, such as `claude:latest`, is launched at the effort Brain launch states; the
recorded value is not rewritten. A state written before a field
existed lacks it: an agent value reads as its profile slot, then its default; a missing `models`, or a model
part it does not hold, is resolved by the session that resumes the run and added. A `--brain` in the call of
a resumed session that differs from the recorded one replaces it from the next rotation on, resolved the
same way.
`rejected_findings` is the `--rejected-findings` path as given, `null` without the flag; a state that lacks
the field reads as `null`. A path in the call of a resumed session replaces the recorded one.

`stack`, a ticket's `head` and the phase `stack` belong to a stack run ([`stack.md`](stack.md), State). A state that
lacks `stack` reads as `null`.

`seams` is the text of the SEAMS block, the same in the executor and the evaluator briefs. `untested`
collects every line that went into a `NO TEST REACHES THIS CODE` slot (`reason: no test`) and every range
an evaluator listed as `unchecked:` (`reason: not mutated: …`); the final review's brief lists them all,
each with its reason.

`status` is the run's: `running` from Initialisation, `blocked` whenever the run stops and waits for the
owner (back to `running` when it resumes), `delivered` with the feature PR, `merged` at Cleanup.
`finished_at` is set at `delivered`. These two fields and the files' names are what a later analysis of
many runs reads, so they are kept exact.

## What a successor reads

A coordinator session can end at any moment — a rotation, a usage limit, a closed terminal — and the next
one has `state.json` and the files of the run directory, never the chat. So the state is written when a
thing happens, not when the session ends:

- `phase` — where the run is: `batches` (the chunk loop), `final-gate`, `delivery` (the report is posted
  and the feature PR is created in the same turn; `feature_pr: null` here means create it now), `cleanup`
  (the feature PR is merged). With `batches`, `tickets` and `final` it tells the next step without a question.
- `final` — the steps of the final gate that are finished. A step that is not recorded is run again.
  `simplify` at `<ticket id>: running` goes on as that ticket (`references/simplify.md`).
- `owner` — every instruction the owner gave in the coordinator chat during the run: a changed priority, a
  ticket to skip, a rule for this run. It binds every later session as it bound the one that heard it.
- `settled_names` — each name the owner chose, approved or kept. When the owner rejects a name, remove it. Include
  its replacement when the owner approves it. Initialisation takes them from the spec; later ones go in with their
  `owner` line. A brief copies this list. Whoever gathers the names from a long history again for each brief
  misses one, and the next worker renames or deletes it.
- `lessons` — a fact about this run's Orca, repository or machine that cost a retry, with what works: a
  setup that outlasts the timeout, a command the installed Orca rejects, the `gh` account a push needs. A
  lesson copied from an earlier run's `state.json` starts with `carried:`.
- `open` — a question or an escalation sent to the owner and not answered. The answer, when it comes, moves
  the line into `owner`.
- `handoff` — set only by a rotation, `null` otherwise. `terminal` is the handle the successor closes, or
  `null` when the rotating coordinator ran as an Orca chat: then there is nothing to close;
  `green_at` saves it one gate run; `next` is the action it starts with. The successor clears `handoff` and
  adds one to `rotations` as soon as it has taken the run, so a later `--resume` closes nothing.

A state written before these fields existed lacks them: read `phase` from `batches` and `tickets`, build
`settled_names` once from the spec, `owner` and the briefs, read the other lists as empty, and `final.simplify` as
`off` when a later step of the final gate has begun, else as `pending`.

A `method` deviation is the coordinator's own call (no confirmation, no proof workers): `round: 0` when made
at initialisation, the round number when made on a "beyond the method" verdict. Conservative answers to
questions the plan left open go into `notes` (`assumption: …`) and reach the PR body.

A `rule` deviation is a rule collision that the run settled by itself (SKILL.md, Rule collision). It opens the
delivery report and the `Decisions` of the PR body.

A ticket's `dispatch_id` is the executor's Dispatch: the first one, the round's after a rework, the new one
from the receipt after a `send` to an executor that had already reported. It is the one Accept and Blocked
release. `terminal` is the executor's terminal, the one a rework round reuses. Both are written when the
receipt arrives, before anything else happens.

`unclear_rework` is the path of the one rework brief that carries the ticket's unclear code (SKILL.md, step 6),
`null` while the ticket still has that rework. A fresh worker in place of a lost one gets the same findings. In a
state that lacks the field, the ticket's rework briefs tell.

`eval` is the current evaluator of the round, and the executor's fields stay as they are while it runs.
Its start writes `task_id`, `dispatch_id`, `launch` (the agent flags of that start), `session: 1` and
`filter_stops: 0`. Every receipt with a new `dispatchId` (a report follow-up, a `continue`, a new
session) writes its `taskId` and `dispatchId`, sets `filter_stops` to 0 and `next_check` to 10 minutes
later; only a confirmed start on the manual brief adds one to `session`. Mail, the watchdog and a release of the
evaluator take `eval.dispatch_id`. `next_check` and `files` are the evaluator's check (SKILL.md, step 3);
a Claude evaluator has no `next_check`. A new round replaces the whole object.

**Pending actions.** A `send`, a stop or a start that a successor could repeat goes into `notes` in the
same write as the event that caused it (`pending: continue to <dispatch>`), and its outcome after it
(`done: <messageId or dispatchId of the receipt>`, with a request id when the receipt or error names
one). A successor that finds a `pending` line with no outcome checks Orca before anything else:
`request-show --request <id> --json` when it has a request id, otherwise `worker-show --dispatch <id>
--json` and `worker-list --run <run id> --json` for a start with the session's task title. It acts only
on what did not happen, and an action it cannot prove either way goes to `open` for the owner. Debris
cleanup leaves the child worktree of a pending evaluator start alone.

`criteria[].status` starts `failing` and is flipped only by the coordinator with the exact command and SHA
in `evidence`. `notes` is the ticket's journal: one line per event (`r2: evaluator BLOCKER — …`,
`merge conflict with 05, resolved in r2`), the thing the report and the next session read instead of the
chat.

## Rebuilding after a lost run directory

The directory is permanent, but a moved machine or a deleted folder can still take it. The durable facts
are elsewhere, so rebuild rather than restart:

1. `orca orchestration run-list --json` — the run whose objective is the spec title (rows are `id` and
   `objective`; a row with `legacy: true` is read-only history and cannot be bound). Bind it with `run-use`,
   then `task-list --json` gives the task id, status and title (`<nn> <title>`) of every ticket that has
   a task, and `worker-list --run <run id> --json` every dispatch. `worker-list` is paged (at most 100 rows,
   newest first): repeat it with `--cursor <nextCursor>` until a page has no `nextCursor`, and decide
   nothing before the last page. A task is not a start: Initialisation creates the first batch's tasks
   before any `worker-start`. A ticket has started only when some page shows a dispatch of its task; one
   with a task and no dispatch is queued and keeps its `task_id` (SKILL.md, The chunk loop, step 1).
2. `orca worktree list --json` — children of the feature worktree: worktree ids, branches, linked PRs.
3. `gh pr list --base <feature branch> --state all --json number,headRefName,state,mergeCommit` — which
   tickets are merged (their rebased commits are on the feature branch), which are open with commits.
4. The tickets themselves, re-read from their source, for goals, edges and `touches`.
5. Reports and briefs are gone: every ticket that is open but not merged restarts at round 1 with the
   handoff block built from its PR (`gh pr view <n> --json commits,body`), never from memory.

A one-ticket spec has no children: its PR is `gh pr list --head <feature branch> --base <base branch>
--state all`, and its commits are on the feature branch itself.

Write the rebuilt `state.json`, then continue by the start protocol.
