---
name: prorab
disable-model-invocation: true
description: Implement a spec and its tickets as an Orca-supervised run, one child worktree and one gated PR per ticket. `/prorab <spec> [flags]`.
---

# prorab — implement a spec as Orca child worktrees and PRs

You are the **coordinator**: a manager on the loop, not inside it. Input: a spec and its tickets (the output
of `/write-spec` and `/write-tickets`, wherever the repository keeps them). Output: a feature branch made of one
rebase-merged PR per ticket, a green gate, and a report. Orca is the runtime: workers are Orca dispatches in
Orca child worktrees, and the Orca cards are the progress view. The skills it uses are the zavod skills
installed beside it (`writing-for-agents`, `technical-writing`, `code-review`, `architecture-review`) and
any skill the repository's profile names for its review or a special audit; nothing here knows a
particular repository.

```text
/prorab <spec> [--tickets <dir|issue>] [--parallel <n>] [--light] [--stack]
  [--evaluator <agent>[:<model>][:<effort>]] [--reviewer <agent>[:<model>][:<effort>]]
  [--rejected-findings <path>] [--brain <agent>[:<model>][:<effort>]] [--resume]
```

- `<spec>` — a file path or a URL (a GitHub issue, a tracker page). `--tickets` — a directory of ticket
  files or the GitHub issue whose sub-issues are the tickets. Omitted: a spec file `<dir>/spec.md` takes
  `<dir>/issues/`; a GitHub issue takes its sub-issues.
- No `<spec>` — do not guess one and do not filter by title. List the candidates, and only them, then ask
  which to take (the other flags stay as given). "Ready" below is the repository's label for work an agent
  may take (from its triage rules):
  - **a spec with tickets** — an open issue with at least one open sub-issue that is ready, or a spec file
    with an `issues/` directory; show the count of open ready tickets. An issue whose open sub-issues are
    none of them ready (a map, a research or grilling tree) is not a candidate and is not shown;
  - **a one-ticket spec** — an open issue that is ready, with no sub-issues and no open parent issue; a spec
    file with acceptance criteria and no `issues/`. It runs by
    [One-ticket spec](#one-ticket-spec--no-child-worktree).

  A sub-issue of an open spec is never offered alone: its spec is the candidate. One query gives the issue
  facts: `gh api graphql -f query='{repository(owner:"<o>",name:"<r>"){issues(states:OPEN,first:100){nodes{number title labels(first:10){nodes{name}} subIssues(first:50){nodes{number state labels(first:10){nodes{name}}}} parent{number state}}}}}'`.
  Blockers you see (an open "Blocked by", a ticket the spec leaves to the owner) go next to the candidate;
  they inform the choice and do not remove it from the list.
- `--parallel <n>` — how many tickets may run at once, each in its own child worktree. Default: the
  profile's `parallel` slot, else **2**.
- `--light` — no evaluators: each ticket is judged by the gate alone, each batch gets one code review
  against its own tickets, and the whole feature one against the spec at the end
  ([Light mode](#light-mode---light)). Default: the full mode.
- `--stack` — stacked PRs: a ticket that passes is not merged, its PR stays open as a layer, and the next
  ticket starts from it. The run ends with the open stack, and the feature PR waits for the owner's word
  ([Stack mode](#stack-mode---stack)). Default: each ticket is merged into the feature branch.
- `--evaluator <agent>[:<model>][:<effort>]` — which agent judges each ticket (step 5 of the chunk loop).
  Default: the profile's `evaluator` slot, else **claude**, with the model and the effort that the
  ticket's depth gives. Light mode starts no evaluator, so there the flag does nothing.
- `--reviewer <agent>[:<model>][:<effort>]` — which agent runs the code reviews (the batch reviews of light
  mode and the final review). Default: the profile's `reviewer` slot, else **claude**, on `opus` at `medium`.
- `--rejected-findings <path>` — the absolute path of a Markdown file outside the repository: the bank of
  finding classes the owner rejected for this project, such as a malformed message on a queue that only
  the project's own services publish to. Every evaluator, review and repair brief then carries its
  `REJECTED FINDINGS` line (`references/briefs.md`), which names the path: the worker reads the file when
  it judges, never a copy, because the bank can grow during the run. Recorded in `state.json` as
  `rejected_findings`; a resumed or rotated session takes it from there. Default: none, and no brief
  carries the line.
- `--brain <agent>[:<model>][:<effort>]` — the coordinator itself: the Stage 2 session and every successor
  after a rotation. Default: `claude:latest`, at the effort the role states ([Brain launch](#brain-launch)).
- `--resume` — continue a run from its recorded state; the second stage below always carries it.

**An agent value** (`--evaluator`, `--reviewer`, `--brain`, and the profile's `evaluator` and `reviewer`
slots) is `<agent>[:<model>][:<effort>]`: `codex`, `codex:high`, `codex:sol`, `codex:latest:xhigh`,
`claude:opus:high`. The agent is `claude` or `codex`. The last part is the effort when it is one of
`minimal`, `low`, `medium`, `high`, `xhigh`, `max`; any other part is the model. Both are optional. The model
part never carries a version number, because models are always the latest generation:

- `latest` — the model with `isDefault: true` in the agent's catalog;
- a Codex family name (`sol`, `astra`, `luna`, `terra`) — the newest model of that family in the catalog: of
  the ids `gpt-<version>-<family>`, the one with the highest version, compared number by number;
- a Claude alias (`opus`, `sonnet`, `haiku`, `fable`) — the catalog entry with that id, whose
  `resolvedModel` is the actual id.

The catalog is `orca agent models --agent <agent> --worktree <selector> --json` (`result.models[]`). Every
model part a run uses — the agent values and the role defaults below (`sonnet`, `opus` for Claude
evaluators and reviewers) — goes through it: a value that names no model is `latest` for `codex`, and for
`claude` it takes the alias its role states below, `latest` where the role states none. Each unique
`<agent>:<model part>` is resolved once, and the actual id is written to the `models` line of `state.json`
(`references/state.md`). The flags, the prompts and the `evaluator`, `reviewer` and `brain` fields keep the
value as it was given, such as `codex:astra:high`; the actual id goes only into the `--model` of a
`worker-start` and of the brain launch. A session that starts or resumes a run resolves every model part it
needs that `models` does not hold yet, an older state included; one already in `models` is not resolved
again. A model id the owner names in the call, or an explicit id in an older profile, is passed as written
and not resolved. `orca agent models` failing, or a model part that does not resolve — no default in the
catalog, no model of that family, no such alias — is reported, and nothing starts. The effort is the one the
value names, else the one its role states; with neither, no `--effort` is passed and the agent's own
settings decide. What a worker really ran on is the receipt's `model` and `effort`, as for an executor.
Executors, repair, deviation and summary workers stay on Claude, on the aliases their steps name
(`sonnet`, `opus`), which Orca takes as they are.

### Brain launch

The brain is not an Orca worker: it is an agent CLI in a terminal. Its model is the actual id of its value
(An agent value, above). **The role's effort is `high`**: a value that names an effort keeps it, and every
other brain, Claude or Codex, runs at `high`. Every launch passes the effort explicitly, the first
coordinator and each successor alike, because without the flag the user's own settings for the model decide
it. The launch command is:

- `claude` — `claude --permission-mode bypassPermissions [--model <model>] --effort <effort> "<prompt>"`;
- `codex` — `codex --dangerously-bypass-approvals-and-sandbox [--model <model>] -c model_reasoning_effort="<effort>" "<prompt>"`,
  with `Read ${CLAUDE_SKILL_DIR}/SKILL.md and follow it. Its references and scripts are in that directory:
  set CLAUDE_SKILL_DIR='${CLAUDE_SKILL_DIR}' in every shell that runs one. Arguments:` in place of
  `/prorab` in the prompt, so Codex runs this installed copy and not one of its own.

`<prompt>` is the coordinator call: `/prorab <spec> [--tickets …] [--parallel n] [--light] [--stack]
[--evaluator …] [--reviewer …] [--rejected-findings …] [--brain …] --resume`, the agent values as given,
never an actual id. A coordinator that waits on
a prompt nobody answers stops the run, so the permission flag is part of every launch.

## Step 0 — the Orca guides, before any Orca command

Load Orca's own version-matched guides and keep them for the whole run: `orca skills get orca-cli` and
`orca skills get orchestration`. They own the exact flags, the worker preamble, the wake and mail model,
liveness, recovery and cleanup; this skill only says what to run in which order and never restates their
contract. At each action gate the guides name (a new worktree, a failed start, an uncertain release), load
the reference they point to (`orca skills get orchestration --reference references/<file>.md`). Then
`orca status --json`: no runtime, no run.

This skill is written for **Orca 1.4.258 or later**. `orca --version` below that — report it and stop: an
older Orca rejects `--spec-file` and `--keep-open`, and its mail needs an ack this skill no longer sends.

The `orca` executable is the one the guide resolved. If it fails, report its exact error and stop.

**Orca JSON is concise by default.** Every field this skill names is in the concise view; `--full` adds the
whole record and is passed only where a step says so. A receipt with a `next` field names the next command:
follow it.

## Where you are decides the stage

`git rev-parse --path-format=absolute --git-common-dir` names the hub. Its parent equal to
`git rev-parse --show-toplevel` — you are **in the hub**; anything else — you are in a linked worktree.

**Stage 1, in the hub** (the primary checkout, usually `main`): the hub is read-only. Do exactly this:

1. Read the repository facts (next section) and the spec title — enough to name the branch. Check and
   resolve the agent values (`--evaluator`, `--reviewer`, `--brain`; An agent value, above): one that does
   not parse, or a model part that does not resolve in the catalog, is reported now, and nothing is created.
   The Stage 2 prompt carries the values as given; Stage 2 records the actual ids. So is a `--rejected-findings`
   path that is not absolute or not a readable file. With `--stack`, also run the tool check of
   `references/stack.md`, Before the first ticket.
2. Create the feature worktree with the coordinator inside it and stop:

   ```text
   orca worktree create --name <feature branch> --no-parent --setup run --agent claude --model <id> --effort high \
     --prompt "/prorab <spec> [--tickets …] [--parallel n] [--light] [--stack] [--evaluator …] [--reviewer …] [--rejected-findings …] --resume" \
     --comment "prorab: planning" --json
   orca worktree set --worktree branch:<feature branch> --display-name "<spec title>" --json
   ```

   Without `--brain` the coordinator is `claude:latest`: `--model` above is the actual id of `latest` from
   the Claude catalog, and `--effort` is the role's ([Brain launch](#brain-launch)). With `--brain`, the
   coordinator starts in a terminal of its own, by the launch command of that section: `worktree create
   --agent` takes `--model` and `--effort`, but not the permission flag of every brain launch or the Codex
   prompt that points at this installed skill:

   ```text
   orca worktree create --name <feature branch> --no-parent --setup run \
     --comment "prorab: planning" --json
   orca terminal create --worktree id:<worktree id> --title "coordinator" --command '<brain launch>' --json
   orca worktree set --worktree branch:<feature branch> --display-name "<spec title>" --json
   ```

   Read the coordinator terminal's tail once after a few seconds: the agent works on the prompt, it does
   not wait on a question.

   `worktree create` takes no `--display-name`; the title is set on the card afterwards. `<spec>` and `--tickets` go into the prompt as absolute paths (`realpath`) or URLs: the worktree is a
   fresh checkout and does not contain the hub's untracked files, so a relative path resolves to nothing
   there. Add `--issue <n>` when the spec is a GitHub issue. The branch name follows the repository's
   naming rule. Report the worktree id and end the turn. Do not wait for the coordinator: it is a full
   handoff.

**Stage 2, in the feature worktree**: you are the coordinator. Everything below is yours.

## The repository speaks through its rules and its own profile

This skill stores no fact about a repository. Before planning, look in the root `AGENTS.md` for a line
naming an orchestration profile (`Orchestration profile: <path>`); when there is one, read it — its shape
and how each slot is used are in `references/profile.md` — and it answers everything below. Without one,
read the repository's agent instructions (`AGENTS.md`, `CLAUDE.md`, and the rule files they route to for
the areas the tickets touch) and take from them:

- **gate** — the command that proves a branch fit to merge (its "Verification" or equivalent section);
- **naming** — branch and worktree names, and the commit message rules;
- **review** — the review workflow the rules name for a branch; `code-review` when they name none;
- **customs** — forbidden practices, sensitive areas, where scratch notes may live;
- **artifacts** — where the pm-kit bins and the project's data folder are: the `artifacts` slot, or the
  lookup `references/profile.md` gives without it. Never asked: a kit not found is `null`.

Record them in `state.json` (`repo` object) so later sessions do not re-derive them. A fact neither the
profile nor the rules state — above all the gate — is asked **once**, in one message, together with the
suggestion to write it into the profile (or, without one, into the rules); after the answer you are
autonomous. A guessed gate is either a half-hour run
in the wrong place or a green run that proved nothing.

`gh` may need a per-repository account. If `gh repo view` fails under the active login, look for an account
note in the repository's gitignored local notes (`CLAUDE.local.md`); run `gh` as
`GH_TOKEN=$(gh auth token --user <account>) gh …` and put the same prefix into every worker brief that pushes
or opens a PR.

## Tickets are the plan

A **chunk is a ticket**. Do not re-slice: the tickets were cut to fit one fresh context each, and their
"Blocked by" edges are the dependency graph. Read every ticket once, and for each one derive:

- `goal` — verbatim from the ticket ("What to build" and the acceptance criteria). One criterion does not
  go to the executor as a command: a criterion that names a run of an expensive full gate (the profile's
  `full-gate cost`: a whole e2e suite, a repository-wide run). The final gate meets it, one time, for the
  whole feature. In the ticket, the executor runs only the tests of that suite that reach its diff or that
  the ticket adds, and none when no test reaches it. The brief says both next to the criterion. A ticket
  criterion never brings the full gate back into a ticket. One exception: a ticket that changes what every
  test of the suite runs on (the runner configuration, the shared harness or fixtures) runs the whole suite;
- `depends_on` — its "Blocked by";
- `touches` — the packages or directories it will write, derived from the ticket text and the tree
  (`git ls-files` at the package level; never read sources for this). A ticket whose footprint you cannot name
  gets an empty `touches` and **runs alone**;
- `model` — `sonnet` for mechanical work (config flips, one file, copying an existing example), `opus` for
  multi-file logic, public contracts, money or on-chain paths, tricky tests. In doubt, `opus`; never Fable;
- `guarantee` — the one sentence the ticket exists to hold (its "Guarantee" line, else the behaviour its
  criteria add up to);
- `threat` — what the guarantee is defended against (its "Threat" line). Absent: **drift** — the change a
  teammate makes while refactoring: a rename, a dropped flag, a moved key, a deleted line. `adversarial`
  only when the ticket says so; it costs a `mandatory` evaluator;
- `method` — the approach the ticket prescribes (its "Method" line, or a "how" hidden in the criteria such
  as "grep is enough, no parser"). A method is a recommendation. Before round 1, ask once, on paper: can
  this method hold the guarantee against the threat? When it cannot, replace it now with the smallest one
  that can, write the replacement into the executor brief, and record it under `deviations` with
  `kind: method`. Nobody is asked: the owner reads the decision in the PR body. A method that drives a
  guarantee into an unwinnable evaluation spends rework rounds on findings no fix inside that method closes.
- `seams` — the places where the ticket's change meets what it does not own: an input it accepts, a
  consumer of its output, a second path to the same code (a resume, a retry, a flag), the end of a range.
  One line each, with both edges: what passes and what is refused, every form named (untracked, modified
  and staged are three forms). Take them from the ticket, the spec and the boundaries the testing rule
  names, never from the sources. They are written once, into `state.json`, and pasted word for word into
  the executor and the evaluator briefs: a seam the evaluator has and the executor does not is a round
  bought in advance. A verdict that names a seam the list lacks adds it to the list before the next brief.

A spec item that no ticket covers is visible now, not at the end: add a synthesized ticket to the run
directory (`tickets/<nn>-<slug>.md`, same template) and say so in the report. Before you write it, load the
`writing-for-agents` skill with the Skill tool (in Codex, invoke `$writing-for-agents`) and write it by that
skill.

### One-ticket spec — no child worktree

When `--tickets` is absent, the spec has no tickets (a GitHub issue with no sub-issues, a spec file with no
`issues/` next to it), and the spec itself carries what a ticket carries ("What to build" and acceptance
criteria), the spec **is** the only ticket. A child worktree and a PR into the feature branch would add a
layer and a second PR for nothing, so the run collapses to one worktree and one PR. Record `"single": true`
in `state.json`; the ticket is `01` with `ref` = the spec, and no synthesized ticket file is written. A spec
with no tickets and no acceptance criteria is not this case: synthesize tickets as above.

Everything not named here runs as written (Stage 1, Initialisation, the objective layer, the evaluator, the
transition table, rework rounds, deviations, the final gate, delivery). The differences:

- **The feature worktree is the ticket's worktree.** The executor starts in it, not in a new child:
  `worker-start --task <task id> --worktree current --keep-open --agent claude --model <…> --effort <…> --timeout-ms 1800000 --json`
  — no `--name`, `--base-branch`, `--display-name`, `--comment` or `--setup` (Stage 1 already ran the
  setup). `--keep-open` is what a child worktree gives for free: without it Orca closes the executor's
  terminal two minutes after its report, and the rework rounds have nothing to reuse. Evaluators and repair workers use `--worktree current` as always. You write nothing in the
  worktree while a worker is live; the start-of-session cleanup of a dirty tree applies only when no
  dispatch is live.
- **The brief** is the executor template with `<child worktree>` = the feature worktree, `<child branch>` =
  the feature branch, and "based on" = the base branch. Its PR goes straight to the base branch:
  `gh pr create --draft --base <base branch> --head <feature branch> …`, with `Closes #<n>` as the first
  line of the body when the spec is a GitHub issue. Record that PR as the ticket's `pr` **and** as
  `feature_pr`.
- **The gate** runs in the feature worktree against the base branch.
- **Accept** merges nothing: the ticket is `passed`, its criteria are ticked, the PR stays draft, and the
  parent card is its only card (`--comment "passed · PR #<n> · run dir <path>"`). There are no children to
  list in the debris check, to remove at Cleanup, or to rebuild from.
- **No integration gate and no batch review**: the objective layer already ran the same gate on the same
  tree. Light mode keeps only the final review.
- **Delivery**, at the moment Delivery creates the PR: `gh pr ready <n>` and set its title to one
  conventional line and its body to the one Delivery describes (`gh pr edit <n> --title … --body-file …`)
  instead of `gh pr create`.

**A batch** is the longest prefix of the ready queue — tickets whose own work has not begun (status
`failing`, no `dispatch_id`, no `merge_sha`; a task created with its brief does not count as begun) and whose
`depends_on` are all merged — in which
every member's `touches` are disjoint from every other member's, capped by `--parallel`. File-disjoint does
not mean independent: the integration gate after the batch exists for the contradictions that pass through a
shared type or config.

**A free slot is filled.** When a member merges while others are still live, the next ready ticket that
depends on no member of this batch and whose `touches` are disjoint from every live member's joins the
batch. It starts from the new feature tip — that tip, written into its `notes`, is the `<feature tip>` of
its briefs, written with its task when it joins — and the batch's `tickets` grow. A dependant of a member waits for the integration gate, as
before.

## Run directory and state

Everything the run writes lives outside the repository, in `~/.prorab/<repo>/<feature branch>/`
(`<repo>` is the name of the hub's folder: `basename "$(dirname "$(git rev-parse --path-format=absolute
--git-common-dir)")"`): `state.json`, `briefs/`, `reports/`, `tickets/` (synthesized only), `STOP` (when
present). The schema and the resume rules are in [`references/state.md`](references/state.md). Write the
directory's absolute path into the parent card's comment at initialisation: it is how a fresh coordinator
finds the run.

**The directory is the run's history, kept for good.** The owner reads it later to compare features and to
audit what was changed and why. Nothing deletes it — not Cleanup, not a rerun, not you. A new run whose
directory already holds another run's `state.json` (a different `run_id`) takes `<feature branch>-2`, `-3`, …
instead of writing over it. Files inside are never overwritten either: every retry, round and receipt gets
its own name, with the two exceptions of `references/state.md`.

**Reports are files.** Every worker writes its report to the path you built and pasted into its brief:
`reports/<ticket id>-<role>-r<round>.md`, first line `STATUS: …`, last line `=== END ===`, and names it in
`worker_done --report-path`. On `worker_done` you read the file; you never ask the worker to retell it. A
missing file, a missing end marker or a missing item that the brief requires (an evaluator's: step 6)
buys exactly one follow-up in all (`orca orchestration send --to dispatch:<id> --subject "report missing"
--body "…" --json` — `--subject` is required — with the body "write `<path>` now, with <the missing
items>; if you did not finish, say so — do not reconstruct it"). After it, a file with no status line or
end marker scores the round as "did not make it"; an evaluator's file that has both goes to step 6. **A `send` to a worker that already reported is a new Dispatch**: its receipt carries
`delivery: follow_up` (or `reopened`, `started_fresh`), `followUpOf` and a new `dispatchId`. Record that id
as the ticket's `dispatch_id`, or as `eval.dispatch_id` for an evaluator — the answer comes as a
`worker_done` of the new Dispatch, and every later `worker-show`, `worker-release` and `send` takes it. The brief goes to `briefs/<ticket id>-<role>-r<round>.md` **before** the worker starts:
a chunk that comes back wrong is either a bad worker or a bad brief, and only the file settles which.

## The board

A GitHub issue may sit on a project board, and then its card follows the run.
`"${CLAUDE_SKILL_DIR}/scripts/board-status.sh" <issue number> "<status>"`, run in a worktree of the repository (with the `gh`
prefix when the repository needs one), moves the card of that issue on every board that holds it and has
a status of that name. An issue on no such board is one line of output and exit 0.

- **The spec issue** moves to `In Progress` at Initialisation.
- **A ticket issue** moves to `In Progress` when its first executor starts.
- **The spec issue** moves to `In Review` at the last step of the final gate: every ticket is settled and
  the feature PR waits for the owner.

These three moves are the whole of it. The board itself takes a closed issue to its finished column, and a
card that someone sets to a finished status may close the issue behind it, so the end of a card's road
belongs to the close of its issue. A failure of the script (a `gh` login without the `project` scope) is
one line in `lessons`, and the run goes on.

## Start of every coordinator session

1. `state.json` exists — read it; a recorded `feature_pr` that is `MERGED` sends you straight to Cleanup.
   A `stack` that is not `null` — read `references/stack.md` before anything else: a ticket without a `merge_sha` is an
   open layer.
   Missing: an Orca run whose objective is the spec title exists — rebuild
   the state from Orca and GitHub by `references/state.md`; no such run — this is the first session, go to
   Initialisation after the checks below. `git rev-parse --abbrev-ref HEAD` must equal the recorded feature branch; otherwise stop.
2. `git status --porcelain` in the feature worktree is empty. It is not — those are leftovers of a killed
   repair worker: `git checkout -- . && git clean -fd`, and the repair restarts.
3. Bind to the run: `orca orchestration run-use --id <run id> --json` (a fresh coordinator terminal is
   not bound to anything). The run's mail and wakes now come to this terminal, and a coordinator bound
   before you loses them. **`run-use` failed — stop and report its error word for word.** A `worker-start
   --spec-file` from an unbound terminal does not fail: it creates a second Run, and the reports of the
   first one never reach you.

   Then reconcile the mail: `orca orchestration inbox --terminal run:<run id> --limit 50 --full --json` lists what
   `check` already handed out (`handled: true`). A session that ended between a `check` and the write to
   `state.json` took that mail with it. So for every `worker_done`, `escalation` and `question` in the list
   whose `dispatchId` belongs to a ticket: `state.json` shows its consequence (the ticket's `notes`, its
   status, its round) — or you handle the message now, as on a wake (The chunk loop, step 3). A `pending`
   line in `notes` is reconciled before any of it (`references/state.md`).
4. `handoff` is set — you are the successor of a rotated coordinator (The coordinator's context, below), and
   `state.json` is all you have from it. Close its terminal, so that one coordinator chat is open at a time:
   `orca terminal close --terminal <handoff.terminal> --json` — not when the handle is your own
   `$ORCA_TERMINAL_HANDLE`, and not when it is `null` (that coordinator was an Orca chat, with no terminal
   to close); a handle Orca no longer knows is already closed. Keep `next` and `green_at` for
   this session, then add one to `rotations` and set `handoff` to `null`. Read `owner`, `lessons` and
   `open` before the first action: they bind you as they bound the session before you.
5. Debris: `orca worktree list --json` children of the feature worktree against `state.json`. A chunk whose
   PR is merged, or whose ticket is `passed` or `blocked` — its worktree stays until Cleanup, as the ticket's
   card or its evidence. A chunk with a live dispatch — keep waiting on it. A simplify scan with no `DONE` in
   any of its reports — keep its worktree and go on by `references/simplify.md`, step 3. Any other chunk — its
   worktree is not work in progress: if its pushed branch has commits, the next round is a fresh worker with the handoff block;
   otherwise `orca worktree rm --worktree id:<wt> --run-hooks --force --json` (a refusing archive hook is waived only
   with `--allow-failed-archive-hook` and only when the diff is not worth keeping; `--force` does not waive
   it), confirmed by `git -C <hub> worktree list`, and the ticket restarts.
6. Run the gate in the feature worktree. Red — repair it first (a repair worker, below). Never build on
   ruins. A successor whose `HEAD` equals the handoff's `green_at` does not run it again: the gate was green
   on that commit. Then start with the handoff's `next`.

## Initialisation (first coordinator session only)

1. `orca orchestration run-create --objective "<spec title>" --json`; record `run_id` and `started_at`.
2. Push the feature branch: `git push -u origin <feature branch>`. Chunk PRs need their base on the remote.
3. Build `state.json` from the tickets (schema in `references/state.md`). `parallel` is the flag, else the
   profile's `parallel` slot, else 2. **Plan the batches**: run the batch rule over the tickets as if every
   one merges, and record the result in `batches` with status `planned`. The plan is a forecast — each
   batch is assembled again from the ready queue when its turn comes, and a blocked ticket reshapes the
   rest — but it is what the owner sees: post it in your first message, one line per batch
   (`batch 1: 01, 02, 03`), and in light mode say that a review follows each of them.
4. Create a ticket's Orca task when its brief is written — the first batch's now, the others' when their
   turn comes: a brief carries the feature branch tip and the handoff, which do not exist yet, and
   `task-create` fixes the spec for good (no command updates it). Dependencies as real ordering only:
   `orca orchestration task-create --spec-file <brief path> --task-title "<nn> <title>" --deps '["<task id>", …]' --json`
5. Parent card: `orca worktree set --worktree active --display-name "<spec title>" --comment "0/<N> merged · run dir <path>" --workspace-status in-progress --json`.
   A spec that is a GitHub issue also moves on its board (The board, above).

## The chunk loop

**A stack run** reads [`references/stack.md`](references/stack.md) first: it replaces the base branch of step 2, Accept,
the integration gate and the repair worker below.

Between batches, and only there: a `STOP` file in the run directory — write the state down and end the turn;
an Orca message with subject `STOP` in the coordinator inbox does the same. Then count this session's
compactions and rotate when the count says so (The coordinator's context, below). Inside a batch nothing is
checked: a rotation there strands every worker. Each instruction the owner gives in your chat goes into
`owner` of `state.json` when it is given, a name that it settles into `settled_names` too, and each fact that cost
a retry into `lessons`: a session can end without a rotation.

1. **Assemble the batch** and record `feature_tip` (the branch SHA every member branches from). Write each
   member's brief and create its task (Initialisation, step 4) — only for a member with no `task_id`. A
   member whose task exists (created at Initialisation, or by an earlier assembly whose launch failed)
   starts on that `task_id`: one ticket never gets a second task. When its brief file is missing from
   `briefs/` (a rebuilt run directory), write it back from the task's stored spec, verbatim
   (`orca orchestration task-list --json --full` returns each task's `spec`), before the start.
2. **Start the members one by one, in ticket order** — one `worker-start` per member, chunk worktree and
   executor in one call. Never start them in parallel: start the next member only after the previous call
   has returned its receipt, and pause about 3 s between them (`sleep 3` in the same command). Children
   created in the same moment get the same place in the Orca sidebar, and their cards come out of order.

   ```text
   orca orchestration worker-start --task <task id> --worktree new-child \
     --name <feature branch>-<nn>-<slug> --base-branch <feature branch> \
     --display-name "PR <k>/<N>: <ticket title>" --comment "r1 · executor" \
     --setup run --agent claude --model <sonnet|opus> --effort <effort> --timeout-ms 1800000 --json
   ```

   Effort is `medium` for both models, as for every role in this skill except three: the brain, the
   evaluator at `mandatory` depth and the simplify scanner run at `high`. Elsewhere `high` only when a flag
   names it (owner's choice: `high` burns tokens). Orca takes no `--model` or `--effort` with `--terminal`, so a rework
   round in the same terminal keeps the first launch's effort: r1 decides it for every round. A fresh worker
   for a later round gets the same pair again.

   `--timeout-ms` is the readiness wait, and under `wait-for-setup` it covers the whole worktree setup —
   submodules, installs, minutes in a big repository. The default is shorter than that, and the dispatch
   then settles `failed` at the setup stage while the worktree and its setup terminal live on. A second
   form of the same failure, even with a long timeout: `failedStage: agent_readiness` with
   `lastError: terminal_handle_stale` — the agent terminal went stale while the setup still ran, so a fast
   setup starts cleanly and a slow one does not. A failed start exits 1. If either
   happens, do not relaunch the same command: read the receipt (`failedStage`, `lastError`,
   `residualResources`, `nextCommands`) and follow it — the failed dispatch still owns the terminal
   it created and is released by `worker-release`, never by closing it. Then wait for the end of the
   setup. The setup terminal usually stays open as a shell after the setup command, so
   `terminal wait --for exit` may never return. Instead, read its tail
   (`orca terminal read --terminal <setup terminal> --limit 20 --json`) every 10–15 s, for 15 minutes at
   most, until the setup command's last line is followed by a shell prompt; a line of the setup script that
   the profile names as its end marker is better. An error in that tail is not a readiness: report it. Then
   retry into the existing child:
   `worker-start --task <task id> --retry-of <dispatch id> --worktree id:<child wt> --agent claude
   --model … --effort … --json` — without `--name`, `--base-branch`, `--display-name`, `--comment` or
   `--setup`, which Orca rejects for an existing worktree. Never create a second child for it; three
   failed attempts circuit-break the task.

   Record from the receipt `dispatchId`, `workspace` (the worktree id), `terminal`, and `model` with
   `effort` — what the worker runs on, not what you requested. `state: ready` is a clean start; a `warning`
   in the receipt is read and written into `lessons`. A child's executor has `keptOpen: true`: its
   terminal stays for the rework rounds until you release it. A worker may have no `terminal` at all (it
   follows the user's setting for new agent tabs): then the rework rounds below start a fresh worker
   instead of reusing one. Mark the card and link the ticket when it is a GitHub issue:
   `orca worktree set --worktree id:<wt> --workspace-status in-progress [--issue <n>] --json`, and that
   issue moves on its board (The board, above). The brief is
   the executor template in
   [`references/briefs.md`](references/briefs.md): its worktree is the child, its branch is the child's, it
   opens a **draft PR into the feature branch** on `DONE`, and it never learns a sibling exists.
3. **Wait — end the turn.** When the last member has started, and again after every wake you have
   finished handling while a dispatch is still live, arm the watchdog and end the turn with one status
   line. Orca wakes you when a worker reports, asks or stops:

   ```text
   "${CLAUDE_SKILL_DIR}/scripts/watchdog.sh" <run dir> <minutes>
   ```

   The script types into your terminal, so it needs `$ORCA_TERMINAL_HANDLE`. When that is empty (you run as
   an Orca chat) and you are Claude Code (`$CLAUDECODE` is `1`), the watchdog is one background Bash task
   instead: `sleep <minutes × 60>; echo WATCHDOG`, started with a timeout above the sleep (a background task
   dies at its timeout, and the default can be shorter than the sleep). Write its task id to
   `<run dir>/watchdog.task`; its exit starts your next turn as the `WATCHDOG` line would. To arm it again
   or to disarm it, first stop the task that file names, then delete the file. Any other coordinator with
   no terminal has no reserve wake: a process exit is not proven to start its turn, and `orca automations`
   schedules a one-off run only for a bot (`--once --by … --bot`), not a wake of this chat. Write one line
   to `lessons` (`no reserve wake: <agent> chat`), say so in the status line of every wait, and skip arming
   and disarming: a worker going in circles is found only when mail or the owner wakes you.

   **Mail has one reader.** `orca orchestration check` hands the batch to whoever runs it and marks it
   handled in the same moment: there is no ack and no second delivery. So mail is read by you, in your
   turn, once per wake. Waiting is the end of the turn: no `check --wait`, no polling loop, no `check` in
   a background shell or a script — mail taken there is mail you never see.

   **The watchdog is the reserve wake**, for the one case Orca reports nothing: a worker that is alive
   and going in circles. It is one timer — the script or the background task — that wakes you with
   `WATCHDOG` after `<minutes>` and reads no mail. A Codex evaluator also needs a check every 10 minutes, because a filter
   stop can leave it idle with no escalation: its `eval.next_check` is 10 minutes after its start and 10
   minutes after each check of it. On every wake, after the mail, each evaluator whose `next_check` has
   come gets WATCHDOG steps 2 to 4 for itself alone. Then arm for the earliest `next_check`, in whole minutes rounded up, or
   45 when no Codex evaluator is live. Arming replaces the timer armed before, so there is one at a time.
   A coordinator with no reserve wake (above) skips this arming and every disarm below.
   Disarm it when no dispatch is live — `"${CLAUDE_SKILL_DIR}/scripts/watchdog.sh" <run dir> off`, or stop
   the task of `watchdog.task` and delete the file: before a gate you run yourself, at the end of a batch,
   before a rotation.

   **On a wake.** A message arrives whole in your chat, or the wake names a `check` command — then run
   it: `orca orchestration check --json`. Handle the whole batch before the turn ends, one message at a
   time, in this order: **write its fact into `state.json` first** (the ticket's `notes`, its status, a
   new `dispatch_id`) together with the action you decided, as `pending` (`references/state.md`), then act. The state is what a successor recovers from; your chat is not. A message whose
   id `notes` already holds is handled.

   - `worker_done` — read the report file. An executor's goes on to step 4; an evaluator's to the report
     check of step 6. A deviation, repair, review or summary worker is released as soon as its report is
     read, and an evaluator once its report passes that check or its follow-up is answered
     (`orca orchestration worker-release --dispatch <id> --json`; `already_released` is a success): none
     of them is ever reused, and a release now leaves no terminal to the two-minute timer. An executor
     stays open for the rework rounds and is released at Accept or Blocked.
   - `question` — `orca orchestration reply --id <message id> --body "…" --json`, answered from the plan
     and the spec, never from the code.
   - `escalation` with a report — the worker's own diagnosis: read the report, decide by the transition
     table.
   - `escalation` with `payload.stopReason` — the worker ended its turn without `worker_done`.
     `finished`, `errored` or `needs-input`: the dispatch is still open. Read the message's "Last output";
     send one instruction (`send --to dispatch:<id> --subject "report" --body "finish the brief and send
     worker_done with the report in its format"`). A second stop of the same dispatch is "did not make
     it": `worker-stop --dispatch <id> --json`. `exited` or `lost`: the worker is gone. In both cases its
     assignment restarts with a fresh worker on its own brief and placement, by the retry form of the
     guide's recovery reference; an executor also gets the handoff block (a simplify scan with no `DONE` yet
     goes on by `references/simplify.md`, step 3, instead), and a Codex evaluator goes to
     the manual brief (Filter stop, step 3). A worker of no ticket records the stop under its batch or
     final review axis.
   - **Filter stop** — an `escalation` from `eval.dispatch_id`, a Codex evaluator, with
     `payload.failureKind: providerSafetyStopped` and no `payload.stopReason`. From any other worker the
     same payload is a `stopReason: errored` of its role. Record it in `notes` with the dispatch and
     message ids, and add one to `eval.filter_stops`. In this order:
     1. A `worker_done` of that dispatch in this batch or already in `notes`: the stop needs nothing.
     2. The first filter stop of the dispatch: `send --to dispatch:<id> --subject "continue" --body
        "continue from where you stopped" --json`; when the report on disk already passes the check of
        step 6, the body is "<path> is complete: send worker_done for it". Save the receipt.
     3. The second: `worker-stop --dispatch <id> --json`, and wait for `stopped` (on `stop_unknown`, the
        guide's recovery reference). Save the draft report as `references/state.md` says and start a new
        session on the **manual brief**, however many sessions came before: the round's brief
        with the `manual` line in `MUTATION` and the same report and progress paths. Write it to
        `briefs/<ticket id>-eval-r<round>-s<session>.md`, then
        `worker-start --spec-file <that path> --task-title "<nn> eval r<round> s<session>"
        --worktree id:<child wt> <eval.launch> --json`. Resolve the receipt by the same recovery
        reference, then record the new task and dispatch in `eval` before the next wait.
   - `escalation` with `payload.approval` — a permission prompt only a person can allow. Workers start
     with the user's permission settings, so this is a command outside them: go on with the other
     members; when it holds the ticket up, `orca orchestration deny --dispatch <id> --prompt <the approval id of the escalation>
     --reason "<what to do instead>" --json`, and the worker carries on without it.

   Then, when a dependency may have opened, the ready queue (A batch, above) from `state.json`: not
   `task-list --ready`, which knows only the tasks already created. Then the next action of this loop, and
   — while a dispatch is live — the watchdog again and the end of the turn.

   **On `WATCHDOG`, run these checks in order.**
   1. `orca orchestration check --json` — mail whose wake was lost; handle it as above.
   2. `orca orchestration worker-list --run <run id> --json`, then `worker-show --dispatch <id> --json`
      for every dispatch `state.json` holds as live. `activity: working` with a fresh `lastActivity` —
      the worker works: leave it. `waitingOnHuman` holds a prompt (any value but `unknown`) — it waits on a
      person: handle the approval escalation of that dispatch; with none, write the wait to `open` when it
      holds the ticket up. `activity: idle` on an open
      dispatch — read its tail once (`worker-read --dispatch <id> --limit 40 --json`):
      - the Codex evaluator, with a safety-check error after its last turn that `notes` holds — a filter
        stop from the tail, handled as the mail one; a later filter-stop mail of that dispatch with no
        new turn between is the same stop;
      - output that `notes` already holds, a `continue` not yet taken up, or a tail that proves nothing —
        write what you saw and wait;
      - any other worker whose last turn ended with no report — a `stopReason: finished`.
      A `next` in a `worker-list` row is followed.
   3. A worker that was `working` at the previous check too: read its tail once
      (`worker-read --dispatch <id> --limit 40 --json`). An executor that repeats the same commands and the
      same errors is in a loop: one `send` that names the loop and asks for `NO-COMMIT` with the
      diagnosis. An evaluator whose report and progress file kept the size and mtime of `eval.files`: a
      check still running (the mutation tool, the architecture pass) — leave it; a loop — one `send` that
      asks for the current verdict, with each unfinished item under `unchecked:`. Progress — leave it.
   4. Write one line per worker into the ticket's `notes` (`watchdog 14:20 — working, gate run`). For an
      evaluator, also write the size and mtime of its report and progress file into `eval.files` and the
      next deadline into `eval.next_check`; a file that does not exist yet is `absent`. On `WATCHDOG`,
      then arm the watchdog and end the turn as in Wait.

   Silence, a timeout or `unverifiable` liveness alone never proves that a worker exited: a stop needs
   the escalation, the tail, or `worker-stop` answering `stopped`.
4. **Objective layer** — on `worker_done` read the report file, then run the gate yourself in the child
   worktree (`cd <child wt> && <gate scoped to the touched projects> | tail -n 40`). Its output is the only
   proof; the report's claims are not. Add the diff scan: `.skip`, `.only`, `@ts-ignore`, `as any`, lint
   suppressions, files outside `touches` — its hits block nothing and go verbatim into the evaluator's brief.
   The CI of the PR, when the repository runs one on a chunk PR (the profile's `ci` slot), is yours to
   watch, not the worker's: start `gh pr checks <n> --watch` in the background now, so that it runs while
   the evaluator judges. Its result is part of the gate: a red check is a rework finding with the failing
   log, and step 8 merges only on green. A chunk PR the slot gives no CI — it runs only on the feature PR,
   or skips a draft — has no checks to wait for: the gate above is the whole objective layer, and the CI is
   watched at Delivery.
5. **Evaluator** (not in light mode: there the gate is the judgement, go to step 6) — a second worker in
   the **same child worktree**, fresh context, read-only, never the one
   that wrote the code. The agent is the one of `evaluator`:

   ```text
   orca orchestration worker-start --spec-file <eval brief path> --task-title "<nn> eval r<round>" \
     --worktree id:<child wt> --agent <claude|codex> --model <actual id> [--effort <level>] --json
   ```

   Record the receipt in the ticket's `eval` (`references/state.md`), with `next_check` for a Codex
   evaluator. The brief carries the judged SHA (the PR head) and the progress file
   `reports/<ticket id>-eval-r<round>.progress.md`.

   For `claude` the depth gives the pair: `sonnet` at `medium`; `opus` at `high` only at `mandatory` depth.
   A model or an effort that the value names replaces that part for every evaluator of the run, at any
   depth. For `codex` pass the resolved model and the effort the value gives (An agent value, above): the
   depth then decides how wide the pass is, not the model.

   It judges the PR diff (`gh pr diff <n>`) against the ticket's guarantee **with the repository's own
   testing rule as the yardstick** (the rule file the profile's area map names for `touches`; none named —
   the generic bar in the brief): a test is good when a *plausible* violation of the promise makes it red
   and a semantics-preserving refactor leaves it green. Plausible is the ticket's `threat`. A hole that
   needs a deliberate restructuring nobody would make by accident is a `GAP` line, never a `BLOCKER`,
   unless the threat is `adversarial`. A missing branch, layer or test for an improbable case whose failure
   cannot cause the harm the guarantee names is not a finding at all: not a `BLOCKER`, not a `GAP`. The
   code base does not grow for a case that costs nothing, and a verdict that asks for one buys a round for
   nothing; the profile's local customs go into the evaluator's brief (its `REPOSITORY CUSTOMS` slot) and
   bind the verdict as they bind the executor. The ticket's criteria are the first rows, one probe each, plus the
   boundaries the testing rule names (zero, one, maximum, around a threshold) where they exist; what the
   budget leaves is the evaluator's own — anything the diff makes it suspect, a mutation of a throwaway copy
   included. The search is not narrowed, the verdict is: whatever it finds is reported, and only a
   **reproduced**, **proven architecture** or **unclear code** finding can cost a round. The evaluator calls the
   Skill tool with "architecture-review" itself, in Change mode, at every depth that has an evaluator, re-probe
   included: one short pass beside the probes, which stay the main work. Its depth is the profile's area-map `Evaluator` column, and the
   brief states it:
   - `mandatory` — the complete pass over the criteria and the testing rule's scenario list, in fifteen
     minutes of probes; `opus` for `claude`;
   - `by size` — one bounded pass: criteria rows first, eight probes and ten minutes in all, a report of
     thirty lines plus the reproduction of each `BLOCKER`; a budget spent is a verdict, not a reason to
     continue;
   - `not needed`, or a ticket that only adds tests or docs and carries its own negative cases — no
     evaluator; the gate and the diff scan are the judgement. Production code shipped this way gets its
     architecture check in the next review (batch or final), whose brief calls the Skill tool with "architecture-review".

   **A `BLOCKER` is a reproduction, not an opinion.** Each one carries commands someone else can paste —
   for wrong behaviour: the command, its output, the output the ticket promises; for a hole in the gate:
   a mutation from the list of the evaluator brief or its one sourced mutant with a `BASIS`, the gate
   green with it in place, and the harm; a harm that an accepted risk names is no finding; for an architecture smell, a row marked `BLOCKER [architecture]` with
   `GRAPH` (the lint or dependency-cruiser output plus the confirmed source lines, or the `file:line` of each access),
   `RULE` (the layer-map line and its source), `COST` (the everyday change that now touches more than one
   module) and `SUGGESTED STRUCTURE` (the fields are in the evaluator brief); for unclear code, a row marked
   `BLOCKER [unclear]` with `WHERE`, `WHY` and `PLAIN`. You count the fields and judge nothing else: a `BLOCKER` with a field missing is read as a `GAP`.

   **Lint rules never grow in a round.** No finding, brief or repair adds or changes a lint rule, a type
   check, a rule file, `AGENTS.md` or a skill: the repair fixes the code. A `Rule candidate` line in a
   report is a note for the owner; it goes into the final report under its own heading, never into a
   rework brief, and the owner decides later.

   **A surviving mutant is not a defect by itself.** A mutation run checks whether a plausible violation
   goes red; its kill count is not a target, and nobody is asked to kill every mutant. A survivor is a
   finding only when it hides a violation of the contract that the consumer would see. A mutant under which
   the logic is still right in substance, or whose difference no consumer can see, stays alive: it is one
   line "equivalent" in the report, never a `BLOCKER`, a `GAP` or a repair item. A repair never makes the
   scenario less real to kill a mutant or to pass a control run; when the two conflict, the realistic
   scenario wins and the survivor is named. Every brief that orders a mutation run (an evaluator, a review,
   a repair) carries this rule and asks for the survivors sorted into "hides a bug", "equivalent" and "not
   decided"; a survivor not decided is an `unchecked` line, never a `BLOCKER`. A new test is `REJECT` only
   with evidence against it; without that evidence it stays, marked provisional.

   **Mutation mode** comes from `repo.mutation` (the profile's `mutation` slot; its forms are in
   `references/profile.md`). You fill the evaluator brief's `MUTATION` block from it: for `stryker`, the
   command after the word `stryker`, with `<base>` replaced by the SHA of the ticket's `<feature tip>` — the commit the ticket
   branched from, the same SHA in every round. In a one-ticket run the feature branch itself moves, so
   its current head is never the base. With `stryker` the executor runs the tool once before hand-in, and
   once more only when it added tests (two runs at most), by the `CHECK BEFORE HAND-IN` block of its
   brief: the same command, the same `<base>`, and `<mutation file path>` =
   `reports/<ticket id>-exec-r<round>-mutation.md`. That file never goes to the evaluator, neither in its
   brief nor in a slot for facts. Independent of the executor's runs, every evaluator round whose brief
   has the `stryker` line runs the tool once on the head it judges, re-probe rounds included, by its own
   verdict rules. Other modes add no block to the executor brief. An executor that answers a mutation
   finding applies that one mutation by hand to a copy and shows the test that now goes red. What the
   evaluator could not check — the ranges under its `unchecked:` heading — you append to
   `untested` before the transition, with the reason (`not mutated: <the tool's result>`) and the report
   path. The verdict rules of both modes are in the evaluator brief.

   Round two and later re-probe the findings of the previous verdict and rule on the executor's disputes
   (rework, below), and call the Skill tool with "architecture-review" in Change mode with the previous architecture findings: each one is
   judged again on the full repaired head, and the repair delta (the head the previous round judged
   ..`HEAD`) is checked for new ones, and the brief's `MUTATION` mode runs again on the repaired head. Nothing
   else: rows that were green stay green by construction, and
   a second full table costs a round's worth of wall clock to confirm what the first one said. Only the simplify
   pass runs the scripts of every row again (`references/simplify.md`, step 4), because its rows share helpers. The
   architecture pass stays because a repair can close one cycle and open another import against the rules. After it,
   `git status --porcelain` in the child must be empty.

   **The brief is the template filled in.** `ACCEPTED RISKS` takes, verbatim, the spec's `Accepted risks`
   section (a `/write-spec` spec), or the risks its text says the owner accepted, or "none"; the same lines
   go into every review brief. What you know that
   the template does not ask for goes into one of its two slots for facts, one fact per line with its source. `KNOWN AND ACCEPTED` takes another
   ticket's scope, a failure that predates the branch, a gap already accepted. `NO TEST REACHES THIS CODE`
   takes code that a report names as having no automated test: the missing test is accepted, the code is
   not, so the evaluator still runs or reads it. Each such line also goes into `untested` of `state.json`,
   and the final review reads that list. A line that changes how hard to judge does not go anywhere: no
   "last round", no "probe beyond the table", no "stopping early costs the ticket". The rules of judgement
   are the template's, the same in every round.
6. **Transition.** An evaluator's report goes into the table only after the report check: every item its
   brief requires at its depth has a result or an `unchecked:` line. At complete or bounded depth these are
   the criteria rows and the seams; at re-probe depth, each previous finding and each dispute. At every
   depth, the architecture result, the result of the brief's `MUTATION` mode and, in the simplify pass, the four
   results of each row (`references/simplify.md`, step 4), where `unchecked:` counts as missing. After a new session of
   the round, each finding of the saved drafts is in the report or has a ruling. Missing items take the
   one follow-up of Reports are files, and its answer is checked the same way. Items still missing go to
   `untested`. A `PASS` with missing items counts as `GAPS`, but a previous `BLOCKER` with no ruling stays one, and a row
   still without its four results is a `BLOCKER` under any verdict, without other proof: its simplification is reverted.

   | gate  | verdict                       | action                                                          |
   | ----- | ----------------------------- | --------------------------------------------------------------- |
   | red   | any                           | rework — the objective layer outranks the verdict               |
   | green | `BLOCKER`                     | rework                                                          |
   | green | `BLOCKER [unclear]` only      | the first time rework, later accept (Unclear code, below)       |
   | green | `[unclear]`, no legal `PLAIN` | read as `GAPS`: a bypass for the owner (Rule collision, below)  |
   | green | `BLOCKER` missing a field     | read as `GAPS`                                                  |
   | green | `BLOCKER` beyond the method   | supersede the method (below), then one rework                   |
   | green | `GAPS`                        | accept; the gaps go into the report, not into a round           |
   | green | `PASS`                        | accept                                                          |
   | —     | `STATUS: NO-COMMIT`           | another round with the diagnosis, not `blocked`; unclear-only rework: below |
   | —     | `STATUS: BLOCKED-PLAN`        | the deviation protocol below                                    |
   | —     | `STATUS: NEEDS-INPUT`         | answer from the plan; else decide conservatively and go on      |

   **Unclear code** gets one rework per ticket. The first verdict with a `BLOCKER [unclear]` sends all its unclear
   findings into that rework, beside the other blockers; write the path of the rework brief into the ticket's
   `unclear_rework` together with the decision. After that rework, also one that ended `NO-COMMIT`, and after round
   3, unclear code blocks nothing and goes into no rework brief: a finding still open, a new one, one that the
   repair caused, one whose dispute was rejected. When a rework of unclear code alone ends `NO-COMMIT`, no round
   follows for the diagnosis: read the table with the last verdict and the current gate. What the last verdict
   still holds goes into `notes` and the report with its `WHERE` and `PLAIN`, and the ticket is accepted when
   nothing else blocks.

   **Beyond the method** — the finding closes only by an approach the ticket did not prescribe, or it is
   the previous round's finding one level down (the same root cause, a different path), or it is the second
   `BLOCKER` on the same seam. Unclear code is never this. Rework inside the method would buy the next level, not
   the guarantee.
   Replace the method as at initialisation, record the deviation (`kind: method`), and give one rework
   with the new method; that round does not count towards the budget. Only an unfixed `BLOCKER` inside
   the new method blocks. When no method inside the ticket can hold the guarantee, the guarantee itself
   is the question: the ticket is `blocked`, and the message to the owner names the guarantee and why it
   does not hold.

   **Deciding for the owner** — a question the plan does not answer gets the conservative reading: the one
   that changes less, keeps the existing behaviour, or narrows rather than widens. It is written into the
   ticket's `notes` and into the PR body under `Decisions`. The owner reads the PR, not the chat.

   A gap never costs a round and never reaches `blocked`: the shipped behaviour is right and only its gate is
   missing. Take a gap into a round only when you decide it is worth one, and say so in `progress`.
7. **Rework** — findings verbatim into the next brief (unclear code into one brief only, step 6), `rounds` grows,
   the round has its own brief and report path. The brief names the findings, the guarantee and the seams, and
   nothing on how to fix: the way to close a finding is the executor's, and a fix you design is a method nobody
   evaluated. An architecture finding goes with its `SUGGESTED STRUCTURE` verbatim, an unclear-code finding with its
   `PLAIN`: it is the evaluator's diagnosis, and the executor may remove the smell another way. The
   executor answers each `BLOCKER` with `FIX` — a separate commit pushed to the same PR (in the simplify pass:
   `references/simplify.md`, step 5) — or `DISPUTE` with one of the proofs that the rework block names. It can run
   the commands cheaply, but it is the author, so it does not decide: the next round's evaluator reruns both sides
   and rules. An upheld dispute turns the finding into a `GAP`; a rejected one is final: the finding stands and is
   never argued twice.
   A red gate is never disputed. A round of disputes only is `DONE` with no new commit; its disputes go verbatim
   into the re-probe brief.
   Rounds 1–2 reuse the proven executor terminal — the ticket's `terminal` in `state.json`, or the
   `terminal` field of `orca orchestration worker-show --dispatch <previous dispatch> --json`:
   `worker-start --spec-file <rework brief path> --task-title "<nn> r<round>" --terminal <handle>
   --worktree id:<child wt> --json` (`--spec-file` creates the round's task; `--model` and `--effort` do
   not combine with `--terminal`). The receipt's `dispatchId` is the round's: record it as the ticket's
   `dispatch_id`. The terminal now belongs to that Dispatch: one `worker-release` of the latest
   `dispatch_id` closes it, and the earlier rounds' rows stay `retained` in `worker-list`
   (`reason: ownership_transferred`) with nothing left to release. A worker with no terminal cannot be reused — its rounds go to a fresh
   worker with the handoff block, as round 3 does. Round 3 is a **fresh** worker with the full brief plus
   the handoff block, and the old one is released. Findings that
   repeat the previous round's in substance are "beyond the method" (transition table), not a fourth try of
   the same. Otherwise `blocked` after round 3, on a red gate or an unfixed `BLOCKER`.
8. **Accept** (a stack run: `references/stack.md`, One ticket; nothing is merged) — with the PR's CI green when it has one
   (step 4): `gh pr ready <n>`. Every commit of the PR lands on the base
   branch as it is: the repositories allow no squash and no merge commit. So fold the fix commits first, in
   the child worktree once its executor has reported: `git fetch origin <feature branch> &&
   GIT_SEQUENCE_EDITOR=: git rebase -i --autosquash origin/<feature branch> && git push --force-with-lease`.
   Each commit left is one conventional line with no attribution and follows the repository's commit rules
   (a commit that changes a published path changes nothing else, when the rules say so); a commit that
   breaks them is a rework finding, not a merge. Then `gh pr merge <n> --rebase` into the feature branch;
   `git pull --ff-only` in the feature worktree; record the feature branch head after the merge. `task-update` is not needed for a valid `worker_done`; set `--result` on
   the task only for `blocked`. Release the retained executor (`worker-release`). The child worktree and
   its branch **stay**: its card is the ticket's line in the progress view (`PR 1/N`, `PR 2/N`, …) —
   `orca worktree set --worktree id:<child wt> --workspace-status completed --comment "merged · <merge sha>"
   --json`. They are removed all at once after the feature PR is merged (Cleanup, below). Update the
   parent card: `--comment "<k>/<N> merged · run dir <path>"`.

   **Tick the criteria** when the ticket is a GitHub issue. First flip each criterion in `state.json` to
   `passed`, with its command and the output that proves it in `evidence`: your own gate run, or a check
   output in the report. Then tick exactly those boxes in the issue: read the body
   (`gh issue view <n> --json body -q .body`), change `- [ ]` to `- [x]` only in the acceptance-criteria
   section and only for the criteria that are `passed`, and write it back
   (`gh issue edit <n> --body-file <file>`). Change nothing else in the body. A criterion without proof stays
   unticked. A `superseded` criterion stays unticked and gets one line under it:
   `superseded: <why>, see the feature PR`. Ticket files are not edited; their status is in `state.json`.

   A merge conflict is a planning defect, not the worker's: the `touches` overlapped. Do not resolve it —
   you would be reading the diff. Give the conflict block (`references/briefs.md`) to the chunk's executor
   as a round in its terminal (the `worker-start --terminal` form of step 7, title `<nn> conflict`): it
   merges the feature branch into its own worktree, resolves, pushes, and reports; then retry. Record
   the pair as overlapping so they never share a batch again.
9. **Blocked** — `task-update --id <task id> --status blocked --result '{"reason": …}' --json`, release the
   retained executor, the card comment names the
   reason, its worktree and PR stay as evidence, one escalation message to the user, and the next unblocked
   ticket is taken. No unblocked ticket left — stop with the report.

**Integration gate** (none in a stack run) — after the batch's last merge, the gate in the feature worktree. Red — a repair worker
**in the feature worktree** (`--worktree current`, the one place a worker writes there), briefed with every
member's goal and the failure verbatim; rounds count on the batch, the third is `blocked` for the batch.
Green — the batch is closed, its members' dependants open, and only then the next batch starts. In light
mode a green integration gate is followed by the batch review (Light mode, below), and the batch closes
after it.

**Every repair worker** — a red integration gate, a red final gate, a review's findings, in either mode — is
`opus` at `medium` in the feature worktree. It fixes what the gate or the review found, and in light mode nothing
reviews its work again:

```text
orca orchestration worker-start --spec-file <repair brief path> --task-title "<batch <id> | final> repair r<n>" \
  --worktree current --agent claude --model opus --effort medium --json
```

## The final gate

The end of each step below is a rotation point (The coordinator's context): count the compactions there.
Record each finished step in `final` of `state.json`. A stack run takes these steps in the worktree of the top
layer, and a repair goes to the layer that owns the code (`references/stack.md`, The final gate).

1. **Simplify** — first, so that the full gate and the review judge the final code. A light run skips it
   (`final.simplify` = `off: light`), and so does a `single` run (`off: one ticket`). In every other run read
   [`references/simplify.md`](references/simplify.md) now and do what it says.
2. The **full gate** on a clean feature worktree — every gate the rules name, including an expensive one
   that was skipped per chunk. Every child worktree is a `passed` ticket's (kept for its card) or a
   `blocked` one's, and none holds uncommitted work. When the profile picks the run by the affected
   projects, the pick is a union: every row that matches adds its run, and one change can need several.
   A run that skips tests the change can break does not stand in for them — a browser mode that leaves
   out the api-only tests does not prove a backend change. When the table and the change disagree, run
   more, and report the table as a finding against the profile. Each attempt of the full gate, a rerun after
   a repair included, saves its whole output to `reports/final-gate-r<n>.txt`, `<n>` counting from 1.
3. **Review** — three review workers in the feature worktree, started at once through Orca over
   `origin/<base>..HEAD` with the spec as the originating document, one per axis (`references/briefs.md`,
   Review workers): **spec** and **standards** each call the Skill tool with "code-review" for their one axis, **architecture**
   calls it with "architecture-review" in Change mode. Each brief names the rule files of the area map for the
   paths of the range, and every `untested` line of `state.json`. Reports go to
   `reports/final-review-r1-<axis>.md`; the review is BLOCKERS when any of the three is, and a report is
   BLOCKERS only with a blocker or major finding: minor findings alone go into the final report. The confirmed
   blocker and major findings get one repair worker, the full gate on the repaired head and one more review pass,
   sized to the repair: its range is the repair's commits, and it runs only the axes that can find a defect in
   what the repair changed. Read `git diff --stat` of the repair to choose:
   - code of a domain — the axes whose findings the repair closed, plus architecture when an import or a
     module moved;
   - docs, a skill or a script, with no application code — standards alone;
   - a change that the gate proves completely (an unused export, a format fix) — no review.
   Name the chosen axes and the reason in one line of the report to the owner. Three full reviews of a small
   repair cost runs and find nothing (the owner stopped such a pass). A blocker on the second pass ends the
   run as blocked; unclear code that this pass finds goes into the report.
   In light mode the review runs once and the repair is not reviewed again (Light mode, below). A review
   that the owner orders per ticket on top of the evaluator runs on the ticket's first round only: a later
   round is the evaluator's re-probe.

   Every review worker — final and per batch, for each axis its pass runs — is started the same way, with
   the agent value of `reviewer`, one worker per axis:

   ```text
   orca orchestration worker-start --spec-file <review brief path of the axis> \
     --task-title "<final | batch <id>> review: <spec | standards | architecture>" \
     --worktree current --agent <claude|codex> --model <actual id> [--effort <level>] --json
   ```

   For `claude` the default pair is `opus` at `medium`, and a part that the value names replaces it. For
   `codex` pass the actual id of its model part (`latest` when it names none) and the effort it names
   (An agent value, above); a Claude alias means nothing to it. The brief is the
   same text for both. `code-review` and `architecture-review` ship beside this skill; an agent that
   cannot load one (Codex) reads `${CLAUDE_SKILL_DIR}/../<skill>/SKILL.md` and follows it, with
   CLAUDE_SKILL_DIR set to `${CLAUDE_SKILL_DIR}/../<skill>` in every shell that runs one of its scripts. When
   the profile or the rules name another review workflow, its own instructions are the fallback of its axes
   (`references/briefs.md`, Review workers).
4. **Completeness** — the spec against the merged tickets: an item no ticket covers becomes a synthesized
   ticket and goes through the normal loop. Writing it in outside the loop is not allowed.
5. **Summary** — once the range is final (the review's repair has landed, completeness added nothing), one
   summary worker in the feature worktree over `origin/<base>..HEAD`, read-only, briefed from
   `references/briefs.md`: `worker-start --spec-file <summary brief path> --task-title "final summary"
   --worktree current --agent claude --model opus --effort medium --json`. Report to
   `reports/final-summary.md`: the `Summary` view and the `Merge danger` of the whole feature, drawn from
   the diff you do not read. With `repo.artifacts` at `null` the brief has no `[artifacts:]` lines. With
   it set, the same worker also writes `run-overview.json` into `<run_dir>/artifacts/<sha8 of HEAD>/`
   and a `WEB UI:` line in the report; the slider waits for Delivery (PR artifacts). The step is done
   when `reports/final-summary.md` passes the report check, and, with `repo.artifacts` set, that JSON
   exists.
6. Parent card: `--workspace-status in-review --comment "<N>/<N> merged · gate green · report <path>"`.
   A spec that is a GitHub issue moves to `In Review` on its board (The board, above).

## Light mode (`--light`)

The same run with the evaluators taken out: cheaper and faster, and the judgement of the code moves from
each ticket to one code review per batch and one of the whole feature. Everything not named here is
unchanged — tickets, batches, child worktrees, one PR per ticket, the gate, the diff scan, rework on a red
gate, the integration gate, the deviation protocol, completeness, delivery.

- **No evaluator in the chunk loop.** Step 5 is skipped for every ticket, whatever the area map says.
  Gate green — accept; gate red — rework, rounds as usual. Diff-scan hits go into the ticket's `notes` and,
  verbatim, into its batch review's brief.
- **One review per batch**, after its integration gate is green and before the batch is closed: the three
  review workers (spec, standards, architecture) in the feature worktree over `<batch feature_tip>..HEAD` — that batch's merges and nothing else —
  with **the batch's tickets** as the originating document, not the spec. The rest of the spec belongs to
  later batches, and the brief says its absence is not a finding: that is how a review after an implementation step
  judges the step it follows, not the whole plan. Reports to `reports/batch-<id>-review-r1-<axis>.md`. The
  confirmed blocker and major findings get one repair worker in the feature worktree and the gate after it — no
  second review of the batch. Only then are the batch's dependants opened.
- **One review at the end.** The final gate's review runs exactly once over the whole feature against the
  whole spec, whatever the profile's `review rounds` says. The confirmed blocker and major findings get one
  repair worker and the full gate after it — no second review pass.
- What each review found and what its repair closed go into the delivery report.
- **The report says the run was light** and names the tickets whose area the profile marks `mandatory`:
  those went without the evaluator the full mode would have given them.
- `--evaluator` is recorded and starts nothing: no worker of a light run takes its value.
- `state.json` records `"mode": "light"`; a resumed or rotated session takes the mode from there.

## Stack mode (`--stack`)

The same run with the merges taken out: every ticket ends as an open PR on top of the previous one, so the owner
reads each change alone and can ask for a repair in any of them before anything lands. Read
[`references/stack.md`](references/stack.md) at Initialisation, before the plan of the batches: it holds the order of
the tickets, Accept, the repair of a lower layer with the rebase of those above it, and the two steps of
delivery. `state.json` records `stack`; a resumed or rotated session takes the mode from there. It combines with
`--light`.

## Delivery

**A stack run** delivers the open stack first and creates the feature PR only on the owner's word
(`references/stack.md`, Delivery).

A green final gate goes straight to the feature PR: post the report in the coordinator turn and create
the PR right after it, in the same turn. The owner judges the run on the PR's review. The report:

- **rule collisions, first of all** — each `kind: rule` record: the rule in plain words with its path:line,
  what the plan wanted, what the run decided by itself, where the code is, the option not taken; a
  `bypass: true` one opens with "the rule is bypassed". None — the line "no rule collisions";
- the `Summary` and the `Merge danger` blocks, verbatim from `reports/final-summary.md`;
- tickets → PRs → merge SHAs → criterion statuses; who judged each round of each ticket; which tickets
  ran in which batch; any `blocked` ticket with its worktree path and PR;
- **deviations from the plan** — mandatory when there was one, otherwise the line "no deviations";
- **the simplify pass** — `final.simplify` in one line; when it ran, from its last scan report, verbatim:
  `NEEDS THE OWNER`, and `REMOVED TESTS` of a pass that is done. A dropped one removed no test from the feature: give
  its table as more proposals instead;
- gaps carried, unclear code that no repair closed, with its `WHERE` and `PLAIN`, out-of-scope findings, the manual
  tail (deploys, stand checks) the rules call non-automatable.

Then read [`references/pr-body.md`](references/pr-body.md) — it lists the sections of the body and the
form of an item — then `gh pr create --base <default branch> --head <feature branch>` with a one-line
conventional title and a body (`--body-file`) built by that file. No AI attribution anywhere. Record its
number as `feature_pr`, `status: delivered` and `finished_at`. The feature worktree and every child live
until that PR is merged.

When the spec is a GitHub issue, prove the link right after the PR exists, and again after each edit of
its body: `gh pr view <feature_pr> --json closingIssuesReferences --jq '[.closingIssuesReferences[].number]'`
lists the spec issue and every `passed` ticket issue. A number that is missing has no `Closes` line of its
own at the top of the body: add it and read the list again. The list does not prove the Development block
of the issue, which only the owner's browser shows: the place of the lines is what fills it. The spec issue
is the one the owner opens to find the PR.

**The feature PR's CI is the last gate, and it is yours.** When the `ci` slot gives that PR a CI, start
`gh pr checks <feature_pr> --watch` right after the PR is created (single-ticket mode: made ready). Red — a
repair worker in the feature worktree, briefed as for a red final gate with the failing log
(`gh run view <run-id> --log-failed`) as "what is red"; it pushes, and you watch again. Report the CI
result with the PR link: the delivery is not reported as done before the checks are green.

**PR artifacts — the feature PR only.** A ticket PR never gets them. Every head `H` of the feature PR gets
its own set, built from scratch over `origin/<base>..H`, in its own folder `<a>` =
`<run_dir>/artifacts/<sha8 of H>/` (absolute, as is every path given to a bin). Nothing of another head
is copied, reused or written over. With `repo.artifacts` at `null` no worker starts and no bin runs: the
one line is `PR artifacts skipped: no pm-kit`, and step 4 still sends it. Otherwise read
`<kit>/docs/artifacts.md` once, and for each `H` = `gh pr view <feature_pr> --json headRefOid -q
.headRefOid` — the head the PR has once it is created (single-ticket mode: made ready; a push to the draft
publishes nothing), then each head a CI repair pushes:

1. `final.artifacts` already holds a `<sha8>:` entry — this head is published; stop here.
2. **Build.** A worker of `H` is done when its report file exists; no report — start that worker again,
   with the same brief, and it writes its folder anew. The summary report of `H` is
   `reports/final-summary.md` when `<a>` is the folder the final summary wrote, else `<a>/summary.md`:
   missing — start the summary worker with the full summary brief (`references/briefs.md`): head sha `H`,
   range `origin/<base>..H`, `<artifacts dir>` = `<a>`, report `<a>/summary.md`; the report check applies
   to it as to any report. Then the slider, by the `WEB UI:` line of that report: `yes`, a `data` folder
   in `repo.artifacts`, and a non-empty `visual_diff.serve` in `<data>/pm.json` — the visual-diff worker
   (`references/briefs.md`), head sha `H`, `<artifacts dir>` = `<a>`, report `<a>/visual-diff.md`, started
   when that report is missing. Any of the three missing — no worker, and the slider line of `H` is
   `visual diff skipped: <no web UI in origin/<base>..H | no data folder | no visual_diff.serve>`. The
   worker's `STATUS: SKIPPED: <why>` — no slider for `H`, and its line is `visual diff skipped: <why>`.
   Both workers read and run the code of `H` only — the sha in the range, and a detached worktree at `H`
   for anything they run — never the feature worktree, which a CI repair may change under them.
3. **Publish**, once the workers of `H` are done and its checks have finished: with CI, the `--watch` on
   `H` ends, green or red; with none, right away. A push during a watch waits for the watch of its own
   head. The workers' JSON is the source and is never edited: each publish writes
   `<a>/run-overview.publish.json` from `<a>/run-overview.json` anew, with `pr` = `feature_pr`, `commit`
   = `H`, and `checks` = the worker's rows plus the CI rows of `H`, read by the sha and not by the PR, from
   the commit's status check rollup — check runs and commit statuses both, every workflow:

   ```sh
   gh api graphql -F o=<owner> -F r=<repo> -F h=<H> -f query='query($o:String!,$r:String!,$h:GitObjectID!){repository(owner:$o,name:$r){object(oid:$h){...on Commit{statusCheckRollup{state contexts(first:100){nodes{__typename ...on CheckRun{name conclusion status startedAt checkSuite{workflowRun{workflow{name}}}} ...on StatusContext{context state createdAt}}}}}}}}' \
     --jq '.data.repository.object.statusCheckRollup // empty | . as $s | ($s.contexts.nodes | map(if .__typename == "CheckRun" then {l: "\(.checkSuite.workflowRun.workflow.name // "check") / \(.name)", v: (.conclusion // .status), t: .startedAt} else {l: .context, v: .state, t: .createdAt} end) | group_by(.l) | map(max_by(.t)) | .[] | [.l, .v]), ["CI", $s.state] | @tsv'
   ```

   One row per line: a check run is labelled `<workflow> / <name>`, a commit status by its context, and a
   label run twice keeps its latest run; the last line, `CI`, is the rollup state of the whole commit,
   the overall CI row. A row is `ok` only at `SUCCESS` (a check run's `NEUTRAL` and `SKIPPED` too). No
   output — `H` has no CI, and no CI rows. Run
   `<kit>/bin/pm-run-overview <a>/run-overview.publish.json --publish <feature worktree>#<feature_pr>`.
   When the worker of `H` reported `DONE`, write `<a>/visual-diff.publish.json` from
   `<a>/visual-diff.json` the same way, with `pr` = `feature_pr` and `head.sha` = `H`, and run
   `<kit>/bin/pm-visual-diff <a>/visual-diff.publish.json --data <data> --publish <feature
   worktree>#<feature_pr>`. A `.publish.json` is the one file of `<a>` written over: it is derived, and
   only the bin reads it.
4. **One line per bin**: the last line of its stdout, or, when stdout is empty, the last line of its
   stderr; a slider that never ran has its skip line from step 2. Append them, `<sha8>:` first, to
   `final.artifacts`, then send the owner one message in the coordinator turn — the PR link and the
   lines — whatever the CI does.

The worktree form of the target lets the bin read `origin`: a repository off GitHub gets its one skip
line, and the run goes on. With `gh_account`, run the bins under the same `GH_TOKEN=` prefix. An exit 2
that names a JSON field is fixed once, in the source JSON when the worker wrote the field, and run again; any other failure is its line as the
bin printed it, and the run goes on, delivered. A session that resumes in `delivery` with `feature_pr`
set compares the PR's head with the last `<sha8>:` entry of `final.artifacts`: a head with no entry is
built and published now, from step 2: the reports that exist are kept, the missing ones are started.

## Cleanup — once the feature PR is merged

Nothing is removed before: the children are the cards the owner watches the run by. When the owner says the
feature PR is merged — in the coordinator terminal, or a `--resume` session finds
`gh pr view <feature_pr> --json state` at `MERGED` — remove everything at once:

1. Every child worktree: `orca worktree rm --worktree id:<child wt> --run-hooks --force --json`. Always pass
   `--force`: git refuses to remove a worktree that holds a submodule, and Orca still answers `ok` while
   removing nothing. Trust `git -C <hub> worktree list` and the missing directory, not the JSON. The repository's
   archive hook may refuse (`worktree_archive_hook_failed`) — a rebase merge rewrites the commits, so it is not an ancestry merge, and
   setup leaves ignored files behind — and `--force` does not waive a hook. When the child's PR is `MERGED`
   and `git status --porcelain` in the child is empty, the merge is the proof no work is lost: repeat with
   `--run-hooks --force --allow-failed-archive-hook`. Short of that proof — a `blocked` ticket's worktree — it
   stays, and the last message names it.
2. The children's remote branches that GitHub did not delete: `git push origin --delete <child branch>`.
3. The issues, when the spec and its tickets are GitHub issues: read the state of the spec issue and of
   every ticket issue of the run, the rework tickets included
   (`gh api graphql … issue(number:<spec>){state subIssues(first:100){nodes{number state}}}`). `Closes #<n>`
   in the PR body closes most of them, but not a ticket the body left out or one that was reopened. Close
   each open issue whose ticket is `passed`: `gh issue close <n> --reason completed`. An open criterion
   that is a manual-tail item does not keep its issue open: first check that the item is written in the
   feature PR body or in the spec, then close. A `blocked` ticket's issue stays open. Read the states
   again, and name in the last message every issue you closed and every one that stays open.
4. `state.json`: `status: merged`. The run directory stays.
5. The feature worktree is yours to stand in, so it is not yours to remove: end with the command for the
   owner, `orca worktree rm --worktree id:<feature wt> --run-hooks --force --json`, run from the hub, then
   `git worktree list` to confirm.

## Autonomy and its one exception

Do not ask for confirmation and do not check in "just in case": the point of the run is that the owner left
and will read the feature PR. Every decision taken in their place — a replaced method, an assumption, a gap
accepted — is a line in that PR's body, so the review is where they comment. The feature PR is created
the moment the final gate is green (Delivery; a stack run waits for the owner's word). The one stop is a `blocked` ticket (one message, no waiting).

**Who judged.** Every message to the owner that names a ticket's state names who judged its last round:
the gate alone, an evaluator (agent, model and depth) or a review (agent and model).

**Usage limit.** A warning of a usage limit, in your session or in a worker's report, goes to the owner in
the same turn — one message, no waiting: what is left, which workers are live, and the choices (go on,
stop at the end of the batch, move the evaluators and the reviews to the other agent). A run that meets the limit in silence
stands idle for hours.

**Deviation.** The plan is a contract: a weakened test, a narrowed scope, "I did it another way" are defects
and go back into rework. A deviation is one case only — the plan is **mechanically wrong** (the command does
not exist, the criterion is unreachable by the design of the code, the goal contradicts a repository rule or
another ticket). On `BLOCKED-PLAN`: start two independent read-only `opus` workers in the child worktree with
the fact and its proof and nothing else — "find a way to execute the plan as written; answer `EXECUTABLE` plus
the method, or `IMPOSSIBLE` plus proof from the code". `EXECUTABLE` without a method is `IMPOSSIBLE`. Two
`IMPOSSIBLE` accept the deviation: the criterion becomes `superseded` with a record (what, why, where, who
confirmed) in `state.json` and in the report; it is never deleted and never turns green.

**Rule collision.** The plan, a brief or the simplest code meets a repository rule (a lint restriction, a rule
file, a custom), and the run settles it: another method, another place, a dropped criterion, an exception to the
rule. You decide without the owner, and the owner learns it from the report, not from a review of the code.
Take the option whose code keeps what the rule protects. Green lint does not prove that: a list of zero or one
item that a processor maps over is the `if` its lint forbids. Settle a collision before the rework or repair
brief, so that the worker gets one answer and not two rules that fight. A recorded bypass closes no unclear-code
finding: while the rules permit a plain form, here or in another module, the worker writes it in the rework or
repair that unclear code gets, and the record then gets that form with `bypass: false`. When the finding or an upheld
dispute shows that they forbid every plain form, it goes to the owner with `bypass: true`, and no worker gets it
again. Record
each collision under `deviations` with `kind: rule` (`references/state.md`) in the same step as the decision, whoever found it: a `BLOCKED-PLAN`, a line
of an executor's report, an evaluator, a review, or you while planning. `bypass: true` marks a decision whose
code still does the forbidden thing in another form. A decision repeated in the next ticket is added to
`tickets` of the same record. A collision that also changes a method or a criterion has that record too.

## The coordinator's context

You read tickets, the spec, `state.json`, gate output and report files. **You read no sources and no
diffs.** Keep worker output out of your context: `worker-read` only for a diagnosis, `| tail -n 40` on every
gate.

**The count of compactions decides the rotation.** At every rotation point, run `"${CLAUDE_SKILL_DIR}/scripts/compactions.sh"`
of this skill: it prints how many times the context of this session was compacted. At **2** or more, rotate:
a coordinator on its third compaction decides worse, and the next batch would bring it there. A fresh
session starts from 0. When the script fails (the coordinator is not Claude Code, or the transcript is not
found), rotate at a rotation point when the session has grown heavy.

**A rotation point** is a place where nothing of the run is in motion: a batch is closed and the next one is
not started, or a step of the final gate is finished and the next one is not started. No dispatch is live,
no worker is kept open, and the watchdog is off (neither `watchdog.pid` nor `watchdog.task` in the run dir). The feature worktree is clean, and the gate was green on its `HEAD`. Every result
so far is in `state.json`. Never rotate while a worker develops, repairs, evaluates or reviews, and never
between a verdict and its transition: the result would come back to a session that is gone.

**A rotation is a handoff through `state.json` alone.** The successor is a new coordinator session in the
same feature worktree: no new worktree, no new branch, no new Orca run. It gets the same call as you got — the agent values as given, never an actual id — and
nothing else — no summary, no message, no word of yours in its prompt. What it needs and the state lacks, it
does not have. So:

1. Bring `state.json` up to date by `references/state.md`: `phase`, `final`, every ticket and batch, and
   the three lists that otherwise live only in your chat — `owner`, `lessons` and `open`.
2. Write `handoff`: the time, the compaction count, your own terminal (`$ORCA_TERMINAL_HANDLE`, or `null` when you run as an Orca chat), the `HEAD`
   the gate was green on, and `next` — the one action the successor starts with, named so that it needs no
   question: "assemble batch 3 (tickets 05, 06)", "final gate: start the review".
3. Start the successor with the `brain` of `state.json` ([Brain launch](#brain-launch)) and end the turn
   saying nothing more:

```text
orca terminal create --worktree active --title "coordinator" --command '<brain launch>' --json
```

The successor binds the run to itself with `run-use` — from then on the run's mail wakes it and not you —
and closes your terminal once it has taken the run (Start of every coordinator session), so the chats do
not pile up; an Orca chat coordinator wrote `null` and leaves no terminal to close. Do not close your own terminal: a successor that failed to start would leave the run
with no coordinator at all.

Use a fresh executor for round 3 (step 7).

## Why one writer per worktree

Two writers in one tree overwrite each other. One writer per worktree, a file split and an external oracle
(gate, evaluator, integration gate) are what make parallel work hold.
