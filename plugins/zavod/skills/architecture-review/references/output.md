# Output formats

The caller's brief owns the first line and the envelope of the report. This file gives the body of each
mode and the first line to use when the caller gives none.

## Shared parts

**Layer map**, at the top of every mode:

```text
Layer map:
  <module>: <layer>; may import <modules>; entries <file> (<evidence>), …   [documented: <file> | inferred]
```

**A proven finding** (an evaluator reads it as a BLOCKER; a review marks it `blocker`):

```text
BLOCKER [architecture] A<n> <cycle | parent-child import | boundary | field leak | shallow module> [introduced | worsened]
  Claim: <one line>
  GRAPH: <the command and its output line (lint, the dependency check or dependency-cruiser), plus the source line you opened
         and confirmed, as file:line; for a cycle, the file:line of each import in it that crosses a
         module boundary; for an import past a public entry that no check reports: the new import
         line and the entry it bypasses; for a field leak, no command: the file:line of each outside
         condition or write and of the field's declaration>
  RULE:  <the layer-map line it breaks> — <documented: <file> | inferred>; for a field leak:
         domain: <owner> owns the meaning of <field> — declared at <file:line>
  COST:  <one everyday change that now has to touch more than one module, and those modules>
  SUGGESTED STRUCTURE:
    before:    <modules and edges>
    after:     <modules and edges>
    owner:     <the module that owns the decision>
    interface: <names and signatures, up to ten lines>
```

A graph or shallow-module finding with a field missing is not proven: write it as a GAP line. A field
leak always fills every field (SKILL.md, Threshold).

**A GAP line:** `GAP [architecture] <smell>: <what is suspected> — <the missing proof>`.

**FYI: existing violations**, the last section, under its own heading. The owner reads it without the
context of the review and decides whether to fix a violation in a separate ticket. Write each item as:

- one or two plain sentences: what is wrong and which rule it breaks, then what a fix would have to
  change;
- an example on its own line: the one line that shows it (an import, a condition, a write, or a call of
  the caller's sequence), as `file:line` and the code.

Use the words of the domain, not finding numbers, rule IDs or check names. One item per violation. It
is not a finding: it never enters a verdict, a count or a repair task.

```text
FYI: existing violations

1. The pricing module decides by the status of a Campaign, so the Campaign rules live in two modules.
   A fix moves the check into the Campaign module and changes its three callers.
   Example: `packages/core/src/pricing/quote.ts:42` — `if (campaign.status === 'paused')`
```

**Rule candidate** (optional, before the FYI section):
`Rule candidate: <what it would catch> — <why> — <cost>`. A note for the owner. It never enters a
verdict or a repair task.

## Change

First line: the caller's brief sets it. When the caller gives none: `ARCHITECTURE: BLOCKER | GAPS | PASS`
(`BLOCKER`: at least one proven finding or still-open previous finding; `GAPS`: none proven, at least one GAP line; `PASS`: neither).

Body:

1. Layer map.
2. With previous findings: each of them, one row, judged on the full repaired head: `fixed` (the
   finding's own evidence now) or `still open` (the same evidence). A still-open row counts once in the
   verdict.
3. Proven findings, then GAP lines.
4. `Checked and clean: <edges, files, smells>`.
5. Rule candidates.
6. FYI: existing violations.

In an evaluator report the rows go into the evaluator's own table, under its own first line. The
coordinator reads a `BLOCKER [architecture]` row with all four fields as a BLOCKER, the same as a
reproduction, and sends it to the executor. In a review report the proven findings are `blocker`, the GAP
lines are `minor`, marked GAP. In both, the FYI section stays a separate section after the findings.

## Plan

First line when the caller gives none:
`ARCHITECTURE MAP: <n> modules, <e> planned edges, <r> required changes, <c> owner choices`.

```text
Layer map: as above.

Planned edges:
  <from> → <to> via <entry>   <allowed: <rule source> | change required: see below | choice: see below>

Decision owners:
  <decision>: <module>

Required plan changes (rule violations, not questions):
  <the planned edge or decision> breaks <rule or smell, source>; the plan must <the change>.

Owner choices:
  <title>
    Problem: <one concrete story with numbers>
    Option <a>: <how it works in plain words> — cost: <schema, ≈lines, tests, calls, gas, waiting>
    Option <b>: …
    Recommended: <option> — <why, one line>

Rule candidates: as above.
```
