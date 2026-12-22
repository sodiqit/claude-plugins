---
name: formal-verification
description: Formal verification of one rule that must never break (money adds up to the cent, a payment is never sent twice, a state machine never enters a forbidden state), by model checking, generated inputs, a proof or a live probe. Use when the user asks to verify or prove something formally, says that a rule must hold whatever happens, or asks for the most dangerous place in a system or a design. In a review or a spec, use it when a change alters how money is computed or moved, how a failed external effect is retried or resumed, how concurrent reads and writes of the same data can interleave, or which state transitions are allowed, and the orders or inputs that matter are too many for example tests. Copy, styling, config, renames and code moves without a change in behavior do not need it.
---

# Formal verification

Try to break one rule, and report exactly what the attempt established.

## 1. Fix the rule

Write the rule in one sentence about an outcome that somebody would notice. "A seat is never sold to two people" is a rule; "a sale runs only when the seat is free" repeats a guard and passes together with the bug.

- **A rule is given**: keep every part of it. "Sent exactly once" also forbids losing the message. If you check only a part, report that part as the rule.
- **An area is given, or nothing**: find the most expensive failure that the present tests do not reach, and say why it beat the runner-up.

Name what the rule rests on: the user's words, the spec, the docs, a past fix. The expected result comes from there, never from the code under test or its helpers. Ask the user only when two results are both defensible (who gets the rounding cent); when nobody can answer, state your assumption. From here the rule changes only on evidence of the same kind, and the answer says so.

One call checks one rule. A suspicion that falls under this rule belongs to the check: replay it, or report it under the verdict as unfinished. Only a suspicion about another rule is "other", and gets one line.

## 2. Decide whether a check is needed

Argue from the code or the design that the rule holds on all three paths of step 4. A step that hangs on an order, an input, a size or another system is the target of the check.

- **No step hangs**: give the argument, call it informal, and stop.
- **A few ordinary tests settle every such step**: run them, in scratch if the repository is read-only, or say that they were not run. If they pass, stop. If one fails, take that break to step 6.

## 3. Choose the method by the question

| The rule can break because of | Method |
|---|---|
| an order of events: races, retries, crashes, late or repeated messages | explore every order: the real code under a controlled scheduler when its steps can be separated, otherwise a model |
| some amount or input | run the real function on chosen and generated inputs, or give its exact arithmetic to a solver |
| a size with no bound: any number of recipients, steps, participants | a proof by induction, checked by a prover or a solver |
| the behavior of a system you do not own | a live probe in its sandbox; a mock only repeats your belief. With no probe permitted, check your side and report the documented behavior as unverified |

A short exhaustive search in the project's language often suffices. Say why your domain is enough. For orders, start with the smallest setting in which the actors can collide, and enlarge it while a larger one could behave differently. For amounts, work out from the formula where the answer changes (a rounding tie, a limit, zero, the maximum) and include those values; random ones usually miss them. Give every search a hard limit of about a minute, and count only finished searches.

**Amounts in any order** are checked together when that is feasible: every order, with amounts on both sides of every condition. When you split the check, show how each real amount maps to a modeled case that meets the same guards, allows the same interleavings and has the same effect on the rule, and state the gap that remains. Rounding, overflow and precision are checked on the real function, or with exact numbers on the spec's formula.

## 4. Take every step from the source

Each step of a model points to a line of code, or to a decision in the spec. A step ends where others can run: an await, a commit, an external call.

Cover three paths, in order:

1. **No faults, one after another**: ordinary requests from two callers, where the second shares an identity with the first (the same key, id or name) and differs in everything else.
2. **No faults, overlapping**: the same requests in every order.
3. **Faults**: the crash after each step, the timeout whose request still arrives, the error branch.

When both a model and code exist, run a few sequences through both in the same order and compare the states.

## 5. Break it on purpose

A pass counts only after the same check has failed. In a scratch copy or the model, cause a known violation and see the check fail for that reason; for a probe, leave out your own protection, such as the idempotency key. If a second safeguard prevents the violation, disable that one too. If the violation happens and the check still passes, repair the check. See that the paths of step 4 were reached.

## 6. Repeat each break on the real code

A counterexample is a suspicion until the real code shows the same wrong outcome. Replay it from a reachable state, through an entry point a caller can use, forcing the same order and faults. A run that ends well refutes nothing until you show that the order was forced, and that the fault took effect at the intended step and lasted as long as it had to. Isolate replays from each other (own database, queue, ports), and give each the time the system's timers need. Correct the model only where you can show the line it gets wrong. With a spec alone, walk the trace through its decisions: the break is then in the design.

Put the fix you recommend through the same check; call any other fix unchecked.

## 7. Leave tests, throw the model away

What stays in the project is an ordinary test per confirmed break, red until the fix lands, and the answer says so. A break that comes from another system is tested against a stand-in that repeats what the probe saw. The project's test rules win: when they do not allow the test, when it waits for the owner's decision, in a review, or with a spec alone, the test goes into the report and the repository stays unchanged. The model and scripts live in a scratch directory outside the repository.

## Answer

Write for the owner, in about 500 words even with several causes:

1. **The verdict.** Parts of the check that ended differently get one line each:
   - **Breaks**: repeated on the real code, or found in the design.
   - **Proved** under the listed assumptions, including that the model matches the code or the design.
   - **Searched completely** within a domain you name in a few words. Name hand-picked values, unless you can argue that the rest behave the same.
   - **No break in samples, tests or probes**: which ones, when and where; the rest is unknown.
   - **Argued informally**, without a check.
   - **Unfinished**: a search that hit the limit, a probe not permitted, a trace or suspicion not replayed.
2. **The rule**, and what it rests on.
3. **The breaks**, grouped by cause, the worst first. Each cause gets its shortest trace in numbered steps, its likelihood in ordinary operation, and any fault you injected by hand.
4. **The recommended fix**, what its check established, and the decision it needs.
5. **What was not checked**, and the other suspicions.

The rest goes into a report file beside the scratch material, linked from the answer: search bounds, state counts, how each passing check failed when broken on purpose, further traces, test code. If the caller names one file for the answer, it starts with the short answer, and the rest follows under a heading.
