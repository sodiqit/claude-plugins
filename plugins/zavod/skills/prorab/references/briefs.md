# Briefs

Every worker starts with a fresh context and an Orca preamble that carries its Task and Dispatch ids and the
lifecycle commands (`worker_done`, `ask`). The preamble owns the lifecycle; the brief
owns the work. Do not restate lifecycle commands in a brief — a second, paraphrased copy is how a worker ends
up with two contradicting contracts. The brief says only *when* the preamble's `worker_done` is
`--outcome succeeded` and what to attach.

The coordinator fills every angle bracket and pastes the report path verbatim: a path the worker has to
derive is a path the worker gets wrong. It also writes every `${CLAUDE_SKILL_DIR}` out as the full path of
the prorab skill directory: a worker's shell has no such variable. The same text goes to `briefs/<ticket id>-<role>-r<round>.md`
before the worker starts.

Before you write a brief, load the `writing-for-agents` skill with the Skill tool (in Codex, invoke
`$writing-for-agents`) and write it by that skill. The templates below stay as they are; the skill covers
the text you write into them.

A template's rules are not the coordinator's to reword or reinforce. What the coordinator knows beyond
them is a fact and goes into a slot for facts (the evaluator's `KNOWN AND ACCEPTED` and `NO TEST REACHES
THIS CODE`, a brief's boundaries), one line with its source. A line that changes how hard a worker judges
or how far it searches — "this is the last round", "probe beyond the table", "stopping early costs the
ticket" — goes nowhere. Neither does a design of a fix: a rework brief carries the findings, and the way
to close them is the executor's.

The line marked `[rejected findings:]` in the evaluator, review and repair templates goes in, as written
with the path filled in, when `rejected_findings` of `state.json` holds a path; with `null` it is left out.
The brief names the file and never copies it: the owner's bank can grow while the run goes on.

The block marked `[stryker:]` in the executor template and the line marked so in the rework block go in
when `repo.mutation` of `state.json` is `stryker <command>`: `<the command>` is that command with the SHA of
the ticket's feature tip in place of `<base>`, as in the evaluator's `MUTATION` block. With `manual` they
are left out.

The lines marked `[artifacts:]` in the summary template go in when `repo.artifacts` of `state.json` is set;
with `null` they are left out. `<kit>` and `<data>` are its two paths; `<artifacts dir>` is the folder of
the head the worker builds for, `<run dir>/artifacts/<sha8 of that head>/` (`SKILL.md`, PR artifacts).

## Executor

In a one-ticket spec (`"single": true`) fill the template with the feature worktree and the feature branch
in place of the child's, "based on" the base branch, and a PR with `--base <base branch>`.

```
WHERE YOU WORK:
  worktree: <child worktree absolute path>, branch <child branch>, based on <feature branch>.
  Every path you Read/Edit/Write starts with that worktree path. Every Bash command carries its own
  `cd <worktree> && …`; git is `git -C <worktree> …`.
  First: `git -C <worktree> rev-parse --abbrev-ref HEAD`. Not <child branch> — stop and report a diagnosis.
  You are the only writer in this worktree. Do the work yourself: subagents only for read-only recon, and
  only when that is cheaper than a grep.

GOAL (verbatim from ticket <id>):
  <goal>
GUARANTEE: <one sentence>   THREAT: <drift | adversarial>
METHOD: <the ticket's approach, or the coordinator's replacement with one line on why>
  The guarantee outranks the method: a negative test proves the guarantee against the threat, no more.

SEAMS (the evaluator gets this block word for word and probes both edges of each seam):
  - <seam>: passes <what must work>; refuses <what must be refused, each form named>
  Hold each edge with its own check: one that goes red when that edge moves.

ACCEPTANCE CRITERIA AND CHECK COMMANDS:
  - <criterion> → <scoped command with short output>
  Run these, and the repository gate scoped to the projects you touched: <gate scoped>.
  [expensive full gate:] The repository-wide run takes <time> and runs once at the end of the whole
    feature — do not start it, including "just in case", and also when a criterion above names it: the
    final gate meets that criterion. From that suite, run only the tests that reach your diff or that this
    ticket adds: <the form that selects tests>. If no test reaches your diff, run none and say so.
    [the ticket changes what every test runs on:] Run the whole suite once: <full suite command>.
  Write a failing test before the code where the criterion is behaviour; attach both outputs — red before,
  green after. A test green from the start does not check the thing it was written for.
  Done means you ran the real thing this ticket changes (its feature path, command or page) and attached that output; a green test run alone is not done.

BOUNDARIES (do not touch):
  - <paths outside `touches`, the spec's boundaries section, the sibling areas>
  A problem beyond the boundary is not yours to repair: name it as an out-of-scope line in the report.

ENTRY POINTS (read-only):
  - spec: <path or URL>#<section>
  - ticket: <path or URL>
  - <samples and precedents the ticket names>

RULES:
  - before the code, read the repository instructions for the areas you touch: <rule files>;
  - search the codebase before deciding something is not implemented;
  - <repository customs: language of sources, comments, naming, forbidden practices>;
  - your code is read with this block before it lands, so write for its reader: <the UNCLEAR CODE block>
  - no branch, layer or test for an improbable case whose failure cannot cause the harm the guarantee
    names; the code base does not grow for a case that costs nothing;
  - no plan identifiers (ticket numbers, criterion ids) in the names of code or tests;
  - git: `add`, `commit` and `push` on <child branch> only. No checkout, branch, rebase, worktree, merge.
  - every commit you make lands on the base branch as it is (no squash): one conventional line each, a
    commit per meaningful step, and the repository's commit rules for what one commit may contain.
    Before your first commit, load the `technical-writing` skill with the Skill tool (in Codex, invoke
    `$technical-writing`) and follow its rules for the commit and PR titles.

[stryker:] CHECK BEFORE HAND-IN — after the criteria are green and committed, before the report:
  1. Run `cd <worktree> && <the command>` once. The result is the line that starts with `mutation:`.
  2. Sort each survivor into one bucket:
     hides a bug — under this mutant a consumer (a caller, a user, a stored row) on real production inputs
                   sees a violation of the ticket or spec contract: write a test of the consumer's scenario
                   that goes red on it;
     equivalent  — only on one of three grounds: the compiled or formatted text is the same; an argument
                   over the inputs the contract allows shows the consumer sees the same result; an
                   exhaustive run over a stated finite domain. One line "equivalent: <mutation> — <ground> —
                   <argument or command and result>", no test;
     not decided — no harm proven and no ground: one line, no test. A green sample of inputs is "no
                   difference observed on <domain>", not a ground.
     A survivor on a boundary that the spec or the ticket names (a limit, a deadline, a retry count, a
     precision, an HTTP status range, an empty or missing value of a named field) is checked at that edge,
     never put in "not decided": real data reaches those boundaries. It hides a bug when the consumer sees
     a contract violation at that edge; otherwise it is equivalent, with its ground.
  3. The kill count is not a target. Never make a scenario less real to kill a mutant. Test the consumer's
     scenario, never an implementation detail: the number or order of calls, a list of exports, a
     snapshot, a full message text.
  4. If you added tests: commit, and run the command once more. Two runs at most.
  5. Write the buckets and the `mutation:` line of each run to <mutation file path>, not to the report.

DONE:
  1. `git -C <worktree> push -u origin <child branch>`.
  2. Open a draft PR into the feature branch:
     `<gh prefix> gh pr create --draft --base <feature branch> --head <child branch> --title "<one conventional line>" --body "Ticket: <ref>"`
     No AI attribution in commits or the PR.
  3. Write the report (below), then `worker_done --outcome succeeded --report-path <report path>`.
     Report right after the push: a CI of the PR, when it has one, is the coordinator's to watch.

IF THE PLAN IS MECHANICALLY WRONG (the command does not exist, the criterion is unreachable by the design
of the code, the goal contradicts a repository rule): stop, and report STATUS: BLOCKED-PLAN with one line —
what the plan demands, why it is impossible, the proof (file, command output). No silent workaround: a
workaround inside a ticket is indistinguishable from a defect.

DID NOT MAKE IT: roll back to a clean tree, do not commit half-done work, report STATUS: NO-COMMIT with the
diagnosis. A question only the coordinator can answer: use the preamble's `ask`, then end your turn — the
answer wakes you. Report STATUS: NEEDS-INPUT with the question only when the answer says the coordinator
cannot decide it.

Any status other than DONE is `worker_done --outcome failed` — never hide a failure in prose.

REPORT — the file is the report; your message is three lines at most.
  file: <report path>                        ← this exact path
  first line: STATUS: DONE | NO-COMMIT | BLOCKED-PLAN | NEEDS-INPUT
  body: commit SHAs; PR number; each check command and its actual output (the only proof); deviations from
        the goal; `RULE COLLISION:` — one line for each repository rule that made you write the code another
        way than the plan or the simplest code: the rule as path:line, what you wrote, where; `none` without
        one; out-of-scope findings; the merge danger of your diff, two lines:
          DOOR: two-way | one-way — you can walk back through a two-way door, not through a one-way
                one. A destructive action or a hard-to-reverse decision is one-way: name what a revert
                of this PR does not undo, with file:line.
          BLAST RADIUS: the impact of the change — one word, then what may plausibly break and for
                whom, each with the caller or consumer that reaches it.
  last line: === END ===
  The path is outside the repository, so Write works there. Write the file before `worker_done`; a report
  that exists only in your message does not count.

COMMIT: one line, conventional, no body, no attribution.
```

## Handoff block — for a fresh executor after two rounds

The fresh worker gets the full executor brief plus this block. Findings go in verbatim: a retelling repairs a
guess about the finding.

```
ALREADY DONE (do not write it again):
  - commits on <child branch>: <sha> — <what>; PR #<n>
  - criteria already green: <criterion + command output>

WHAT TO FIX (verbatim from the evaluator's verdict and the gate output):
  - <finding 1>
  - <finding 2>
  Answer each BLOCKER with one of two:
    FIX     — a `git commit --fixup=<the commit it fixes>` on <child branch>; rerun the finding's own
              commands and attach the output they give now.
    DISPUTE — only with evidence, one of:
              NOT REPRODUCED — you ran its commands on a clean copy; your exact output;
              ALREADY HELD   — another check goes red on it; the command and its red output;
              OUTSIDE THREAT — a fact with its source on why the change of its MUTATION does not happen.
              The next evaluator reruns both sides and rules. A rejected dispute is final: that finding
              is fixed, not argued again. A dispute without evidence is a FIX you skipped.
  A red gate is never disputed, and neither is a finding marked REJECTED: fix it. The report has one FIX
  or DISPUTE line per finding; a round of disputes only is STATUS: DONE with no new commit.

WHAT NOT TO DO:
  - do not roll back green criteria for the sake of a red one;
  - do not rewrite the ticket from scratch when the finding is local;
  - do not weaken or delete a test to make it green — that is a defect, not a fix.

WHY YOU AND NOT THE PREVIOUS WORKER: two rounds did not close the findings. Look at the code as it is, not
as it was meant to be: the previous solution is not an axiom, but it is not necessarily wrong either.
Fix commits are `git commit --fixup=<the commit they fix>` commits pushed to the same PR; the coordinator
folds them before the merge.
```

## Rework block — rounds 1 and 2, same worker

```
THE COORDINATOR DID NOT ACCEPT ROUND <r>. Findings, verbatim:
  - <gate output, or evaluator finding with its proof>
GUARANTEE and SEAMS stand as in <round-1 brief path>. [A seam this verdict added: <seam, both edges>.]
How to close a finding is yours to choose: the guarantee and the finding's own commands are the bar.
Answer each BLOCKER with one of two:
  FIX     — a `git commit --fixup=<the commit it fixes>` on <child branch> in <worktree>; rerun the finding's own commands and attach
            the output they give now.
  DISPUTE — only with evidence, one of:
            NOT REPRODUCED — you ran its commands on a clean copy; your exact output;
            ALREADY HELD   — another check goes red on it; the command and its red output;
            OUTSIDE THREAT — a fact with its source on why the change of its MUTATION does not happen.
            The next evaluator reruns both sides and rules. A rejected dispute is final: that finding is
            fixed in the next round, not argued again. A dispute without evidence is a FIX you skipped.
A red gate is never disputed, and neither is a finding marked REJECTED.
[stryker:] After the FIX commits, before the push, run the CHECK BEFORE HAND-IN of <round-1 brief path>
  again, with <mutation file path r+1>. A round of disputes only skips it.
Push, rerun the check commands, and
write a new report to <report path r+1>: one FIX or DISPUTE line per finding, STATUS first line,
=== END === last. A round of disputes only is STATUS: DONE with no new commit. Do not weaken a test to make
it green.
```

## Conflict block — when the PR will not merge

```
YOUR PR #<n> CONFLICTS with <feature branch>: another ticket of this batch touched the same lines.
Resolve it in your own worktree and nowhere else:
  git -C <worktree> fetch origin && git -C <worktree> merge origin/<feature branch>
  - keep both intentions; the other ticket's change is not noise and not yours to revert;
  - a conflict resolved by deleting the other side is a defect, not a resolution;
  - rerun your check commands after the merge — a clean merge is not a green one.
CONFLICTING PATHS: <paths git named>
WHAT THE OTHER TICKET WAS FOR: <its goal, one line>
Push, then report to <report path>: the merge SHA, the check output, one line on what you kept from each
side. This is the one time you may run `git merge`.
```

## Unclear code — one block for the executor, the evaluator and the standards review

`<the UNCLEAR CODE block>` in a template is this text, word for word. The coordinator fills its slot from
`owner`, the decisions of the spec, and the `kind: rule` records of `state.json` with `bypass: false`: a bypass
waits for the owner, so a review may still raise it. A name is confirmed when the owner chose the name itself;
one that only stands in a code example of the spec is open.

```
UNCLEAR CODE — the result: a reader who knows the domain and not this change understands each new name where the
  code calls it, and finds every rule of the repository kept in the plainest form. Each miss is paid for at every
  later change, so a finding of these three classes costs a repair:
  1. A name that fails the call test. Take each function, method and member of a `kind` that the change adds
     where the code uses it, with its receiver and arguments. Before you open the body, say in one sentence what
     happens and to which thing: the call is all that its reader has. The name fails when the sentence leaves a
     question open, or when the body mainly does another thing.
  2. A break of a written rule of the repository about names or simple code.
  3. Code that lint accepts and that does in another form what a rule or a lint restriction forbids. Take the
     restrictions that lint puts on each changed file, say what each one protects for the reader, and see if the
     change still gives it.
  You judge each case. Where the line is, from real reviews:
  - `startNext()` fails: the next what? It starts a timer until a status changes: `startStatusChangeTimer()`.
  - `prepareBump(status)` fails: what is prepared, and what is bumped? It signs the transaction again with a higher
    fee: `signBumpedTransaction(status)`.
  - `closeSession(id)` fails: it disconnects the sockets, and the session stays open: `closeSessionSockets(id)`.
  - `revokeApiKey(id)` passes: it also refuses a key that is revoked already, but the sentence is true
    without that guard.
  - `Array.fromAsync(service.listOpenPages())`, where lint forbids a loop, is class 3: the loop moved into a
    generator, and the reader has one more place to open. Plain is the loop.
  Everything else about names and form is taste and stays minor: a better word for a name that passes, the name of
  a type, a field or a constant that keeps the written rules, a file placement, a length. The owner still reads it,
  and a repair for it costs more than it gives.
  A finding gives WHERE (path:line and the line itself), WHY (what the name promises against what the body
  does, or the rule as path:line) and PLAIN (the better name or the plain code; when the rule forbids that
  code too, say so).
  SETTLED: <a name the owner confirmed, a rule collision the run solved — each with its source, or "none">
  These were weighed already and are closed. A name or a form that only the spec, a ticket or another line of this
  brief has is open: it was written before the code, and nobody has read it at its call.
```

## Evaluator

```
YOU JUDGE, YOU DO NOT FIX. Worktree: <child worktree>, branch <child branch>, PR #<n> into <feature branch>.
Read-only: no Edit/Write into the repository. You may run anything; mutate throwaway copies where you can,
and restore whatever you mutate in the worktree itself: the tree must be clean when you finish
(`git -C <worktree> status --porcelain` empty).

THE GUARANTEE this ticket exists to hold:
  <one sentence: the behaviour that must be true after the ticket, e.g. "the wallet chain and the API
  network can never diverge">
THE THREAT it is defended against: <drift — what a teammate does while refactoring: a rename, a dropped
  flag, a moved key, a deleted line | adversarial — any restructuring at all>. A hole outside the threat is
  a GAP line, not a BLOCKER. A missing branch, layer or test for an improbable case whose failure cannot
  cause the harm the guarantee names is not a finding: not a BLOCKER, not a GAP. The code base does not grow
  for a case that costs nothing.

SEAMS (word for word the executor's block — after the criteria rows, probe both edges of each):
  - <seam>: passes <what must work>; refuses <what must be refused, each form named>

THE YARDSTICK: <repository testing rule path, or: a test is good when a plausible violation of the promise
  makes it red and a semantics-preserving refactor leaves it green>. Read it first; judge by its
  completion check, not by what you could break if you tried.

WHAT WAS SHIPPED: `gh pr diff <n>` (range <feature tip>..HEAD in the worktree). Ticket: <ref>. Spec: <ref>.
Objective evidence already in hand: <gate command → output summary>. Diff-scan hits: <verbatim or "none">.

REPOSITORY CUSTOMS (the profile's local customs, verbatim — they bind your verdict as they bind the executor):
  - <custom>

KNOWN AND ACCEPTED — facts, not findings; no BLOCKER on any of them:
  - <another ticket's scope, a failure that predates the branch, a gap accepted in an earlier round — one
    line each, with its source; or "none">

ACCEPTED RISKS — the owner accepted them in the spec's risk map, verbatim with the spec section:
  - <risk: its consequence — one line each; or "none">
  No finding asks for code that closes an accepted risk. Code that the change adds only to close one is
  a major finding: the owner chose to keep the code small instead. A REPRO or a mutant whose harm is the
  consequence of an accepted risk is no finding.

REAL INPUT — every finding about behaviour gives, as path:line, who in the project produces its input or
  state: a caller, a publisher, a client request, a configuration value. Without a producer it is no
  finding: not a BLOCKER, not a GAP.
  Neither is a "what if" case, even on a real input: a power cut, a short blink of a database or broker,
  a restart, a process crash between two writes, a race in a window of milliseconds whose outcome is one
  log row too many or too few. The one exception is a case the spec decides directly.

[rejected findings:] REJECTED FINDINGS: Before you report a finding, read `<rejected_findings path>` and
  check the finding against it. Report no finding of a class it lists.
  A finding dropped this way is no BLOCKER and no GAP: at most one line
  "rejected by the bank: <finding>" in the report.

NO TEST REACHES THIS CODE — the missing test is accepted, the code is not:
  - <code that a report names as having no automated test — one line each, with its source; or "none">
  The missing test is not a finding. The code under it is yours all the same: run it where you can, read
  it where you cannot, and a defect in it is a BLOCKER by the usual reproduction.

<the UNCLEAR CODE block>

CRITERIA (your first rows — one probe each):
  - <criterion>
  [boundaries the testing rule names for this change: <zero | one | maximum | around a threshold>]

DEPTH: <complete pass | bounded: criteria rows first, 8 probes and 10 minutes in all, report of 30 lines
  plus the proofs | re-probe of round <r-1>: its findings, the executor's disputes, and the
  architecture check of the repair delta <head judged in round r-1>..HEAD; nothing else>
TIME LIMIT: 15 minutes from `date` for a complete pass, 10 for bounded or re-probe. The gates and the
  mutation tool run do not count; probes, hand mutants and reading do. At the limit stop: each row not
  done goes under "unchecked:", and the report holds what you proved so far.

METHOD — one pass at the depth above, not a first finding and not an open-ended hunt:
  1. `date` at the start. Each criterion row first: the one violation within the threat a reviewer would
     try first.
  2. What the budget leaves is yours: probe whatever the diff makes you suspect, a row or not. A probe is a
     command, or a mutation of a throwaway copy — an input, a config, a guard.
  3. ARCHITECTURE, at every depth: call the Skill tool with "architecture-review" yourself (an agent without the
     skill reads `${CLAUDE_SKILL_DIR}/../architecture-review/SKILL.md` and follows it, with CLAUDE_SKILL_DIR
     set to `${CLAUDE_SKILL_DIR}/../architecture-review` in every shell that runs one of its scripts) in Change mode. Complete
     or bounded depth: over the same range. Re-probe depth: with the previous architecture
     findings, each judged again on the full repaired head, and the repair delta checked for new ones. One short pass; the probes stay the main work, and it does not count
     against the probe budget. Its proven findings are `BLOCKER [architecture]` rows of the table, its GAP
     lines are GAP lines.
  4. UNCLEAR CODE, at complete or bounded depth: one pass over the diff for each of its three classes, outside
     the probe budget. Each finding is a `BLOCKER [unclear]` row: a rename costs least before the merge.
  5. Report the table `row → probe → what went red`, including the rows caught by nothing. A budget spent
     is a verdict: stop and report.
  At re-probe depth, the table is the previous findings, one row each: fixed (the finding's own commands
  and their output now), still open, or disputed (below); then the new rows of the architecture check of
  the repair delta.

VERDICT — first line of the report, one word:
  BLOCKER — at least one finding carries the full proof below (REPRO, MUTATION, ARCHITECTURE or UNCLEAR).
  GAPS    — the behaviour is right; a row is caught by nothing, a hole exists only outside the threat, or a
            finding you could not reproduce to that standard.
  PASS    — every row is held and gated.

A BLOCKER IS A REPRODUCTION, NOT AN OPINION — commands someone else can paste and get your output:
  wrong behaviour now:  REPRO    the command, its actual output, and the output the ticket promises.
                                 A REPRO needs no mutant: a real input that gives a wrong result is enough.
  a hole in the gate:   MUTATION one Stryker survivor, one hand mutant from the MUTATION list below, or
                                 the one sourced mutant with its BASIS, as a command on a clean copy;
                        GREEN    the check command and its output with the mutation in place;
                        HARM     the command and output that show what breaks (a file:line only when the
                                 harm lives in a runtime you cannot start).
  an architecture smell, marked BLOCKER [architecture]:
                        GRAPH    the lint or dependency-cruiser command and its output line, plus the source
                                 lines you opened and confirmed (file:line), or the file:line of each access;
                        RULE     the layer-map line it breaks and its source (documented: file, or inferred);
                        COST     the everyday change that now has to touch more than one module;
                        SUGGESTED STRUCTURE  before/after, the owning module and the narrow interface: for
                                 an architecture smell who owns what is the diagnosis, so this is not a fix.
                        The threshold is the skill's: a direction-only finding against an inferred map is
                        a GAP line.
  unclear code, marked BLOCKER [unclear]:
                        WHERE, WHY, PLAIN  as its block says; it needs no command.
A finding with a field missing is a GAP line — the coordinator counts the fields and reads a BLOCKER
without them as GAPS. Table and proofs, no prose.

NO RULE GROWTH — no finding asks for a lint rule, a type check, a rule file, AGENTS.md or a skill change,
and none blocks because such a rule is missing: the repair fixes the code. A rule that looks worth it is
one `Rule candidate: <what it catches> — <why> — <cost>` line at the end of the report, for the owner.

A SURVIVING MUTANT IS NOT A FINDING BY ITSELF — the kill count is not a target, and not every mutant has to
die. Sort each survivor:
  hides a bug — a violation of the contract that the consumer would see stays green: report it as above;
  equivalent  — only on one of three grounds: the compiled or formatted text is the same; an argument over
                the inputs the contract allows shows the consumer sees the same result; an exhaustive run over a stated finite
                domain. One line "equivalent: <mutation> — <ground> — <argument or command and result>",
                no BLOCKER, no GAP;
  not decided — no harm proven and no ground: one line under "unchecked:". A green sample of inputs is
                "no difference observed on <domain>", not a ground.
Never propose a change that makes the scenario less real to kill a mutant.

MUTATION — <one of the two lines below>:
  stryker: run `<the command, with the feature tip SHA in place of <base>>` once, on HEAD, at every depth,
    re-probe included, after the criteria rows and before the free probes; it counts against no probe
    budget. It mutates only the changed lines in its scope, in a sandbox, and leaves the worktree clean.
    The result is the line that starts with `mutation:`:
    COMPLETE — sort each "not killed" line as above; read the KEEP or REJECT of each test the diff adds;
    NOTHING IN SCOPE — the diff has no line in the tool's scope; mutate the rest by hand as in manual;
    INCONCLUSIVE or FAILED — not a pass: probe the listed ranges by hand.
  manual: mutate throwaway copies of the product code by hand, within the probe budget. Of an earlier
    tool run of this round, use only what the draft quotes.
  In both modes:
  - mutate product code only, never a test, a harness, a fixture or a configuration; a database
    migration is product code;
  - when the diff changes an operation that writes to a database, each case that the repo testing rule
    requires for such an operation is a criteria row;
  - a HARM is what a consumer sees (a caller, a user, a stored row), never an internal step;
  - ask only for a test of the consumer's scenario, never of an implementation detail: the number or
    order of calls, a list of exports, a snapshot, a full message text;
  - survivors of the same substitution in copies of one expression are one finding;
  - a BLOCKER built on a tool survivor gives as its MUTATION that one change as a command on a clean
    copy (a patch or a sed), never the tool command: the executor replays it by hand;
  - a hand mutant is one substitution from this list, in a line of product code that the diff changes
    or that a new or changed test runs:
      trim → trimStart | trimEnd      trimStart ↔ trimEnd      floor, ceil, round → another of the three
      < ↔ <=      > ↔ >=      === ↔ !==      && ↔ ||      a number literal n → n - 1 | n + 1
      one element dropped from a set or an array literal      a condition → its negation with `!`
      one step of an expression removed: its raw source in place of the value that the step filters or
      computes, as `listReplayPurchases(unbought)` → `unbought`; it only removes, it writes nothing new
      in database code, one clause dropped: a row lock, a `where` condition, an `onConflict` clause, a
      unique key or a foreign key of a migration
    The list is the search order, not a fence. The proof of a hand mutant is its command and the output
    of `git diff --word-diff=porcelain --word-diff-regex='[A-Za-z_0-9]+|[^[:space:]]'` on the product
    file, which holds only the tokens of that substitution;
  - a mutant that only a test of parallel runs can kill, such as a dropped lock, runs that test 5 times:
    red in 5 of 5 is killed; red in some runs is a weak kill, a GAP that asks the test to force the order
    of the runs; green in 5 of 5 is a survivor;
  - one sourced mutant per evaluation, on the guarantee, only in the time left: a minimal edit off the
    list, such as a guard narrowed to one supported case, or a library method swapped for its documented
    sibling. Before you run it, write its BASIS: the promised case, and the
    ticket, spec, accepted decision or documented interface that promises it. A BASIS that is an accepted
    risk is none. An edit chosen by a fixture value, a test name or the wanted kill is not a mutant, and
    `trim()` → `replace(/^\s+\S|\s+$/g, "")` is a new expression written to fit the test. Record a failed
    probe and move on; do not reshape a mutant until the gate stays green;
  - each test the diff adds is KEEP when it kills a mutant that the old tests let live: a Stryker KEEP,
    or a hand mutant that leaves the old tests green and turns this test red. Other new tests may turn
    red too. A repair test is also KEEP when the MUTATION of the finding that it repairs leaves the
    tests of the round before green and turns this test red; the MUTATION of a REPRO finding is the
    revert of the product lines of its repair. For a hand mutant, the report gives its
    proof and both test commands with their results.
    A test is REJECT only with evidence: its expected value is wrong or cannot fail, it repeats a test
    of the same promised case, or it refuses behaviour the contract permits. Failures it shares with old
    tests are no evidence. Without a killed mutant and without such evidence it is KEEP (provisional),
    one line under "unchecked:". A REJECT or provisional repair test leaves its finding open;
  - every range you did not check goes under an "unchecked:" heading of the report, one per line, also
    past the report length limit.

DISPUTES (re-probe depth only) — the executor answered some findings with DISPUTE and evidence, pasted
below verbatim. For each, rerun both sides' commands yourself and rule:
  UPHELD   — the finding becomes a GAP line;
  REJECTED — the finding stands; quote the output that decides it.
A dispute without a command or a fact with its source is REJECTED.
  <disputes, verbatim — or "none">

REPORT:
  file: <report path>          first line: STATUS: BLOCKER | GAPS | PASS        last line: === END ===
  body: the table; each BLOCKER with its proof; each GAP as one line; each dispute with its ruling;
  the probes you restored.
  Write the report as you go: the header and the table rows as soon as you have them, each finding when
  you prove it. Write `=== END ===` only when the report is whole and the tree is clean.
PROGRESS: <progress file path>. Judged SHA: <PR head SHA>.
  1. `HEAD` must equal the judged SHA. If not, report it and probe nothing.
  2. Read the file. If it holds lines, an earlier session of this round stopped: restore each worktree
     edit it records with no restore line.
  3. `git status --porcelain` must be empty. If not, report the change you did not make and probe nothing.
  4. Append one line now (the time and `start`). Then append a line before each probe that edits the
     worktree (what it edits; a throwaway copy needs no line) and after its restore, after each saved
     proof (its path), and after each probe with the probe count and the minutes spent so far.
  5. A file with earlier lines: keep the findings and proofs of the draft, carry its probe count and
     minutes into the limits of DEPTH and TIME LIMIT, and spend only what they leave.
`worker_done --outcome succeeded --report-path <report path>` whatever the verdict — the verdict is the
report, not the outcome. Your message: the verdict and the path, nothing else.
```

## Repair worker — red integration gate, red final gate or a review's findings

```
WHERE YOU WORK: <feature worktree>, branch <feature branch>. This is the integration branch: you are the
only writer in it for the length of this task. git: `add`, `commit`, `push` on <feature branch> only.

WHAT LANDED IN THIS BATCH: <ticket id — goal — merge sha>, …
WHAT IS RED (verbatim): <gate command and its failing output | the blocker and major findings of the review>
Fix the integration, not the tickets' intentions: if a ticket's behaviour must change, say so in the report
as a finding against that ticket. No weakened or deleted tests. Rerun <gate>; attach the output.
REAL INPUT — every finding about behaviour that you repair or report gives, as path:line, who in the
  project produces its input or state: a caller, a publisher, a client request, a configuration value.
  Without a producer it is no finding: do not repair or report it.
  Neither is a "what if" case, even on a real input: a power cut, a short blink of a database or broker,
  a restart, a process crash between two writes, a race in a window of milliseconds whose outcome is one
  log row too many or too few. The one exception is a case the spec decides directly.
[rejected findings:] REJECTED FINDINGS: Before you report or repair a finding, read `<rejected_findings
  path>` and check the finding against it. Do not report or repair a finding of a class it lists.
  A finding dropped this way needs no commit: at most one line "rejected by the bank: <finding>" in the
  report.
REPORT: <report path>, STATUS: DONE | NO-COMMIT, === END ===. Then worker_done with the matching outcome.
```

## Review workers — spec, standards, architecture

A review is one Orca worker per axis, started at once over the same range. The coordinator writes one
brief per axis from the template below; they differ only in the ASSIGNMENT line. Each worker invokes
one skill and reports alone, so no axis masks another. The **final** review: range `origin/<base>..HEAD`,
all three axes, the originating document is the spec. Only full mode has a second pass, after a repair:
it is sized to the repair — its range and its axes, possibly none, are chosen as `SKILL.md` (The final
gate, Review) says. Light mode starts no review after a repair. A **batch** review (light mode): range `<batch feature_tip>..HEAD`,
the originating document is the batch's tickets, and the scope line below is included.

| Axis | ASSIGNMENT line | Report |
| --- | --- | --- |
| spec | Call the Skill tool with "code-review" over <range>. Run only its Spec axis: one Spec sub-agent, no Standards sub-agent. The spec is the originating document above. | `<prefix>-spec.md` |
| standards | Call the Skill tool with "code-review" over <range>. Run only its Standards axis: one Standards sub-agent, no Spec sub-agent. The standards are the rule files and the customs above, plus the skill's smell baseline and the UNCLEAR CODE section of this brief: give that section to the sub-agent word for word. A finding of its three classes is major; every other judgement call of the skill stays minor. | `<prefix>-standards.md` |
| architecture | Call the Skill tool with "architecture-review" in Change mode over <range> with the originating document. Proven findings are blockers; GAP lines are minor, marked GAP; out-of-scope lines are minor. | `<prefix>-architecture.md` |

`<prefix>` is `reports/final-review-r<n>` or `reports/batch-<id>-review-r1`. When the profile or the rules
name another workflow for the spec and standards axes, it replaces `code-review` in their lines and
in their FALLBACK line: the path of that workflow's instructions, or how to run it, as the profile or the
rules give it. The bundled skill is the fallback only for an axis that invokes a zavod skill.

```
REVIEW, DO NOT FIX. Worktree: <feature worktree>. Range: <range>. Originating document: <spec | the
batch's tickets: ref — goal, one per line>.
[batch review:] SCOPE: this range is one batch of a larger feature. Judge it against these tickets only.
  The rest of the spec is built by later batches: a spec item no ticket here names is not a finding.
The standards are these rule files and no others: <the rule files the area map names for the paths of the
range>.
REPOSITORY CUSTOMS (the profile's local customs, verbatim): <custom, one per line>
ACCEPTED RISKS (the spec's risk map, verbatim): <risk: its consequence, one per line — or "none">
  No finding asks for code that closes one. Code the range adds only to close one is a major finding.
[standards axis:] <the UNCLEAR CODE block>
REAL INPUT — every finding about behaviour gives, as path:line, who in the project produces its input or
  state: a caller, a publisher, a client request, a configuration value. Without a producer it is no finding
  of any severity.
  Neither is a "what if" case, even on a real input: a power cut, a short blink of a database or broker,
  a restart, a process crash between two writes, a race in a window of milliseconds whose outcome is one
  log row too many or too few. The one exception is a case the spec decides directly.
[rejected findings:] REJECTED FINDINGS: Before you report a finding, read `<rejected_findings path>` and
  check the finding against it. Report no finding of a class it lists.
  A finding dropped this way is no finding of any severity: at most one line
  "rejected by the bank: <finding>" in the report.
ASSIGNMENT: <the line of this axis from the table>
Do not ask for the fixed point, the spec or the standards: all are given here. If you cannot load the
skill: <FALLBACK — for the zavod skill of this axis: read
`${CLAUDE_SKILL_DIR}/../<code-review | architecture-review>/SKILL.md` and follow it, with CLAUDE_SKILL_DIR
set to that skill's directory in every shell that runs one of its scripts; for a workflow the profile or
the rules name: read or run it as they give it>. Review only your axis.
No finding asks for a lint rule, a type check or a rule-file change; a rule worth proposing is one
`Rule candidate` line at the end, for the owner.
NO TEST REACHES THIS CODE (accepted during the run) — review each: run it where you can, read it otherwise:
  <ticket id: what — its reason (no test | not mutated: …), with its source — or "none">
Each finding: severity (blocker | major | minor), file:line, what is wrong, what the rule or spec says, how
to verify. Only findings you verified by running or reading the exact code; no speculation. Skip what a
configured gate (format, lint, typecheck, dependency check) decides. A file placement or a sentence length
is minor unless a promised result depends on it; names and simple code are the standards axis's to judge.
[light mode:] No evaluator saw these tickets. Diff-scan hits collected on the way, verbatim — check each:
  <ticket id: hit, or "none">
REPORT: <report path>, the complete result of the skill, first line STATUS: BLOCKERS | CLEAN,
=== END ===. STATUS is BLOCKERS only when a blocker or major finding remains; minor findings alone are
CLEAN. worker_done --outcome succeeded --report-path <report path>.
```

The review is BLOCKERS when any of its reports is BLOCKERS. Minor findings go into the final report,
never into a repair.

## Summary worker — the top of the feature PR

One per published head of the feature PR: the first in the final gate, when the range is final, and one for
each head a CI repair pushes (`SKILL.md`, PR artifacts). It reads the diff the coordinator never reads, so
the picture comes from the code and not from the wording of the tickets. What the two blocks hold, the form
of an item, and the views with an example of each, are in [`pr-body.md`](pr-body.md): the worker reads that
file from the absolute path in its brief, the coordinator reads it at Delivery. The executors' merge-danger
lines go in verbatim from their reports
(`grep -h -A4 "DOOR:" reports/*-exec-*.md`).

```
DESCRIBE, DO NOT FIX. Worktree: <feature worktree>, read-only. Range: origin/<base>..<head sha>. Spec: <ref>.
Read the code of <head sha> by its sha (`git diff`, `git show <head sha>:<path>`): a repair may change
the worktree while you work.
Tickets merged: <id — goal, one line each>.
Words: the domain terms of <the glossary the repository's rules name, or "the spec">.

FIRST read <absolute path of references/pr-body.md>: it names your reader, gives the form of an item,
defines the two blocks you write and shows each view.

Write the two blocks, ready to paste into the PR body:

  ## Summary
  <the view or views, each next to the short text it supports>

  ## Merge danger
  **Door:** <one-way or two-way>: <for one-way, the items below that stay after a revert of the merge commit>
  **Blast Radius:** <one word>: <one sentence: who is affected>
  <one numbered list of the dangers, the most serious first. A danger is one item and is told once, with
   all its sides: the claim in bold, then file:line; "After a revert:" what stays and the undo; "Before
   the first release:" the action of the owner. A side with nothing to say is absent. An item that needs
   another one names its number.>

Three rules of this run on top of that file:
  - a range a reader takes in at a glance (one file, one rule) gets one sentence and no view;
  - judge the door from the diff: revert the merge commit in your head and name what is left behind;
  - the executors' claims are below, verbatim. They are the authors: check each against the diff, and
    name the ones you corrected.
      <ticket id: DOOR …; BLAST RADIUS … — or "none reported">

[artifacts:] RUN OVERVIEW — the page the owner opens first on the PR: a picture with little text. Write
  <artifacts dir>/run-overview.json in the pm-run-overview format of <kit>/docs/artifacts.md (read it
  first). Its words are in <the language the owner writes in>; a criterion text stays verbatim, and its
  `short` is a few words in that language. Where each part comes from:
  - diagram: the components the range adds or changes and the ones they call, one node each;
  - dangers: the Merge danger items that cost something the day the PR merges (lost data, a broken page
    or client, a database that fails to migrate), at most three, the most serious first, each its bold
    claim as one short sentence; the PR body holds the rest;
  - checks: one row per run of the last full gate attempt, from <the reports/final-gate-r<n>.txt paths>;
  - db: when the range migrates a database — the tables before and after, and what the migrations drop
    without a copy; no migration — no db;
  - criteria: one group per ticket, every criterion of `tickets[].criteria` of <state.json path>, its
    status judged from the range, not from the box: proved when a test of the range proves it (name the
    test); failed when the range does not meet it (why); no-test when no test proves it or the test proves
    another thing (why). A `superseded` criterion is no-test, and its why is the ticket it moved to or,
    with none, the `why` of its entry in `deviations` of <state.json path>;
  - examples: real answers of the range's e2e tests (<the e2e command of the full gate>), run on the head
    sha only, never in the shared worktree: `git worktree add --detach "$(mktemp -d)/e2e" <head sha>`, install there as the rules say,
    add a log line of the response to the spec file that reaches each case, rerun that file there, copy
    the request and the response, then `git worktree remove --force` it. No e2e reaches the new
    behaviour — no examples;
  - run: each ticket with its rounds from <state.json path>, the review rounds from <final review report
    paths>;
  - pr: 1 and commit: <head sha> — the coordinator sets both in its own copy when it publishes.
  Done when `<kit>/bin/pm-run-overview <that json> --out <artifacts dir>/check.html` exits 0 and a
  Playwright full-page shot of that file at 1440 and at 390 shows every block inside the page with no
  arrow across a box; a crowded diagram or db gets its `layout`, and you shoot again.
[artifacts:] WEB UI: after the two blocks, one line `WEB UI: yes — <paths>` when the range changes files a
  web app renders, else `WEB UI: no`.

REPORT: <report path>, first line STATUS: DONE, then the two blocks, last line === END ===.
worker_done --outcome succeeded --report-path <report path>.
```

## Visual-diff worker — the before/after slider of the feature PR

One per published head of the feature PR, after the summary of that head, only when its `WEB UI:` line is
`yes` and the project's `pm.json` has `visual_diff.serve` (`SKILL.md`, PR artifacts). Its files and its
report go to `<artifacts dir>` of that head; the report is `<artifacts dir>/visual-diff.md`.

```
SHOOT, DO NOT FIX. Head: <head sha>. Range: origin/<base>..<head sha>. Leave every existing worktree as it
is: a repair may change the feature worktree while you shoot.
Serve: `<visual_diff.serve>` — builds the web app and starts it with stubbed API.
Changed web paths: <the WEB UI line of the summary report>.

FIRST read <kit>/docs/artifacts.md, the pm-visual-diff part: it is the format you write.

1. Two sides. Base: `git worktree add --detach "$(mktemp -d)/base" origin/<base>`, install there as the
   repository's rules say, run Serve in it. Head: the same in `git worktree add --detach
   "$(mktemp -d)/head" <head sha>`. One side at a time when both take one port.
2. Pages: every route that renders a changed web path. Shoot each, full height, with Playwright at 1440
   and 390 on both sides, into <artifacts dir>/img/; keep the console errors and failed requests of
   each side. Clip every shot to the window width, so a wide table cannot widen it:
   `page.screenshot({ path, fullPage: true, clip: { x: 0, y: 0, width: <1440 or 390>, height: await page.evaluate(() => document.documentElement.scrollHeight) } })`.
3. Write <artifacts dir>/visual-diff.json: pins on what changed on each head shot, one step per page
   walked, the console and network counts, the touched files; pr: 1 and head.sha: <head sha> — the
   coordinator sets both in its own copy when it publishes.
4. Stop both servers; `git worktree remove --force` both worktrees.
Done when `<kit>/bin/pm-visual-diff <that json> --data <data> --out <artifacts dir>/check-vd.html`
exits 0 with its `записано:` line.

REPORT: <report path>, first line STATUS: DONE | SKIPPED: <why the pages could not be shot, one line>,
then the pages with their routes and the bin's line, last line === END ===. A Serve that fails on either
side is SKIPPED with its error line.
worker_done --outcome succeeded --report-path <report path>.
```
