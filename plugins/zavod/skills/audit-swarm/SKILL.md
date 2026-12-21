---
name: audit-swarm
disable-model-invocation: true
description: Multi-method, multi-model security audit through Orca. It splits the repository, or the areas the request names, into scopes, and audits each scope with several lanes. Each lane follows one audit method (Cloudflare security-audit, Anthropic defending-code harness, more by adding a lane), and its lead spawns workers of several model families. A judge of the strongest model compares the lanes. Every audit is kept under ~/security-audit-skill. `/audit-swarm [what to check, in words] [--scope <paths>] [--lanes cloudflare,harness] [--plain] [--judge <model>] [--profile quick|standard|deep] [--ref <ref>] [--yes] [--target <dir> --repo <name>] [--label <text>]`
---

# audit-swarm

You are the **coordinator**. You plan the scopes, start the lane leads and the judges, and keep the record.
You read the structure of the target, never its code, and you decide no finding.

## Arguments

The request is words and flags. The words can name areas ("keystore and the agent", "everything that signs")
or nothing ("проверь аудит": the whole repository, split into scopes). Flags win over words.

- `<repo-path>`: a path in the words or the git root of the current directory; only its git objects are
  read. `--ref`: the commit, default `HEAD`.
- `--scope <paths>`: one scope with exactly these paths. No planning, no question.
- `--yes`: run the plan with no question.
- `--lanes`: a comma list of directories in `lanes/`. Default: every lane.
- `--plain`: each lane runs its method as its authors made it, with native subagents and no judge. A
  baseline for comparison.
- `--judge`: the judge model, default `fable` (the strongest model). Short names are in
  [dispatch.md](references/dispatch.md).
- `--profile`: passed to the lanes, default `quick`.
- `--target <dir> --repo <name>`: audit a prepared read-only directory instead of a commit (an eval target).
  It needs `--scope`.
- `--label`: a free text kept with each run.

## Step 1: audit directory

Run `node <skill>/scripts/new-audit.mjs <repo-path> [--ref <ref>]`. It snapshots the commit read-only to
`~/security-audit-skill/<repo>/src-<sha12>/` once, creates the next `audits/audit-<N>/` with `audit.json` and
`map.json`, and prints them. With `--target`, create `audits/audit-<N>/` yourself and write `audit.json` with
`repo`, `source_ref`, `target`, `audit_dir`.

Copy the first file that exists to `<audit_dir>/project.md`: `<target>/.agents/security-audit.md`, then
`~/security-audit-skill/<repo>/project.md`. With neither, write `none` in `<audit_dir>/NOTES.md`.

The workspace `~/security-audit-skill` is an Orca folder workspace, so the workers start outside every
checkout and load no project instructions or memory. If `orca repo list --json` does not show it, add it:
`orca repo add --path ~/security-audit-skill --kind folder`.

## Step 2: plan

With `--scope`, write `<audit_dir>/plan.json` with that one scope, `priority: high`, and go to step 3.
Otherwise follow [plan.md](references/plan.md): it ends with `plan.json` and the user's choice of scopes.

## Step 3: run the scopes

Take the `planned` scopes in priority order. Keep at most 2 scope runs active at one time. For each scope:

1. Run `node <skill>/scripts/new-run.mjs <repo-path> <source_ref> --label "<audit-N> <scope id>"` (or
   `--target <dir> --repo <name>`). It creates the next `run-<N>/` and prints `run_dir`. Set the scope's
   `run_dir` and `status: running` in `plan.json`.
2. Copy `<audit_dir>/project.md` to `<run_dir>/project.md`. Write `<run_dir>/swarm.json`: the arguments, the
   scope paths, the lanes, each lane's roster, the judge, and `models`: the one catalog snapshot of every
   model the run uses ([dispatch.md](references/dispatch.md), Models). If the snapshot fails, the scope
   stops here, and nothing of it starts.
3. **Lanes.** For each lane, create `<run_dir>/lanes/<lane>/` with `briefs/`, `agents/`, `results/`,
   `transcripts/`. Start its lead through [dispatch.md](references/dispatch.md), with `<dir>` = `<run_dir>`,
   id `lead-<lane>`, model `opus` unless the lane file names another, brief
   [lead-brief.md](references/lead-brief.md) with the placeholders filled.
4. When a lead reports, check that `<lane_dir>/export.json` parses. If it does not, run the lane's
   `export.mjs` yourself; if that fails, the lane is `failed` in `<run_dir>/NOTES.md`.
5. **Judge.** Skip in `--plain`. After every lead of the run reported, start the judge through the same
   protocol: id `judge-<short>`, brief [judge-brief.md](references/judge-brief.md), with every lane's
   `export.json`, also for one lane.
6. When the judge reports (`--plain`: the last lead), set `status: done` (or `failed`), run
   `node <skill>/scripts/index.mjs ~/security-audit-skill/<repo>`, and start the next `planned` scope.

Start every lead and judge that can start, then end your turn. Orca wakes you; never poll.

## Step 4: close

1. Run `node <skill>/scripts/summary.mjs <audit_dir>`. It writes `<audit_dir>/SUMMARY.md`: the scopes and
   every kept finding, highest severity first.
2. Report to the user, in plain words with one concrete example for each finding of `medium` or higher: the
   `SUMMARY.md` path, the kept findings by severity, the judges' contradictions, the blind spots that point
   outside a scope (a proposal for the next scopes), and the number of workers.

## Storage

```
~/security-audit-skill/<repo>/
  INDEX.md              every run: lanes, mode, scope, verdicts, workers, findings by model
  project.md            the project addendum until it moves into the repository
  src-<sha12>/          read-only snapshot, shared by the runs of that commit
  audits/audit-<N>/
    audit.json map.json project.md plan.json SUMMARY.md NOTES.md
  run-<N>/              one scope
    run.json swarm.json project.md NOTES.md dispatches.jsonl
    briefs/ agents/ results/ transcripts/        the leads and the judge
    lanes/<lane>/
      <the method's native files>                ledger, findings.json, TRIAGE.json, reports
      export.json attribution.json NOTES.md dispatches.jsonl
      briefs/ agents/ results/ transcripts/      every worker of the lane
    swarm/findings.json analysis.md REPORT.md
```

## Add a lane

Create `lanes/<name>/LANE.md` with: **Method** (a pointer to the method's files, never a copy), the paths the
method needs, the line where `plain` mode ends, **Delegation** (which method steps become Orca workers and
which roster model takes each) and **Attribution**. Add `lanes/<name>/export.mjs` that turns the native
output into [finding.md](references/finding.md).
