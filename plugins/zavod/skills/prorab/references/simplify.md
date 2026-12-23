# The simplify pass

The first step of the final gate reads this file. Tickets land one at a time, so the feature keeps a guard, a
type or a second read that only an earlier ticket needed, and no ticket's diff shows it. The pass is one agent
that reads the whole range and proves each simplification by a run. The run is the judge, so one model is enough.

## Does it run

```sh
git diff --numstat origin/<base>...HEAD -- <pathspecs> | awk '{n += $1} END {print n + 0}'
```

Pathspecs and limit come from `repo.simplify`. When it is `null`, take the backend production paths of the area
map, exclude tests, migrations and generated files (`':(exclude,glob)**/__tests__/**'`), use the limit 1000, and
record that value. A smaller range the final review can hold in one reading, and the pass costs a scan of
about an hour and an evaluator.

Over the limit: go on below. Otherwise, or with `off` or no backend path: record `final.simplify` =
`off: <the count and the limit, or the reason>` and take the next step of the final gate.

## The ticket

The pass is one ticket of the chunk loop, alone in its batch, and the scanner is its executor. Batch, rework,
evaluator, merge, integration gate and `--resume` work as for any ticket, except:

1. **Ticket.** Write `tickets/<nn>-simplify.md` from GOAL to CRITERIA of the block below, add it to `state.json`
   with `touches` = the directories of the range, and record `final.simplify` = `<nn>: running`.
2. **Brief.** The executor template of `briefs.md` with the block below in place of its part from GOAL to
   BOUNDARIES; its `[expensive full gate:]` lines stay under CRITERIA. No `[stryker:]` block: every commit brings
   a break of its own.
3. **Start.** `--model opus --effort xhigh`: no command can say that the search is finished, so the effort
   decides how far it goes.
4. **Evaluator.** At `mandatory` depth, whatever the area map says: a behaviour that went away turns no criterion
   of the spec red.
5. **End.** Record `final.simplify` = `<nn>: done, <n> landed, <m> for the owner`.
   - `STATUS: DONE` with no commit: the ticket is `passed` with nothing to merge. Remove its child worktree now,
     because the next session would read it as debris and start the ticket again.
   - `blocked`: record `<nn>: dropped, <why>` and take the next step; the feature is complete without this ticket.

```
GOAL: the production code that `git diff origin/<base>...HEAD -- <pathspecs>` adds does the same, and its reader
  holds less to follow it: fewer steps, reads, types or branches. That is the measure, and the line count is not.
  A real one, whether a job is alive:
    before  const job = await queue.getJob(id); if (job === undefined) return false;
            return ALIVE_STATES.has(await job.getState());
    after   return ALIVE_STATES.has(await queue.getJobState(id));
  The library answers `unknown` for a missing job, so one read and one branch go away.
GUARANTEE: after each commit the same input gives the same rows, outside calls, errors and logs, in the same
  order.   THREAT: drift
METHOD: read every file of that range, and the callers of what you change. You judge what is simpler here. A
  feature that was built ticket by ticket often keeps
  - a value that is read, searched or checked again although the caller has it;
  - a lock, a query or a call whose result decides nothing;
  - a guard or a throw for a state that nothing produces: give each producer of the input as path:line;
  - a function, a type, a parameter or a union member that only passes a value on;
  - two functions or two branches that do the same;
  - an intermediate type that a plain value or an early return replaces.
  Take them one at a time, each on top of the proven ones: one simplification, one `refactor(<scope>): …`
  commit, so that one that fails later leaves without the others. Open the draft PR with the first commit and
  push each next one, so that a stopped scan keeps its work.
SEAMS (the evaluator gets this block word for word and probes both edges of each seam):
  - order: passes a change that no consumer sees; refuses a clock, a row or an answer that is now read on the
    other side of an effect (a start time taken after the status write instead of before it);
  - tests: passes a test rewritten for the new form that goes red on the break it caught before; refuses a
    removed test whose break turns nothing red now.

PROOF — a commit lands only with all three, because no criterion of the spec goes red when a behaviour is lost:
  1. SAME: one probe runs the old and the new code on the same input, over each state that reaches the changed
     lines, and prints equal results (for the job above: 12 kinds of jobs on a real Redis).
  2. BREAK: with the new code broken on purpose at the changed place (the write dropped, the condition
     inverted), a test of the repository goes red. When none does, add that test to the commit and see it red.
  3. GATE: <gate scoped> is green.
  Keep the probes and the breaks as files in <run dir>/reports/<nn>-proofs/<number>/: the evaluator runs them
  again.
A REMOVED TEST is a finding of its own: name the test, the break that it caught, and the test that goes red on
  that break now. Without such a test the removed one stays, because its protection would be lost unseen.
WHAT LANDS: a simplification with this proof that keeps every behaviour and every settled name (UNCLEAR CODE,
  below). Each other one is an entry under NEEDS THE OWNER without a commit, because the owner decides what the
  product does. A real one: a check that saves two requests, but without it a run ends differently when the node fails.

CRITERIA:
  - each probe prints equal results on the parent of its commit and on the commit → <its command>
  - each break turns its test red → <its command>
  - each removed test has a test that goes red on its break → <its command>
  - <gate scoped> is green on the last commit
BOUNDARIES: code outside the range, except a caller that a change forces. A simplification that needs a new
  dependency, table, lint rule or disable directive goes to NEEDS THE OWNER, who carries it afterwards.

REPORT, besides the lines below. Write each row when it is proven:
  - a table: number | path:line on the SHA the scan started from | what a reader no longer holds, in one
    sentence | lines before → after | commit;
  - for each row: the code before and after, why the old code was there, SAME and BREAK with command and output;
  - REMOVED TESTS, or `none`;
  - NEEDS THE OWNER, or `none`: the most useful first, each with what gets simpler, the code before and after, and
    what changes or which proof is missing;
  - DROPPED, or `none`: what a run refuted, one line each.
  Nothing landed: STATUS: DONE with these lists, and no PR.
REWORK: a simplification that does not hold leaves by `git revert`, titled `revert(<scope>): …`. A fixup that
  empties its commit stops the coordinator's autosquash.
```
