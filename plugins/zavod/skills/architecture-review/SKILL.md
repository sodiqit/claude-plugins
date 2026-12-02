---
name: architecture-review
description: "Architecture review of one change or one planned change: module cycles, parent-child imports, imports against the project's layers, field leaks and shallow modules, each proven from the import graph or the code, with a before/after structure. Use it when a brief or skill names it (a review round, an evaluator gate, a repair re-probe, the Plan round of a spec), or when the user asks to check a diff, branch, PR, chunk or spec for module boundaries, cycles, layering or deep modules. Not for general architecture questions without a change or a plan. It never edits code and never writes lint rules."
---

# Architecture review

One idea, from _A Philosophy of Software Design_: **deep modules, narrow interfaces.** A deep module hides
a lot of behaviour behind a small interface, so a reader (human or agent) holds only the interface in
mind. Cycles, parent-child imports, leaked fields and shallow modules break that: one change forces edits
in several modules, and nobody can reason about one module alone. Each smell makes the next wrong change
cheaper, so they compound. This review treats them as defects, not style.

The review finds the smells that a change **introduces or worsens**, proves each one, and proposes the
structure that removes it. It does not edit code.

## Modes

Two modes. The input decides which one: code means Change, a spec without code means Plan.

| Mode | Input | Output |
| --- | --- | --- |
| **Change** | a range of commits (base..head); after a repair, the repair range and the previous findings | proven findings, GAP lines and an FYI section |
| **Plan** | a spec before approval | the architecture map |

The callers are a review round (beside `zavod:code-review`), an evaluator (its first pass and its re-probe after a
repair) and the last round of a spec. Each names the mode in its brief. A review and an evaluator get the
same findings by the same threshold ([Threshold](#threshold)); only the first line of the report differs,
and the caller's brief sets it.

This skill covers the Architecture axis only. It never calls the Skill tool with "zavod:code-review": the caller runs
`zavod:code-review` once and this skill beside it. If the user asks you directly for a full code review and no
caller does this, you are the caller: call the Skill tool with "zavod:code-review" once, run the Change mode beside it, and join
the reports.

With previous findings, Change mode does two things. First, it rules on each previous finding against the
full repaired head: `fixed` (the finding's own evidence now: its command and output, or for a field leak
the source lines) or `still open`. A still-open finding counts once in the verdict as a proven finding. A
finding that the repair did not touch has no new import in the repair range, so never judge it from the
repair range alone. Second, it checks the repair range (the head judged before ..`HEAD`) for new
findings, so a repair that closes one cycle and opens another import against the rules is caught.

The output format of each mode is in `references/output.md`. Read it before you write the report. The
caller's brief owns the first line of the report; the reference says how to fit into it.

## Step 1. Learn the intended design

Each project has its own modules and allowed directions. Measure the smells against the project. Read, in
this order, what exists:

1. `AGENTS.md` / `CLAUDE.md`, the architecture or rule files they point to, ADRs.
2. The boundary checks: Nx `@nx/enforce-module-boundaries` tags and depConstraints, `no-restricted-imports`
   patterns (eslint or oxlint), `eslint-plugin-boundaries`, a dependency-cruiser config. A generated
   import map of the project, if the rules name one.
3. The workspace layout: packages, apps, and the folders that the rules call modules.
4. In Plan mode, and when the caller gives one: the approved spec revision and its architecture map.

Write down the **layer map**: each module that the range touches, its layer, the modules it may import,
its public entries, and the source of each line. A line is `documented` (name the file) or `inferred`
(from the dominant direction of the base graph). A public entry is a file that other modules may import:
a package root or an `exports` subpath that resolves for the caller (a `null` target or an excluded pattern
is private), or an `index` file that a rule names or that other modules import at the base. An `index`
that only its own module imports is not an entry. A stricter project rule wins. Give the evidence of each
entry. Copying an inferred line into a spec or a report never makes it documented; only the owner adopts
a rule.

Done when: for every touched module you can say what it may import, through which entry, and from where.

## Step 2. Collect the evidence

Skip this step in Plan mode; read the planned edges from the spec instead. Use the tools first and read
code second. The tools give the whole graph. The new imports of the range decide which graph violations
are in scope; the added lines decide which field leaks and shallow modules are (item 5).

1. **The project's own checks.** Run them the way `AGENTS.md` says: the lint target (`import/no-cycle`,
   `@nx/enforce-module-boundaries`, `no-restricted-imports`) and a dependency check, if the project has
   one (for example a dependency-cruiser target for module cycles). For project edges in Nx, run
   `nx graph --file=<tmp>.json`.
2. **dependency-cruiser, if the project has no dependency check.** Run it with the bundled config, which
   finds file cycles, folder cycles and unresolved imports:

   ```bash
   npx -y -p dependency-cruiser@18.8.0 -p typescript@6 depcruise -c "${CLAUDE_SKILL_DIR}/scripts/depcruise.config.cjs" -T err-long <source paths>
   ```

   Keep `typescript@6`: dependency-cruiser cannot read TypeScript sources with TypeScript 7.0, and then
   reports a clean graph of 0 modules. A run that cruised 0 modules, or that warns
   `missing-tsc-transpiler`, is not evidence. Pass the source paths (for example `packages apps`), so that
   ignored folders stay out. Use `-T json`
   when you need the whole graph as data. Never copy the config into the project: a new check is the
   owner's decision ([Lint rules](#lint-rules-are-the-owners-decision)). An unresolved local import means
   that the graph does not cover that file: read its imports, or report it as a GAP line.
3. **The new imports of the range.** List them with
   `git diff -U0 <merge-base> HEAD -- '*.ts' '*.tsx' '*.js' '*.jsx' '*.mjs' '*.cjs' '*.mts' '*.cts'`.
   If the change is not committed yet, drop `HEAD`, and read the imports of the untracked files from
   `git ls-files --others --exclude-standard`. Keep each added line that holds `from '…'`, `import '…'`,
   `import(…)` or `require(…)`. A multi-line import can change only its `from` line, so keep that line
   too. A line that only moves or reformats an import that the file already had at the merge-base
   (`git show <merge-base>:<file>`) is not new. An import whose only change is the new name of a renamed
   target is not new only when the target stays in the same module, behind the same entry: compare its
   module at the merge-base and at the head. Check each new import against the layer map: a lower layer
   that imports a higher one, an import past a public entry, a shared module that imports a feature. This
   is the only check of a `documented` line that no tool enforces, and of every `inferred` line.
4. **Scope.** A violation of item 1 or 2 is the range's only when one of its edges is a new import of
   item 3: for a folder cycle, a new import from a file of one folder to the next folder of the cycle.
   Then it is introduced (the base had no such cycle) or worsened (the range added an edge to an old
   one). Every other graph violation is pre-existing, even when the range touched its files.
5. **Added lines.** A field leak or a shallow module is the range's when a line that the range adds makes
   it: the outside condition or write, or the caller's sequence. Code that the range moves or copies into
   another file is added there. So a leak carried from billing into a new file in shared is introduced in
   shared, even when billing had the same access at the base. A pure rename is not: when git shows the
   file renamed with no added line, in the same module and with the same callers, the smell stays
   pre-existing.

The tools print no line numbers, and a folder cycle can mix a folder and its subfolder. Open every
evidence line that you report and confirm it: the import for graph evidence, the condition or the write for
a field leak.

Other languages: for Rust run `deslop-please` if it is installed. Otherwise use the language's own
dependency tooling, or read the imports of the changed files and their neighbours.

Done when: you have the results of the checks, the list of new imports, and for each violation what puts
it in scope (the new import of a graph violation, the added line of a leak or a shallow module), or the
reason that it is pre-existing.

## Step 3. Check the smells

Check each smell over the whole range. The first finding does not end the pass. The checks are adapted
from deslop-please; the differences matter for the verdict and are listed in
[Adaptations](#adaptations-from-deslop-please).

**Module cycle.** Modules that import each other, directly or through others: the cycle lines of the
project's checks and of dependency-cruiser (`no-circular` for files, `no-folder-circular` for folders). A
type-only import counts, because a shared type ties the meaning of both modules. Also report
a new import that goes against the layer map (a lower layer imports a higher one, an import past the
public entry, a shared module imports a feature module), even when it closes no cycle.

**Parent-child import.** A child module imports its ancestor, or an ancestor reaches past a child's
entry. Look for it in two places: a folder cycle whose members include a folder and its own subfolder, and
the list of new imports. The parent may use the child through its entry. The child must not reach back.

**Field leak.** Code outside a module reads or writes the fields of that module's type to make a
decision that the module owns. It breaks the domain model: the meaning of the field now lives in two
modules. No graph shows it; read the diff. Signs:

- a condition over another module's state fields (`u.role === 'admin' && u.plan !== 'free'` outside
  the users module);
- a module that mutates another module's collection or state directly;
- a getter or setter whose only use is to feed such a decision elsewhere.

Not a leak: a plain data type made to cross the seam (a DTO, a snapshot, an event) read as data, or a
projection for display. The test: if the owner changed what the field means, how many modules would
change? More than one is a leak.

The owner of a field's meaning is the module that declares the type; follow a re-export to the
declaration. When a shared module declares a data contract for another module, the owner is the module
whose state the field records: read the code that writes it. No rule has to name the owner. The owner
need not have a function for the decision yet; a missing function is the fix. An outside condition that
answers a different question than the owner's functions is still a leak, though not a duplicate of them.
Group the leaks of one type into one finding by their pattern of use.

**Shallow module.** The interface is almost as complex as the implementation. Search for the importers of
the module and read how much of it each one uses. That width is a lead, not proof. The proof is one
of: a caller sequences the module's internals to do one job (open, lock, load, validate, write, commit),
or the deletion test (if the module disappeared, its complexity would barely move into the callers). A
thin adapter, router or entry point is not shallow when the project's rules give it that job.

Done when: every new violation, every new import and every changed file is a finding, a GAP line, an FYI
item, or listed as checked and clean.

## Threshold

One threshold for every caller of Change mode:

- **Proven** (`BLOCKER [architecture]`: an evaluator sends it to rework, a review marks it blocker). An
  introduced or worsened cycle or parent-child import, with the new import that closes it (`file:line`).
  An introduced import past a module's public entry. An introduced import against another `documented`
  layer map line. An introduced field leak, with the outside condition or write (`file:line`), the
  field's declaration (`file:line`) and the owner module (Step 3, with its data and display exemptions).
  An introduced shallow module with the caller's sequence or the deletion test. A proven finding carries
  `GRAPH`, `RULE`, `COST` and `SUGGESTED STRUCTURE` (formats in `references/output.md`).
- **GAP** (not proven: a GAP line for an evaluator, a minor question for a review). A shallow module
  without that proof. A new import whose only fault is its direction against an `inferred` map line: a
  lower layer that imports a higher one, a shared module that imports a feature. A graph finding with a
  field missing. A file the graph could not cover.
- **FYI: pre-existing.** A violation of an architecture rule, or a smell of this skill, that the range
  does not introduce or worsen. A fix inside the range would start a cascade of changes, and silence
  lets the smell spread, so report it for the owner to put into a separate ticket. Report each one
  that a check prints and each one in the files you read. It goes to the FYI section at the end of the
  report (references/output.md). It never changes a verdict and never enters a repair task.

A cycle, a parent-child import and an import past a public entry are wrong in every layer map, so an
inferred map never lowers them to a GAP. A field leak breaks the domain model whatever the rules say, so
it has no GAP form: it is proven with the evidence above, or it is not a leak.

An import against a documented rule is a defect, not a choice. Report it to be fixed; never offer the
owner to keep it.

## Step 4. Propose the structure

For each finding, from first principles, not by moving code until the check is quiet:

1. **Why it exists.** Which layer should own this data or decision? What are the patterns of use across
   the callers?
2. **The proposed structure.** A before/after of the modules and their edges, the module that owns the
   decision, and the narrow interface that replaces the leak or the wide use, as names and signatures
   only (up to ten lines).
3. **The cost of leaving it.** One concrete future change and the modules it would force to change.

A mechanical move hides the smell and keeps the cost. Never propose one: a re-export, a file moved only to
silence a check, a disable directive, `forwardRef`, or an interface added only to flip an import while
the ownership stays wrong.

## Lint rules are the owner's decision

A repeated finding may suggest a lint rule or a type check that would catch it next time. The review
never adds one, never asks the executor to add one, never puts one into a repair task, and never blocks
because a rule is missing. The repair fixes the code. If a rule looks worth it, add one `Rule candidate`
line before the FYI section: what it would catch, why, and what it costs. The owner decides later.

## Plan mode

Plan mode runs on a spec before approval, before any code. It catches a planned dependency that breaks a
rule before the tickets inherit it.

1. Do Step 1 with the spec as the change.
2. List the touched modules, their public entries, each proposed edge, and the module that owns each new
   decision. Give the source of each constraint (`documented` file or `inferred`).
3. Check the proposed edges against the layer map and the smells of Step 3.
4. If a planned edge breaks a documented rule, closes a cycle, makes a parent-child import or goes past a
   public entry, or the plan makes a field leak (Step 3, with its data and display exemptions), write the
   change that the plan needs under `Required plan changes`. It is not a question for the owner. Do not
   edit the spec: the caller applies the change. Only the caller's next revision, checked again, makes it
   fixed.
5. Put to the owner only real choices: an inferred direction that the owner may adopt as a rule, or two
   structures that both keep the rules. Each choice states the problem as one concrete story with
   numbers, how each option solves it in plain words, and its cost (schema change, about how many lines,
   tests, extra calls, gas, waiting). No bare technical labels.
   Which module owns a new decision is a required change only when a documented rule names that owner,
   or when the plan puts the decision outside the module that owns the meaning of the fields it reads (a
   planned field leak, item 4).
   Otherwise it is an owner choice, even when you prefer one option: put the preference under
   `Recommended`, not under `Required plan changes`. A required change that the rules do not force takes
   the decision away from the owner.

## Adaptations from deslop-please

| Smell | deslop-please | This skill | Evidence required |
| --- | --- | --- | --- |
| Module cycle | references from descendants projected onto sibling modules under their common parent | file and folder cycles from the project's checks or dependency-cruiser; no sibling projection, so a folder cycle can mix levels | the new import that closes it |
| Tangle | a cycle among code entities that spans modules | a folder check, `Parent-child import`; it does not prove an entity tangle | the new import, `file:line` |
| Field leak | outside use of a guarded representation; simple value reads exempt | a decision made outside its owner from the owner's fields | the outside condition or write, the field's declaration and its owner |
| Shallow module | used working functions against hidden ones, wrappers, items learned together | how much of the module its importers use, as a lead only | caller sequencing or the deletion test |
