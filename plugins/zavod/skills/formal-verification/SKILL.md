---
name: formal-verification
description: Formal verification of one rule that must never break (money adds up to the cent, a payment is never sent twice, a state machine never enters a forbidden state), by model checking, generated inputs, a proof or a live probe. Use when the user asks to verify or prove something formally, says that a rule must hold whatever happens, or asks for the most dangerous place in a system or a design. In a review or a spec, use it when a change alters how money is computed or moved, how a failed external effect is retried or resumed, how concurrent reads and writes of the same data can interleave, or which state transitions are allowed, and the orders or inputs that matter are too many for example tests. Copy, styling, config, renames and code moves without a change in behavior do not need it.
---

# Formal verification

Try to break one rule, and report exactly what the attempt established.

## 1. Fix the rule

Write the rule in one sentence about an outcome that somebody would notice: money, rows, messages, access. "A seat is never sold to two people" can be false of the code; "a sale runs only when the seat is free" only repeats a guard and passes together with the bug.

- **A rule is given**: keep every part of it. "Sent exactly once" also forbids losing the message; if you check only a part, the rule you report is that part.
- **An area is given**: find the most expensive failure there that the present tests do not reach.
- **Nothing is given**: pick the one most dangerous place in the system, and say why it beat the runner-up.

Name what the rule rests on: the user's words, the spec, the docs, a past fix. The expected result comes from there, never from the code under test; a test that computes its expected value with the production helper says nothing about that helper. Ask the user only when two results are both defensible (who gets the rounding cent, whether a late cancellation still counts); when nobody can answer, check under the assumption you state. From here the rule changes only on evidence of the same kind, and the answer says that it changed.

One call checks one rule. List other suspicions in one line each.

## 2. Decide whether a check is needed

Argue from the code or the design, step by step, that the rule holds. The step that hangs on an order of events, on some amount, or on what another system does is the target of the check.

- **No step hangs**: give the argument, call it informal, and stop.
- **A few ordinary tests cover every case that matters**: run them, in scratch if the repository is read-only, and report the result, or say that they were not run. If they pass, stop. If one fails, take that break to step 6.

## 3. Choose the method by the question

| The rule can break because of | Method |
|---|---|
| an order of events: races, retries, crashes, late or repeated messages | explore every order. Drive the real code through a controlled scheduler when its steps can be separated; otherwise write a model |
| some amount or input | run the real function on chosen and generated inputs, or give its exact arithmetic to a solver |
| a size with no bound: any number of recipients, steps, participants | a proof by induction, checked by a prover or a solver |
| the behavior of a system you do not own | a live probe of that system, in its sandbox; a mock only repeats your belief about it. When no probe is permitted, check your side under the documented behavior and report that behavior as unverified |

Take the simplest tool that settles the question; a short exhaustive search in the project's language often does. Choose the domain on purpose and say why it is enough. For orders, start with the smallest setting in which the actors can collide, and enlarge it while a larger one could behave differently. For amounts, work out from the formula where the answer changes (a rounding tie, a limit, zero, the maximum) and include those values; random values usually miss them. Give every run, including the check of a proposed fix, a hard limit of about a minute. Stop when the domain is covered or the limit is reached, and count only the runs that finished.

**Amounts in any order** (partial refunds, each with its own rounding) are checked together when that is feasible: every order, with amounts on both sides of every condition. When you split the check, show how each real amount maps to a modeled case that meets the same guards, allows the same interleavings and has the same effect on the rule, and state the gap that remains. Rounding, overflow and precision are checked on the real function, or on the formula of the spec with exact numbers when no code exists: a model with small whole numbers says nothing about them.

## 4. Take every step from the source

Each step of a model points to a line of code, or to a decision in the spec when no code exists yet. A step ends where others can run: an await, a commit, an external call. Include the crash after each step, the timeout whose request still arrives, and the error branch. Build from this code, not from the protocol it resembles.

When both a model and code exist, run a few sequences through both, in the same forced order, and compare the states.

## 5. Break it on purpose

A pass counts only after the same check has failed. In a scratch copy or in the model, cause a known violation and see the check fail for that reason; for a probe, leave out your own protection, such as the idempotency key. If a second safeguard prevents the violation, disable that one too. If the violation happens and the check still passes, the check is blind: repair it. Also see that the interesting states were reached: the late message did arrive, the crash did happen. This shows that the check can see a break, not that its domain is wide enough.

## 6. Repeat each break on the real code

A counterexample is a suspicion until the real code shows the same wrong outcome. Replay it from a state the system can be in, through an entry point a caller can reach, forcing the same order and faults; a normal run that ends well refutes nothing. Correct the model only where you can show the line it gets wrong. A trace that you cannot replay stays in the answer as unresolved. With a spec alone, walk the trace through its decisions: the break is then in the design.

## 7. Leave tests, throw the model away

What stays in the project is an ordinary test per confirmed break, in the project's own test suite; it is red until the fix lands, and the answer says so. A break that comes from another system is tested against a stand-in that repeats what the probe saw, so that the suite never calls the live system. In a review, or with a spec alone, the repository stays unchanged and the test goes into the answer. The model, the proof and the scripts live in a scratch directory outside the repository, and next time are rebuilt from the code of that day.

## Answer

Lead with the verdict. When parts of the check ended differently, give each part its own, the weakest included:

- **Breaks**: repeated on the real code, or found in the design when there is no code.
- **Proved** under the listed assumptions, one of which is that the model matches the code or the design.
- **Searched completely** within the stated domain: actors, events, values. Values picked by hand stand for the whole range only with the argument that the rest behave the same; without it, the verdict names those values.
- **No break in samples, tests or probes**: which ones, when and where; the rest is unknown.
- **Argued informally**: step 2 ended without a check.
- **Unfinished**: what is missing, such as a search that hit the limit, a probe that was not permitted, a trace that was not replayed.

Then give the rule and what it rests on, each break as numbered steps with the wrong outcome, how each passing check failed when broken on purpose, what was not checked, and the other suspicions.
