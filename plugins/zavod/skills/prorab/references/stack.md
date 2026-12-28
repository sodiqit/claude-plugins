# Stack mode (`--stack`)

A ticket that passes is **not merged**. Its PR stays open as a **layer** of one GitHub stack, and the next ticket
starts from it. The owner opens a layer and sees the diff of that ticket alone, and nothing reaches the feature
branch before the owner's word.

```text
base branch
 └─ feature branch = the trunk: holds no code until the stack merges
     └─ layer 1   PR base: the trunk
         └─ layer 2   PR base: layer 1
             └─ layer 3   PR base: layer 2 …
```

This file replaces the steps of `SKILL.md` it names. Everything else there stays in force: tickets, briefs,
evaluators, rework rounds, deviations, state.

- **layer** — the branch and the PR of one passed ticket.
- **top** — the highest layer; the trunk while there is none.
- **owning layer** — the layer a repair goes into.
- **cascade** — the rebase of every layer above a changed one.

Until the stack merges, read these words of `SKILL.md` and the briefs so:

| They say | In a stack run it means |
| --- | --- |
| a merged ticket ("`depends_on` are all merged", "`<k>/<N>` merged"); "merges only on green" | `passed` and on the stack; it becomes a layer only on green |
| the feature branch, as the base of a chunk PR, of a diff or of `--base-branch` | the branch of the top. The name of a child still starts with the name of the feature branch |
| the feature worktree, for a gate, a review, a summary, and the `HEAD` of `green_at` | the worktree of the top; its `HEAD` is the whole feature |
| the feature worktree, for a repair | the worktree of the owning layer (A repair in a layer, below) |
| the feature worktree is clean, at the start of a session | the worktree of every layer is clean, and no rebase is in progress |

The trunk is the feature branch and not the base branch, because GitHub runs the CI of a layer by the trunk of its
stack: a stack on `main` starts the CI of `main` at each push of each layer.

## Before the first ticket

1. Stage 1 checks the tool before it creates anything: `gh stack --version` answers, and `gh api
   repos/<owner>/<repo>/stacks` returns a list. The extension is missing: report `gh extension install
   github/gh-stack` and stop. The list fails: stacked PRs are off for the repository; report it and stop.
2. Record `stack` in `state.json` (State, below) and `parallel` 1, whatever the flag or the profile says: a layer
   needs the finished layer below it. Every batch holds one ticket. The order is that of "Blocked by", and the
   lower ticket number goes first where it leaves a choice.

A one-ticket spec has nothing to stack: say so, record `stack: null`, and run it as `SKILL.md` says.

## One ticket

**Start** (step 2 of the chunk loop). `--base-branch <branch of the top>`, and `feature_tip` is the SHA of the top.

**Judge** (steps 4 to 7). Unchanged. The base of the gate is `feature_tip`. In light mode the batch review runs on
each layer, over `<feature_tip>..HEAD` in the child worktree, and its repair lands there.

**Accept** (step 8 up to "Tick the criteria"; the CI of the PR is green when it has one, and `gh pr merge` never runs on a
layer):

1. Fold the fix commits in the child worktree: `GIT_SEQUENCE_EDITOR=: git rebase -i --autosquash <feature_tip> &&
   git push --force-with-lease`. The commit rules of step 8 hold. `git diff --quiet <judged head> HEAD` exits 0: the
   tree is the judged one, so the verdict and the gate hold.
2. `gh pr ready <n>`. Add the labels the ticket names (`gh pr edit <n> --add-label "<label>"`), and create one that
   `gh label list` does not show.
3. Put the layer on the stack. The branches stay in their worktrees: the commands work across them.
   - Layer 1, in the feature worktree: `gh stack init --base <feature branch> <branch 1>`. GitHub makes a stack
     of two PRs, so nothing is sent yet.
   - Each later layer, in the worktree of the layer below: `gh stack add <branch n> && gh stack submit --auto`. It
     finds the open PRs, links them, and creates none.
4. Prove it: `gh api repos/<owner>/<repo>/pulls/<n> --jq '{base: .base.ref, draft, stack}'` gives the branch of the
   layer below, `false` and, from layer 2 on, the stack with its number; `gh pr diff <n> --name-only` lists only this
   ticket's files. `stack` is `null`: `gh stack link --base <feature branch> <PR 1> … <PR n>`, from the bottom to the
   top; it only adds, and it corrects a wrong base.
5. Record the ticket as `passed` with its `head`, add it to `stack.layers`, and write `stack.number` once it exists.
   `merge_sha` stays empty. Release the executor. The card says `layer <k> · PR #<n>`, the parent card `<k>/<N> on
   the stack`.

Then tick the criteria as step 8 says and close the batch. There is no integration gate: the layer holds
everything below it, so its own gate was that.

**Blocked.** A blocked ticket is not a layer. The next ticket that does not depend on it starts from the same top.

## A repair in a layer

For every defect in code that a layer already holds: a red gate, a finding of a later ticket or of the final
review, a comment of the owner on a layer's PR. It replaces "Every repair worker" of the chunk loop, and it runs only
while no other worker is live. One repair goes through all its steps before the next one starts: until step 5 the `head`
of each ticket in `state.json` is the head before the repair, and step 4 compares with it.

1. **Find the owning layer.** A comment on a PR: that layer, whatever a later layer did to the line. Any other defect:
   `git blame -s -L <line>,<line> <branch of the top> -- <file>` gives the commit; of the trunk and the layers, from the
   bottom up, the first branch that contains it (`git merge-base --is-ancestor <commit> <branch>`) owns the line. The
   trunk, so a line older than the stack, and a missing line both belong to the layer whose guarantee the defect
   breaks.
2. **Repair there.** The repair brief, `--worktree id:<worktree of the owning layer>`, named `<ticket id>-repair-r<n>`,
   its `dispatch_id` in the ticket's `notes`. In the template: WHERE YOU WORK is that worktree and its branch, "layer <k>
   of an open stack"; WHAT LANDED is the goal of the layer and its `head`; WHAT IS RED is the finding or the owner's
   words, verbatim. Add the line `COMMIT: git commit --fixup=<the commit it fixes>, then git push`. An owner's comment
   changes the ticket itself: put `THE OWNER CHANGES THIS TICKET: do what the comment says` in place of the line "Fix
   the integration, not the tickets' intentions", and set a criterion that says the opposite to `superseded`. Then the
   gate, and in full mode the evaluator's re-probe, the next round of the ticket, with that finding as the one to close.
3. **Fold and cascade.** Write `pending: fold and cascade <branch>, judged <sha>` into the `notes` of the ticket. Fold as
   in Accept, onto the `head` of the layer below, and **do not push**: the layers above still stand on the old commits.
   Then in the feature worktree `gh stack rebase --upstack --no-trunk <branch>`. It rebases each branch in its own
   worktree. A dirty worktree stops it before it starts: clean that one and run it again.
   - Exit 3 is a conflict: the output names the worktree and the files. A fresh `opus` worker at `medium`,
     `<ticket id of that layer>-cascade-r<n>`, gets the block below in that worktree. After its report the files are
     staged and `git diff --cached --check` shows no conflict marker: `gh stack rebase --continue`. The next layer can
     stop with 3 again. A `NO-COMMIT` or a marker gets one more worker with the reason; after a second one, `gh stack
     rebase --abort` puts every branch back, and the repair is `blocked`.
4. **Push and compare.** The gate is green in the worktree of the top (the full gate once the stack is delivered): `gh
   stack push` pushes every layer or none. The push comes before the re-probe, because an evaluator judges the head of a
   PR. Then for each layer above, `git range-diff --no-patch <old head of the layer below>..<old head> <new head of the
   layer below>..<new head>`. Every line has `=`: the diff is the same and the verdict holds. Any other sign: that layer
   gets its gate and a new round of its evaluator at depth `bounded`, over the diff of its PR, with one row more: both
   intentions of the conflict hold. A finding is a repair in that layer.
5. **Close.** Write the new `head` of every layer and the outcome of the `pending` line.
6. **Look for the same defect above.** A layer above can hold its own copy of the corrected text or rule, and the cascade
   keeps it. Search the top for the old form. A hit is one more repair, from step 1, in the layer that owns that line.

A ticket whose own work has begun is not on the stack, so the cascade does not move it. Move it after step 5: `git -C
<child wt> rebase --onto <new top SHA> <feature_tip>`, then the new `feature_tip` and `git push --force-with-lease`.

```text
A CASCADE STOPPED ON A CONFLICT. Worktree: <path>, branch <branch>, a rebase is in progress.
The layer below changed (<its goal, one line; what the repair changed>). This branch is for: <its goal, one line>.
CONFLICTING PATHS: <paths the command named>
Edit these files so that both intentions hold, and `git add` them. A generated file is generated again from the merged
sources: <command>. A side that is deleted to end the conflict is a defect. Run no other git command that writes: the
coordinator continues the rebase.
REPORT: <report path>, STATUS: DONE | NO-COMMIT, one line per file on what you kept from each side, === END ===.
```

## The final gate

The steps and their order are those of `SKILL.md`, in the worktree of the top. A ticket they add (the simplify pass,
completeness) is one more layer. A repair goes to its owning layer. Each review brief asks for `file:line` in every
finding, because the owning layer is found by it.

## Delivery — the stack first, the feature PR on the owner's word

A green final gate delivers **the open stack**. Post the report of `SKILL.md`, Delivery, with one line per layer in
place of the merge SHAs: its place, its PR, its labels, who judged it. The link to the whole stack is
`https://github.com/<owner>/<repo>/stack/<stack number>`. Record `phase: stack`, `status: delivered` and
`finished_at`. No feature PR exists yet, and the children stay. Then the owner writes in the chat, or a `--resume`
session asks what is next, and one of these follows. While it lasts `status` is `running`; after the first two it is
`delivered` again, and `final.summary` is `pending`:

- **a comment on a layer** — A repair in a layer. The answer to the owner: each changed layer with its PR, what changed
  in it and who judged it.
- **a new ticket** — one more layer, then the final gate again over what it touches.
- **"merge the stack"** — every layer is open and not a draft, the full gate was green on the `head` of the top, the CI of
  each PR is green when it has one, and `gh stack view --json` has no `needsRebase: true`. In the feature worktree:
  1. `final.summary` is `pending`: run the summary worker again, because the feature PR quotes it.
  2. Write `pending: merge the stack`. `gh stack merge <stack number> --yes --rebase` merges every layer into the trunk or
     none.
  3. `git pull --ff-only`. `git diff --quiet <head of the top> HEAD` exits 0: the gate was green on this tree. Another
     result: run the full gate.
  4. Record each `merge_sha` (`gh pr view <n> --json mergeCommit`) and `phase: delivery`. Then create the feature PR into
     the base branch by [`pr-body.md`](pr-body.md), and go on as `SKILL.md`, Delivery, says after it: the CI, the
     artifacts, Cleanup. `finished_at` becomes the time of this PR.

From the merge on, the table at the top of this file no longer applies: the feature branch holds the feature. A merged
stack takes no new layer, so a ticket that comes later is a normal one.

## State

- `stack` — `null` without the flag, else `{ "number": <n | null>, "layers": ["01", "02"] }`, from the bottom to the
  top. The number exists from layer 2 on.
- a ticket's `head` — the head SHA of its layer. A cascade changes it for every layer above.
- `phase: stack` — the final gate is finished, whatever `final` lacks, and the stack waits for the owner. With no
  `pending` line, a session that resumes here builds nothing.

A session that finds a `pending` line of this file:

- **fold and cascade** — a rebase in progress (`gh stack` exits 7): `gh stack rebase --abort`. Then do step 3 again: the
  fold has nothing to do when no `fixup!` commit is left, and the cascade leaves a layer that is already in place as it
  is.
- **merge the stack** — `gh pr view <n> --json state` of the top says `MERGED`: go on from step 3 of the merge.
  `OPEN`: nothing was merged, start the merge again.

After a lost run directory, `gh api repos/<owner>/<repo>/stacks` gives the stack with its number and its PRs in order,
in place of step 3 of the rebuild.

Exit codes of `gh stack`: 2 not in a stack, 3 conflict, 5 wrong arguments (an `add` outside the worktree of the top),
6 the branch is in several stacks, 7 a rebase is in progress, 8 another command holds the lock, 9 stacked PRs are off.
