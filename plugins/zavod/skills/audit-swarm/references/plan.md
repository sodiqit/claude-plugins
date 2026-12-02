# Plan an audit

The plan turns the request into **scopes**: groups of directories that one swarm run audits. You read the
structure, never the code.

## Inputs

- `<audit_dir>/map.json`: the **units** of `new-audit.mjs`. Each unit is a directory with its source lines
  and test lines. A directory over the line budget is split into its children; `<dir>/*` is the files
  directly in it.
- `<audit_dir>/project.md` (the addendum): the assets, the principals, the attack classes.
- The structure documents of the snapshot: the root `README.md`, `AGENTS.md` and the package manifests. Read
  only their lists of projects and boundaries.
- `~/security-audit-skill/<repo>/INDEX.md`: the runs that exist.

## Build the scopes

1. **Filter by the request.** Areas named in the words keep only their units. With no area, keep every unit.
   Drop units with no attack surface: agent instructions, generated ABIs and types, test helpers, a
   frontend stub, build scripts with no input from outside.
2. **Group by trust boundary.** Put units in one scope when one data flow crosses them: the code that holds
   a secret and the code that asks for it, a command and the module that does its work. A scope has at most
   3000 source lines; a larger flow becomes two scopes with one shared entry point named in both.
3. **Set the priority** from the addendum:
   - `high`: the scope holds or moves an asset of the addendum (keys, seeds, signing, capital), or takes
     untrusted input that reaches one.
   - `medium`: it takes untrusted input (RPC, chain data, CEX replies, files) with no direct path to an asset.
   - `low`: everything else that is kept.
4. **Mark the done scopes.** A scope whose exact paths have a swarm run with a judge at the same commit in
   `INDEX.md` gets `status: done` and that `run_dir`. It is not run again unless the request asks for it.
5. **Name each scope**: a short id (`keystore-agent`), a title in plain words, and one line on why
   (the asset or the input).

Write `<audit_dir>/plan.json`:

```json
{ "request": "<the words>", "scopes": [
  { "id": "keystore-agent", "title": "...", "why": "...", "paths": ["<dir>", "<dir>"],
    "source_lines": 1900, "priority": "high", "status": "planned", "run_dir": null } ] }
```

`status` is one of `planned`, `skipped`, `running`, `done`, `failed`.

## Confirm

Show the user one table: id, title, priority, lines, why. Under it: the number of runs and the cost. One run
of two lanes at `quick` took about 45 workers and 30–60 minutes in eval e1.

Skip the question when the request gave `--scope`, `--yes`, or words such as "без вопросов" or "no
questions": then run every `high` and `medium` scope. Otherwise ask one question with these options:

1. `high` only (recommended when there are more than 4 runs);
2. `high` and `medium`;
3. all;
4. change the plan (the user says what).

Scopes the user leaves out get `status: skipped`.
