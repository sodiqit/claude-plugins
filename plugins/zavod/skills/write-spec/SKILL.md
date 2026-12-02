---
name: write-spec
description: "Turn the current conversation into a spec with an architecture map and a risk map that the owner has decided, and publish it to the project issue tracker. Use when the user wants a settled feature discussion written up as an implementation spec in the tracker, for agents to implement."
---

This skill takes the current conversation context and codebase understanding and produces a spec. Do NOT interview the user; just synthesize what you already know.

Exception: the decision round (below) puts its open items to the owner before you publish.

The issue tracker and triage label vocabulary should have been provided to you. If not, tell the user to run `/setup-repo`.

## Process

1. Explore the repo to understand the current state of the codebase, if you haven't already. Use the project's domain glossary vocabulary throughout the spec, and respect any ADRs in the area you're touching.

   Respect the rule files of that area too.

2. Sketch out the seams at which you're going to test the feature. Existing seams should be preferred to new ones. Use the highest seam possible. If new seams are needed, propose them at the highest point you can. The fewer seams across the codebase, the better - the ideal number is one.

Check with the user that these seams match their expectations.

3. Write the spec using the template below, then publish it to the project issue tracker. Apply the `ready-for-agent` triage label - no need for additional triage.

   Before you publish:

   1. Write the draft as `Spec revision: 1`. The Architecture map, the Risk map, Accepted risks and the risk tests of Testing Decisions are provisional until the round ends.
   2. Run the decision round. Done when its completion criterion holds.
   3. Fill the provisional sections from the round. Accepted risks and the risk tests come from the final Risk map.
   4. Show the user Decisions at a glance and the Risk map.

A change to a published spec raises its revision and runs the decision round again for every item that the
change touches.

Run the Architecture map's Plan mode again on a revision only when its change adds or removes a module, a
public entry or an edge between modules. Wording, numbers, tests and risk text do not count. The rerun is
incremental: give the subagent the previous revision's Architecture map and only the changed sections; it
checks the new and changed modules and edges against that map, not the whole spec. At most two runs per
revision: one, and one more after applying its required changes. A required change still left after the
second goes to the owner as an item in the round, not into a third run.

## Decision round

The round makes every choice the code will rest on explicit before any ticket inherits it. Each item ends in a
status, and an item without one blocks publishing.

### Architecture map

Launch one subagent: it calls the Skill tool with "architecture-review" in Plan mode over the draft and the repository; if
it cannot load the skill, it reads `~/.agents/skills/architecture-review/SKILL.md` and follows it.

- Apply each `Required plan changes` entry to the draft and run Plan mode again. A rule violation is fixed,
  never offered to the owner as a choice.
- Each owner choice of its output joins the owner round below, with its `Recommended` line.
- Done when a Plan run returns no required change. Its output, trimmed to modules, edges and decision owners,
  becomes the Architecture map section.

### Risk and assumption map

Walk every user story and every implementation decision of the draft and list:

- **Risks** `R1…`: a way the feature produces a wrong result. Look first for a crash between two writes, a
  duplicate run, a failed or slow external call, a pause, a race between two actors, rounding at a boundary,
  and an action on the wrong chain, Campaign or Wallet.
- **Assumptions** `S1…`: a fact about the code, a token, an external service or the users that the design
  rests on and does not check.

Check each assumption yourself first: read the code, the contract, the docs. A confirmed assumption is
`verified`, with its source. Only what you cannot confirm goes to the owner.

For each risk, find the cheapest way the plan can close it, and what happens if it stays open and how often.

### Owner round

Put to the owner each open risk, each unconfirmed assumption and each owner choice of the architecture map.
The owner has less context than you, so each item carries:

- the problem as one concrete story with numbers ("froze 100, crashed, froze another 100: 200 frozen instead
  of 100");
- for each option, how it works in plain words and what it costs: schema change, about how many lines, tests,
  extra calls, gas, waiting;
- for accept, what happens and how often;
- your recommendation.

Put the round on the decision board: build it, publish it, and read the answers as
[references/board.md](references/board.md) says. Each required plan change goes on the board as a `fix` item,
so the owner sees it, but does not choose it. If the board cannot be published, ask in the chat, one item at a
time, with the same content.

Write the answers into the draft. A risk the owner closes gets a decision `D…` and the test that proves it. An
architecture choice the owner answers gets a decision `D…`. A
risk the owner accepts gets no code that closes it: the owner keeps the code small instead.

**Completion criterion:** every `R`, `S` and architecture choice has one status: `closed` (by `D…`, with its
test), `accepted` (by the owner, with the date), or `verified` (with its source); the last Plan run returned
no required change.

## Spec template

<spec-template>

Spec revision: <n>

## Decisions at a glance

One line per decision that this spec fixes, for a reader who will not read the rest: what is decided → what it rules out, or what it costs to change later. The detail stays in Implementation Decisions. Show this list to the user before you publish.

Number the decisions `D1…`.

## Problem Statement

The problem that the user is facing, from the user's perspective.

## Solution

The solution to the problem, from the user's perspective.

## User Stories

A LONG, numbered list of user stories. Each user story should be in the format of:

1. As an <actor>, I want a <feature>, so that <benefit>

<user-story-example>
1. As a mobile bank customer, I want to see balance on my accounts, so that I can make better informed decisions about my spending
</user-story-example>

This list of user stories should be extremely extensive and cover all aspects of the feature.

## Implementation Decisions

A list of implementation decisions that were made. This can include:

- The modules that will be built/modified
- The interfaces of those modules that will be modified
- Technical clarifications from the developer
- Architectural decisions
- Schema changes
- API contracts
- Specific interactions

Put each decision under its `D…` ID.

Do NOT include specific file paths or code snippets. They may end up being outdated very quickly.

Exception: if a prototype produced a snippet that encodes a decision more precisely than prose can (state machine, reducer, schema, type shape), inline it within the relevant decision and note briefly that it came from a prototype. Trim to the decision-rich parts, not a working demo, just the important bits.

## Architecture map

The modules the feature touches with their public entries, each planned edge with the rule that allows it,
and the module that owns each new decision. The owner's architecture choices `C1…`, each with its status (`closed` by its `D…`), its answer and its `D…`.

## Risk map

| ID | Risk or assumption | What happens, how often | Status | How |
| --- | --- | --- | --- | --- |
| R1 | … | … | closed | D3; the test that proves it |
| R2 | … | … | accepted | owner, <date>; no code closes it |
| S1 | … | … | verified | <source> |

## Accepted risks

The `accepted` rows of the Risk map, one line each: the `R…` or `S…` ID, the risk or assumption and what happens. Reviewers and evaluators read
this list: no finding asks for code that closes one of them.

## Testing Decisions

A list of testing decisions that were made. Include:

- A description of what makes a good test (only test external behavior, not implementation details)
- Which modules will be tested
- Prior art for the tests (i.e. similar types of tests in the codebase)
- The test of each `closed` risk

## Out of Scope

A description of the things that are out of scope for this spec.

## Further Notes

Any further notes about the feature.

</spec-template>
