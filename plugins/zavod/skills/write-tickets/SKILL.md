---
name: write-tickets
description: "Break a write-spec spec into tracer-bullet tickets, each declaring its blocking edges and the spec revision, decisions, risks and assumptions it carries, published to the configured tracker. Use when the user wants a spec made with write-spec split into tickets."
---

# Write Tickets

Break a plan, spec, or conversation into a set of **tickets**: tracer-bullet vertical slices, each declaring the tickets that **block** it.

The source is a spec from `/write-spec`: it has a revision, decisions `D…`, a Risk map of `R…` and `S…`, and Accepted risks. Each ticket carries the IDs it implements, so its executor, evaluator and reviewer judge it against the same decisions. If the source has no Risk map, tell the user to run `/write-spec` first.

The issue tracker and triage label vocabulary should have been provided to you. If not, tell the user to run `/setup-repo`.

## Process

### 1. Gather context

Work from whatever is already in the conversation context. If the user passes a reference (a spec path, an issue number or URL) as an argument, fetch it and read its full body and comments.

Note the revision of the spec.

### 2. Explore the codebase (optional)

If you have not already explored the codebase, do so to understand the current state of the code. Ticket titles and descriptions should use the project's domain glossary vocabulary, and respect ADRs in the area you're touching.

Look for opportunities to prefactor the code to make the implementation easier. "Make the change easy, then make the easy change."

### 3. Draft vertical slices

Break the work into **tracer bullet** tickets.

An agent implements each ticket. Before you write the tickets, load the `writing-for-agents` skill with the Skill tool (in Codex, invoke `$writing-for-agents`) and write them by that skill. The templates in step 5 stay as they are; the skill covers the text you write into them.

<vertical-slice-rules>

- Each slice cuts a narrow but COMPLETE path through every layer (schema, API, UI, tests): vertical, NOT a horizontal slice of one layer
- A completed slice is demoable or verifiable on its own
- Each slice is sized to fit in a single fresh context window
- Any prefactoring should be done first

</vertical-slice-rules>

Give each ticket its **blocking edges**: the other tickets that must complete before it can start. A ticket with no blockers can start immediately.

**Wide refactors are the exception to vertical slicing.** A **wide refactor** is one mechanical change (rename a column, retype a shared symbol) whose **blast radius** fans across the whole codebase, so a single edit breaks thousands of call sites at once and no vertical slice can land green. Don't force it into a tracer bullet; sequence it as **expand–contract**. First expand: add the new form beside the old so nothing breaks. Then migrate the call sites over in batches sized by blast radius (per package, per directory), each batch its own ticket blocked by the expand, keeping CI green batch to batch because the old form still exists. Finally contract: delete the old form once no caller remains, in a ticket blocked by every migrate batch. When even the batches can't stay green alone, keep the sequence but let them share an integration branch that all block a final integrate-and-verify ticket; green is promised only there.

### 3b. Trace the spec into the tickets

Every `D…`, `R…` and `S…` of the spec lands in a ticket. An architecture choice of the spec lands through its
`D…`: board choice `C1` → `D4` (Sale owns rounding) → the ticket that rounds the reserve amount.

- each `D…` is implemented by at least one ticket;
- each `closed` risk is proven by an acceptance criterion of a ticket: the test that the Risk map names;
- each `S…` goes into every ticket whose code rests on it;
- each accepted `R…` or `S…` goes into every ticket whose code it touches, as `Accepted risks`, with what happens: no code of the ticket closes it.

Build the trace table: one row per ID, with every ticket that the rule above names for it, and for a `closed`
risk the acceptance criterion that proves it. Done when each row lists every such ticket, not only one. An ID
with no ticket is a missing ticket or a spec change; a spec change goes back to `/write-spec`.

Build the table again after each merge or split in step 4, and check it once more before you publish.

### 4. Quiz the user

Present the proposed breakdown as a numbered list. For each ticket, show:

- **Title**: short descriptive name
- **Blocked by**: which other tickets (if any) must complete first
- **What it delivers**: the end-to-end behaviour this ticket makes work
- **Carries**: its `D…`, `R…` and `S…` IDs

Show the trace table below the list.

Ask the user:

- Does the granularity feel right? (too coarse / too fine)
- Are the blocking edges correct: does each ticket only depend on tickets that genuinely gate it?
- Should any tickets be merged or split further?

Iterate until the user approves the breakdown.

### 5. Publish the tickets to the configured tracker

Publish the approved tickets. **How** depends on the tracker `/setup-repo` configured; the tickets are the same either way, only the shape of the blocking edges changes:

- **Local files** → write one file per ticket under `.scratch/<feature-slug>/issues/<NN>-<slug>.md`, numbered from `01` in dependency order (blockers first). Each file's "Blocked by" lists the numbers/titles it depends on. Use the per-ticket file template below: one ticket per file, never a single combined file.
- **A real issue tracker (GitHub, Linear, …)** → publish one issue per ticket in dependency order (blockers first) so each ticket's blocking edges can reference real identifiers. Use the platform's native blocking / sub-issue relationship where it has one; otherwise set each ticket's "Blocked by" to the blocking issues. Apply the `ready-for-agent` triage label unless instructed otherwise; the tickets are agent-grabbable by construction.

Work the **frontier**: any ticket whose blockers are all done. For a purely linear chain that means top to bottom.

Do NOT close or modify any parent issue.

<local-ticket-template>

# <NN>: <Ticket title>

**What to build:** the end-to-end behaviour this ticket makes work, from the user's perspective, not a layer-by-layer implementation list.

**Blocked by:** the numbers/titles of the tickets that gate this one, or "None (can start immediately)".

**Spec:** <ref>, revision <n>. **Decisions:** D… **Closes risks:** R…, each with the criterion that proves it. **Rests on:** S… **Accepted risks:** R… or S… with what happens, or "none".

**Status:** ready-for-agent

**Guarantee:** the one sentence that must be true after this ticket: what a reviewer would check first.

**Threat:** `drift` (a teammate's rename, dropped flag, moved key while refactoring) is the default; `adversarial` only when the spec demands it, because it buys a full evaluation pass.

**Method:** the approach, one line, or "any". It is a recommendation, never a constraint that the guarantee cannot survive (a "grep is enough" against a structured file is the classic self-contradiction).

- [ ] Acceptance criterion 1
- [ ] Acceptance criterion 2

</local-ticket-template>

<issue-template>

## Parent

A reference to the parent issue on the tracker (if the source was an existing issue, otherwise omit this section).

## What to build

The end-to-end behaviour this ticket makes work, from the user's perspective, not layer-by-layer implementation.

## Acceptance criteria

- [ ] Criterion 1
- [ ] Criterion 2

## Guarantee, threat, method

- Guarantee: the one sentence that must be true after this ticket.
- Threat: `drift` (default) or `adversarial`.
- Method: the approach in one line, or "any".

## Spec

- <ref>, revision <n>.
- Decisions: D…
- Closes risks: R…, each with the criterion that proves it.
- Rests on: S…
- Accepted risks: R… or S… with what happens, or "none". No code of this ticket closes them.

## Blocked by

- A reference to each blocking ticket, or "None (can start immediately)".

</issue-template>

In either form, avoid specific file paths or code snippets: they go stale fast. Exception: if a prototype produced a snippet that encodes a decision more precisely than prose can (state machine, reducer, schema, type shape), inline it and note briefly that it came from a prototype. Trim to the decision-rich parts, not a working demo, just the important bits.
