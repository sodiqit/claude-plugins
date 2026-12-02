# Lane: cloudflare

## Method

`~/.agents/skills/security-audit/` (Cloudflare `security-audit`), **full audit mode**. Read its `SKILL.md` now
and each phase file when you reach that phase. You are its **parent**. On method (phases, ledger, gates,
schemas, verdicts, budget) the method wins. This file changes only delegation and paths.

- Method **Target**: the lead brief's target. Method **Output directory**: the lane directory.
- Scoped run: the lead brief's scope; profile: the lead brief's profile.
- Execution policy: static. The method's decisive-fact rule turns an execution question into
  `needs_validation` with the blocker `execution-sandbox-unavailable` and an exact local plan.
- Ledger units for the classes of the project addendum use the block reference `project.md#<class>`.

`plain` mode ends here: run the method with your native subagents.

## Delegation in `swarm` mode

Each agent the method launches is an Orca worker, through `../../references/dispatch.md`. The method's agent
id is the dispatch id. The method's agent prompt follows the worker preamble verbatim. Each worker writes its
method result as one JSON object to `<scratch>/result.json`.

### Roster

| Method role                     | Default                 | Rule                                                                    |
| ------------------------------- | ----------------------- | ----------------------------------------------------------------------- |
| reconnaissance 1a, 1c           | `opus`                  |                                                                         |
| reconnaissance 1b, 1d, focused  | `sol`                   |                                                                         |
| hunter                          | `opus` and `sol`, both  | each unit gets one hunter of each                                       |
| coverage critic                 | `astra`                 | a model that hunted nothing                                             |
| candidate verifier              | other family            | proposed only by `opus`: `sol`; only by `sol`: `opus`; by both: `astra` |
| record verifier (Phase 5)       | `fable`                 | a model that neither proposed nor validated this record; else `astra`   |

### Two hunters for each unit

The ledger keeps one owner for each unit, so merge the two hunter results into one unit:

- The owner is the `opus` hunter. The `sol` hunter's checks join `local_checks` under its own agent id;
  `reviewed_paths` is the union.
- Disposition: `candidate` when either proposes a fingerprint; else `blocked` when either is blocked (the
  `unresolved` lists join); else `covered`.
- Candidates with one root cause become one fingerprint. Keep each hunter that proposed it in
  `attribution.json`: `found_by` lists the hunters' models, `verified_by` the candidate and record verifiers'
  models.
