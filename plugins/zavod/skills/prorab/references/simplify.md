# The simplify pass

Tickets land one at a time, so the feature keeps a guard, a type or a second read that only an earlier ticket
needed, and no ticket's diff shows it.

## Does it run

```sh
git diff --shortstat <merge base>..<feature tip> -- <pathspecs>
```

Both ends are SHAs (`git merge-base origin/<base> HEAD` and `HEAD`), because `HEAD` moves during the pass.
Pathspecs and limit come from `repo.simplify`. When it is `null`, take the directories of the area map that hold
backend production code, exclude tests, migrations and generated files (`':(exclude,glob)**/__tests__/**'`), use
the limit 1000, and record that value. Give each path its own pathspec, and one with a wildcard the files under it,
`'packages/*/src/**'`: for `'packages/*/src'` and for `{a,b}` git counts 0 and reports no error.

More insertions than the limit: go on below. Otherwise, or with `off` or no backend path: record
`final.simplify` = `off: <the count and the limit, or the reason>` and take the next step of the final gate.

## The ticket

The pass is a ticket like any other, alone in its batch, with the scanner as its executor. All that differs:

1. **Ticket.** Write `tickets/<nn>-simplify.md` from GOAL to CRITERIA of the block below, add it to `state.json`
   with `touches` = the directories of the range, and record `final.simplify` = `<nn>: running`.
2. **Brief.** The executor template with the block below in place of its part from GOAL to BOUNDARIES; its
   `[expensive full gate:]` lines stay under CRITERIA.
3. **Start.** `--model opus --effort high`, not the `medium` of the other executors: no command can say that the
   search is finished, so the effort decides how far it goes. A scan that stopped before its first `STATUS: DONE`
   keeps its worktree, pushed or not, and a fresh worker goes on in it. Keep round 1 until the first `DONE`. Give
   each restart's brief and report the next free suffix after `-r1` (`-s2`, `-s3`, …). Use the completed brief and
   report for round 1, and run the complete evaluation if anything lands. Start the worker with `--spec-file`,
   because a retry sends the old brief, and put these lines above GOAL in place of the handoff block: "An earlier
   scan stopped. Its commits on <child branch> stand; reuse an open PR. Start your report <as a copy of <path of the
   newest report of round 1> | from the commits, because no scan left one>, drop a row without a commit, prove or
   revert a commit without a row, and go on from the next free row number until the whole range is read."
4. **Evaluator.** `mandatory` depth. `Objective evidence` names the scan report, CRITERIA are those of the block,
   and DEPTH of every round, a re-probe too, starts with: "Before the clock starts, read and run both scripts of each
   simplification on the branch. Then see that each one can reject, because a script that cannot proves nothing. On a
   copy, run `N-same.sh` with each break of `N-break.sh` in turn, made in the new code that the script unpacks, and
   `N-break.sh` without its breaks. A script rejects when it exits nonzero because it found the difference, or a test
   that stayed green. A crash, a failed setup or a pipe that `head` closed (exit 141) hides the answer: remove the
   cause on the copy and run again. Report four results per row number, in a table of their own: both scripts as they
   are, and both rejections with each break named. A script that is missing, does not run, cannot reject or proves
   less than its row says is a BLOCKER with that run as REPRO."
5. **Rework.** Both blocks get the line "Start the new report as a copy of <last scan report path>: the proposals for
   the owner are nowhere else." The handoff block loses its last sentence, and in FIX of both this replaces the
   fixup: "the simplification at fault leaves by `git revert` with a conventional title, the later ones that build on
   it first; its corrected form, a missing test included, is a new simplification under a new number; a wrong proof of
   a right simplification is repaired under the same number, with no commit and still `STATUS: DONE`: before editing
   each proof file, save a copy with `.r<r>` appended to its own filename; a wrong title is reworded; anything else
   is a commit without a row,".
6. **End.** When the batch is closed, record `final.simplify` = `<nn>: done, <n> landed, <m> for the owner`,
   counted in the last report.
   - `STATUS: DONE`, and `git diff --quiet <feature tip> HEAD` in the child exits 0: nothing lands. The ticket is
     `passed` and its batch closed without steps 4 to 8 and the integration gate. Release the scanner,
     and close its PR when it has one.
   - `blocked`: record `<nn>: dropped, <why>` and go on, because the feature is complete without this ticket.

```
GOAL: the production code that `git diff <merge base>..<feature tip> -- <pathspecs>` adds does the same, and its
  reader holds less to follow it: fewer steps, reads, types or branches. That is the measure, not the line count.
  A real one, whether a job is alive:
    before  const job = await queue.getJob(id); if (job === undefined) return false;
            return ALIVE_STATES.has(await job.getState());
    after   return ALIVE_STATES.has(await queue.getJobState(id));
  The library answers `unknown` for a missing job, so one read and one branch go away.
GUARANTEE: after each commit the same input gives the same results, rows, effects outside, errors and logs, in the
  same order. A read alone is no effect: it may go when nothing changes without it, also when it fails.
  THREAT: drift
METHOD: read every file of that range, and the callers of what you change. Such a feature often keeps
  - a value that is read, searched or checked again although the caller has it;
  - a query or a call whose result decides nothing;
  - a guard or a throw for a state that nothing produces: give each producer of the input as path:line;
  - a function, a type, a parameter or a union member that only passes a value on;
  - two functions or two branches that do the same.
  Take them one at a time, each on top of the proven ones: one simplification, one `refactor` commit, so that one
  can leave without the others. Write its row into the report file and push the commit before you start the next
  one: a stopped scan goes on from that file and the commits. Put a proposal for the owner under NEEDS THE OWNER
  there as soon as you see it, because no commit holds it.
GIT, beside what RULES allow: `git revert` takes a simplification back. A rebase may reword a wrong title: put the
  new SHAs into rows and scripts, and push with `--force-with-lease`.
SEAMS (the evaluator gets this block word for word and probes both edges of each seam):
  - order: passes a moved read that gives the same value; refuses one that gives another value on the other side
    of an effect (a start time taken after the status write instead of before it);
  - two sessions: passes a removed or moved lock, transaction or check of the state when SAME ran two sessions at
    that place in both orders; refuses it without that run, because a lock keeps writers in order although nobody
    reads its result;
  - tests: passes a test rewritten for the new form that goes red on the break it caught before; refuses a
    removed test whose break turns nothing red now.

PROOF — push a simplification only with all four, because every criterion of the spec can stay green when a
  behaviour is lost:
  1. SAME: one probe runs the code before and after the commit on the same input, over each state that reaches the
     changed lines, and gets equal results (for the job above: 12 kinds of jobs on a real Redis).
  2. BREAK: with the new code broken on purpose at the changed place (the write dropped, the condition
     inverted), a green test of the repository fails on its assertion. When none does, add that test to the
     commit. For a removed test, take the break that it caught.
  3. GATE: <gate scoped> is green.
  4. ROW: the report file holds its row with the SHA of the commit.
  N is the row's number. SAME is `<run dir>/reports/<nn>-proofs/N-same.sh` and BREAK is `N-break.sh` beside
  it: each works on copies outside the worktree (`git archive` of the row's commit and its parent) and exits 0
  only when its proof holds.
WHAT LANDS: a simplification with this proof that keeps every behaviour and every name under SETTLED of this brief.
  One that changes either, that no run can prove, or that needs a new dependency, table, lint rule or disable
  directive goes under NEEDS THE OWNER without a commit, when its gain is worth a decision. A real one: a check
  that saves two requests, but without it a run ends differently when the node fails.

CRITERIA:
  - each simplification that is still on the branch has one row in the report, and both scripts of it exit 0
    → `bash <run dir>/reports/<nn>-proofs/N-same.sh`, `bash <run dir>/reports/<nn>-proofs/N-break.sh`
  - <gate scoped> is green on the last commit
BOUNDARIES: code outside the range, except the callers and the tests of what you change.

THE REPORT also holds these lists, whole in every round and as they stand then:
  - a table: N | path:line on <feature tip> | what a reader no longer holds, in one sentence | commit;
    then for each row the code before and after, why the old code was there, and both outputs;
  - REMOVED TESTS, or `none`: the code of each, the break that it caught, the test that goes red on it now;
  - NEEDS THE OWNER, or `none`: the most useful first, each with the code before and after, what gets simpler,
    and what changes or which proof is missing.
  Nothing landed: STATUS: DONE with these lists, no push and no PR.
```
