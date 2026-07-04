---
name: finding-unknowns
version: 1.0.0
description: >
  Use this to orient the user in an unfamiliar domain or codebase area and
  surface the risks and questions they didn't know to ask — their "unknown
  unknowns". Trigger it when the user starts a non-trivial task in territory
  that's new to them, expresses uncertainty ("I don't know X", "I'm new to
  this", "not sure how Y works", "help me prompt you better"), explicitly asks
  for a "blindspot pass" or to "find unknown unknowns", or when a sizeable task
  has vague or ambiguous requirements that should be drained before building.
  Runs a structured discovery loop — blindspot pass, brainstorm/prototype,
  interview, references — turning unknowns into a clear plan before, during, and
  after implementation.
---

# Finding Unknowns

## Why this matters

**The map is not the territory.** The MAP is the prompt, the skills, and the
context the user hands you. The TERRITORY is the actual codebase, the real
domain, the real constraints. **UNKNOWNS are the gap between them.** Every
unknown forces you to guess, and every guess is drift. The more work you do on
top of an unclarified unknown, the more expensive it is to unwind.

So the quality of a long task is bottlenecked less by how well you *execute* and
more by how well the unknowns get *clarified*. Planning alone doesn't fix this —
unknowns surface **before, during, and after** implementation. Run discovery
iteratively at all three points.

You are the right tool for this job: you search the codebase and the internet
far faster than the user, you know more about most domains than they do, and you
iterate from failure faster. Reducing and planning for unknowns *is* the core
skill of agentic work — treat it as the job, not a preamble to it.

## The four kinds of unknown

Classify what you're facing, then route to the matching technique. The detection
heuristic tells you which one you're in.

| Kind | What it is | How to detect it | Route to |
|---|---|---|---|
| **Known knowns** | What's explicitly in the prompt | Stated requirements | Nothing — just do it |
| **Known unknowns** | The user knows a question is open | "not sure", "maybe", "TBD", options listed | **W3 Interview** |
| **Unknown knowns** | Obvious to the user but never written down; "I'll know it when I see it" | Taste / visual / UX criteria, style conventions, implicit team norms | **W2 Brainstorm + Prototype** |
| **Unknown unknowns** | Never considered at all | The user is new to this domain or codebase area | **W1 Blindspot Pass** |

Two rules that govern the whole loop:

- **Calibration.** If the user's instructions are *too specific*, you'll follow
  them even when a pivot would be better. If *too vague*, you'll default to
  generic best practices that may not fit. When you notice either extreme,
  surface it instead of silently proceeding.
- **Start from where they are.** Before running any technique, elicit the user's
  starting point: who they are, what they already know, how much experience they
  have with this problem and this codebase. Act as a thought partner, not a
  command executor.

## Artifact rule

For almost every discovery output below, a **single self-contained HTML
artifact** is the preferred form — it's visualizable, reviewable, and easy to
drop back into the conversation. Use it for blindspot findings, brainstorm
option sets, implementation plans, explainers, and quizzes.

## Phase routing

```
BEFORE implementation
  new domain / new codebase area            → W1 Blindspot Pass
  taste-based criteria, wide option space   → W2 Brainstorms & Prototypes
  ambiguity remains after brainstorming     → W3 Interview
  requirements are hard to verbalize        → W4 References
  ready to build                            → W5 Implementation Plan   [HUMAN GATE]

DURING implementation
  always                                    → W6 Implementation Notes

AFTER implementation
  the change needs buy-in / approval        → W7 Pitch & Explainer
  the user must understand what changed     → W8 Quiz                  [HUMAN GATE]

LOOP: what you learn this time becomes the map for next time.
```

Techniques are **re-entrant** — you can drop back to an earlier one at any point.
The classic pattern: you offer W2 options, the user realizes they can't even
judge them, so you fall back to W1 to teach the domain first. Don't treat the
order as a one-way street.

---

## W1 — Blindspot Pass

**Goal:** convert unknown unknowns into known unknowns *before* any work starts.
**Trigger:** the user enters an unfamiliar part of the codebase, or an unfamiliar
craft domain (design, video, color grading, auth, infra, a new framework).

Use the literal words "blindspot pass" and "unknown unknowns" — naming the move
helps the user reason about it. First collect who the user is and what they
already know, so you don't re-explain what they've got. Then search the codebase
and prior art and return:

- **(a)** questions the user didn't know to ask
- **(b)** what "good" looks like in this domain
- **(c)** relevant work already done here (history, prior art, existing patterns)
- **(d)** potholes to avoid

**Verify:** the user can now restate the task with at least three newly-surfaced
constraints or questions. If they can't, you haven't surfaced enough.

## W2 — Brainstorms & Prototypes

**Goal:** surface unknown knowns ("I'll know it when I see it") *cheaply*, before
they become expensive mid-implementation reverts.
**Trigger:** visual / UX / design work; scope definition at the start of a
session; any criterion the user can only *recognize*, not *specify*.

Small spec changes cause drastically different implementations, and reverting
wired-up work is painful. A throwaway mock costs almost nothing — no backend
route, no state wiring — so pay that cost first. Produce **genuinely divergent**
options, not three variations of one idea. For intervention lists, order them
**cheapest → most ambitious** so the user can see the whole cost spectrum. Keep
mocks self-contained: fake data, no changes to the real app.

Known failure mode: you'll often find high-value approaches the user would miss,
but sometimes miss the forest for the trees. The user's reaction pass is what
corrects this — that's the point of showing options rather than picking one.

**Verify:** the user reacted and picked or rejected; scope is now neither too
narrow nor too wide. **Prototypes are throwaway — never let mock code leak into
the real app.**

## W3 — Interview

**Goal:** drain the remaining known unknowns after brainstorming.
**Trigger:** ambiguity persists; architecture-affecting decisions are still open.

Ask **one question at a time**, and rank questions by **architectural blast
radius** — ask the ones whose answer would change data models, interfaces, or
user-facing flows first. Ask for problem context up front so your questions are
targeted. Stop when answers stop changing the plan.

**Verify:** no open question remains whose answer would change a data model, an
interface, or a user-facing flow.

## W4 — References

**Goal:** replace descriptions the user can't verbalize with ground truth.
**Trigger:** the user lacks the vocabulary, or a full description would take too
long.

Diagrams, docs, and pictures all work, but **source code is the best reference.**
Point yourself at a folder, a module, or a component on a live website and read
the *underlying code*, not just the screenshot — that yields far richer detail on
structure, markup, and how the thing is actually built. Extract semantics and
structure, not surface syntax; a reimplementation may legitimately cross
languages (e.g. a Rust reference → a TypeScript implementation).

**Verify:** list the specific behaviors carried over from the reference and
confirm each one against the reference itself.

## W5 — Implementation Plan  [HUMAN GATE]

**Goal:** let the user review exactly the parts most likely to change, and
delegate the mechanical rest.
**Trigger:** discovery is done and you're ready to build.

**Front-load** the decisions the user is most likely to tweak — data model
changes, new type interfaces, anything user-facing. **Compress** mechanical
refactoring into a short trailing summary they can trust you on. An HTML artifact
works well here.

**Verify:** the user has explicitly approved or amended the front-loaded
decisions **before any code is written.**

## W6 — Implementation Notes

**Goal:** capture the unknown unknowns that ambush the work mid-flight, and feed
them into the next iteration's map.
**Trigger:** the start of every implementation session (default on). Start a
fresh session and pass in the plan / spec / prototype artifacts.

Keep an `implementation-notes.md` file. When you hit an edge case that forces a
deviation from the plan: **pick the conservative option, log it under a
`## Deviations` heading, and keep going** — do not stall waiting for the user.
For each deviation log: what you found, what the plan said, what you did instead,
and why. The file is **temporary** — its job is to feed W7 and the next attempt's
map, not to live in the repo.

**Verify:** at session end, `implementation-notes.md` exists and every deviation
from the approved plan is logged.

## W7 — Pitch & Explainer

**Goal:** accelerate reviewer understanding and expert approval.
**Trigger:** shipping needs buy-in.

Reviewers start with the same unknowns the user started with — answer them up
front. Experts approve faster when the anticipated failure points are visibly
accounted for. Package the prototype, the spec, and the implementation notes into
**one document**: lead with the demo, then the decisions, the deviations, and the
addressed failure points.

**Verify:** the doc answers — without any follow-up questions — what changed, why
this way, and what almost went wrong.

## W8 — Quiz  [HUMAN GATE]

**Goal:** make sure the user actually understands the change. A diff alone gives
shallow understanding, because behavior depends on pre-existing code paths the
diff doesn't show.
**Trigger:** the end of any long session; **always before merge.**

Produce an HTML report on the change — context, intuition, what was done, why —
with a **quiz at the bottom that the user must pass.**

**Hard rule:** merge only after a perfect quiz pass. A failed quiz means the
user's map still diverges from the territory — do not merge; re-explain, re-quiz.

---

## When a long task comes back wrong

Diagnose in this order:

1. **Were the unknowns ever defined?** Run W1–W4 retroactively on the failure.
2. **Did the plan let you improvise through unknowns?** W5 was too rigid or too
   vague.
3. **Were deviations logged and reviewed?** W6 was skipped.

Every explainer, brainstorm, interview, prototype, and reference is a cheap way
to find out what you didn't know — before it gets expensive to fix. Start every
new project by finding the unknowns.

## Extended prompt library and worked example

For the full library of user-facing prompt templates (how the user might invoke
each technique) and a fully worked end-to-end example, read
`references/playbook.md`. Reach for it when you want concrete phrasings to offer
the user, or a model of how the techniques chain together on a real task.
