# Orchestration profile

A repository may carry a profile: one tracked Markdown file that answers, in a fixed shape, the questions
the coordinator would otherwise dig out of prose or ask. The root `AGENTS.md` names it in one line
(`Orchestration profile: .agents/orchestrate.md`); when no line names one, fall back to the rules and
one question, as `SKILL.md` describes. The profile is loaded by the coordinator only — it is not part of
the instruction chain every agent reads, so it may be as concrete as the repository needs.

The file is the repository's, not this skill's: it names commands, paths and customs of that codebase and
carries no `orca` command and no host-specific tool name, so Codex and Claude read the same file.

## Shape

```markdown
# Orchestration profile: <repo>

Revision <date> · derived from <the rule files and measurements it was built from>.
<one paragraph: what the repository is — stack, package layout, the shape of a change>

## Slots

| Slot | Value | Where from |
| --- | --- | --- |
| gate | <command a branch must pass before merge; takes `<base>`> | <rule file> |
| full gate | <the run that proves the whole feature; `same` when there is no bigger one> | … |
| full-gate cost | cheap \| expensive (<measured time>) → runs per ticket \| final gate only | measurement |
| targeted run | <how to test one project> | … |
| diff scan | <grep over the diff whose hits go to the evaluator verbatim> | … |
| parallel | <n> — <why: cores, shared ports, shared state> | measurement |
| review | <workflow name and how to invoke it over a range; `code-review` by default> | … |
| evaluator | <agent value for the ticket evaluators, `<agent>[:<model>][:<effort>]`; optional> | owner decision |
| reviewer | <agent value for the code reviews; optional> | owner decision |
| mutation | `stryker <command that takes --base=<base>>` \| `manual`; omitted means `manual` | owner decision |
| simplify | `<git pathspecs of the backend production code> over <added lines>` \| `off`; omitted: the backend rows of the area map, over 1000 | owner decision |
| ci | <which PRs the CI runs on: every PR \| only the PR into the base branch \| none; whether it skips a draft> | <workflow file> |
| delivery | <where the final PR goes, its rules> | … |
| artifacts | `<absolute path of the pm-kit checkout>` [`data <absolute path of the project's pm-kit data folder>`]; omitted: the pm-kit found through `pm-run-overview` on PATH, data from `PM_DATA_DIR` | owner decision |
| manual tail | <what only the owner runs after merge: deploys, migrations, stand checks> | … |

## Area map

| Paths | Rules to read | Evaluator | Extra gate |
| --- | --- | --- | --- |
| `<glob>` | <the exact rule files for that area> | mandatory \| by size \| not needed | <targets beyond the gate> |

<the evaluator's yardstick: the testing rule file whose completion check decides what a good test is; the
default threat when a ticket names none>

## Special audits

<recipes that run once over the final diff for a class of change — which skill or command, which
inputs, what is a pass; omit the section when there are none>

## Local customs (they go into every brief)

- <forbidden practice or convention the rules state in prose, one line each; a custom that says what the
  code does NOT grow for — an improbable case, a layer that only forwards — binds the evaluator's verdict
  as much as the executor's diff>
```

## How the coordinator uses it

- `repo` in `state.json` is filled from the slots; nothing is asked that the profile answers. The local
  customs go verbatim into the executor's RULES and into the `REPOSITORY CUSTOMS` slot of the evaluator and
  the review briefs.
- `touches` of a ticket is matched against the area map: its rows give the executor the rule files to
  read, the evaluator's presence (`mandatory` means the evaluator runs on a strong model regardless of
  ticket size; `by size` means one bounded pass), and the extra gate commands
  added to the ticket's scoped gate. In any area, skip the evaluator for a ticket that only adds tests
  or docs and carries its own negative cases. `mandatory` is for money, contracts and shared domain code:
  it buys a full pass on the strong model, which is the expensive thing in a run.
- `full-gate cost: expensive` moves the full gate to the end of the feature and forbids it in tickets. A
  ticket criterion that names the full gate does not lift this: the final gate meets that criterion, and
  the ticket runs only the tests of the suite that reach its diff.
- A full gate with several runs (modes, suites, configurations) states what each run covers and selects
  them as a union: each affected area adds the run that covers it. A row that maps an area to one run is
  wrong when that run skips tests the area can break.
- `ci` says where the coordinator watches checks: on each chunk PR while its evaluator works, or only on
  the feature PR at Delivery. Without the slot, the first chunk PR answers it: `gh pr checks <n>` that
  reports no checks means chunk PRs have none.
- `review` names the workflow that the spec and standards review workers invoke, `code-review` by
  default; the architecture review worker calls the Skill tool with "architecture-review" in every case
  (`references/briefs.md`).
- `mutation` is `stryker <command>` or `manual`; no slot means `manual`. The command takes `<base>`,
  mutates only the changed lines of its scope in a sandbox, and prints a line `mutation: COMPLETE`,
  `NOTHING IN SCOPE`, `INCONCLUSIVE` or `FAILED`; the repository owns the command, its scope and its caps.
  How the run uses it: `SKILL.md`, Mutation mode.
- `simplify` decides if the simplify pass runs before the final review (`references/simplify.md`). A repository
  whose backend grows by generated or vendored code sets its own pathspecs, and one that never wants the pass
  sets `off`.
- `artifacts` says where the pm-kit bins live: `<kit>/bin/pm-run-overview` and `<kit>/bin/pm-visual-diff`,
  with their formats in `<kit>/docs/artifacts.md`; `data` is the folder whose `pm.json` holds
  `visual_diff.serve`. Without the slot, run `command -v pm-run-overview` first: it prints nothing — the
  kit is not found. Otherwise the kit is `dirname "$(dirname "$(realpath <that path>)")"` (the bin, then
  `bin/`, then the checkout), and `PM_DATA_DIR` gives `data`. Record both in `repo.artifacts`; a kit not found is
  `null`, and the PR goes without artifacts (`SKILL.md`, PR artifacts).
- `evaluator` and `reviewer` apply when the call gives no `--evaluator` or `--reviewer`. A flag of the
  call wins. The model part is `latest`, a Codex family name or a Claude alias; write no version
  number into a new profile. An explicit model id in an older profile still works as before: it is passed
  as written and not resolved. Record the value that applies in `state.json` as given, as for a flag
  (`SKILL.md`, An agent value).
- A profile that contradicts the rules loses: the rules are canonical, the profile is their digest, and
  the mismatch is reported to the owner as a finding against the profile.
