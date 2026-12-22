---
name: formal-verification
description: Formal verification of one rule that must never break (money adds up to the cent, a payment is sent once, a state machine never enters a forbidden state), by model checking, generated inputs, a proof or a live probe. Use when the user asks to verify or prove something formally, says that a rule must hold whatever happens, or asks for the most dangerous place in a system or a design. In a review or a spec, use it when a change alters how money is computed or moved, how a failed external effect is retried or resumed, how two actors write the same state, or which state transitions are allowed, and the orders or inputs that matter are too many for example tests. Copy, styling, config, renames and code moves without a change in behavior do not need it.
---

# Formal verification

Find out whether one rule can break. "It breaks, and here is how" and "it holds, within these bounds" are equally good results, so the check exists to attack the rule, never to turn green.

## 1. Fix the rule

Write the rule in one sentence about an outcome that somebody would notice: money, rows, messages, access. "A seat is never sold to two people" can be false of the code; "a sale runs only when the seat is free" only repeats a guard and passes together with the bug.

- **A rule is given**: use it. When it covers several places ("everything adds up"), check the place where a break costs the most.
- **An area is given**: find the most expensive failure there that the present tests do not reach.
- **Nothing is given**: pick the one most dangerous place in the system, and say why it beat the runner-up.

Name what the rule rests on: the user's words, the spec, the docs, an existing test, a past fix. Ask the user only when two results are both defensible (who gets the rounding cent, whether a late cancellation still counts); the choice of tool is yours. When nobody can answer, check under the assumption you state.

The rule is now frozen. If a later result makes the rule look wrong, changing it needs the same kind of evidence, and the answer says that it changed.

One call checks one rule. List other suspicions in one line each.

## 2. Decide whether a check is needed

Argue from the code, step by step, that the rule holds. The step that hangs on an order of events, on some amount, or on what another system does is the target of the check.

When no step hangs, or a couple of ordinary tests cover every case that matters, say so, name those tests, and stop.

## 3. Choose the method by the question

| The rule can break because of | Method |
|---|---|
| an order of events: races, retries, crashes, late or repeated messages | explore every order. Drive the real code through a controlled scheduler when its steps can be separated; otherwise write a model |
| some amount or input | run the real function on generated inputs, or give its exact arithmetic to a solver |
| a size with no bound: any number of recipients, steps, participants | a proof by induction, checked by a prover or a solver |
| the behavior of a system you do not own | a live probe of that system, in its sandbox. A model or a mock of it only repeats your belief about it |

Take the simplest tool that settles the question; a short exhaustive search in the project's language often does. Start with the smallest setting in which the actors can collide, usually two actors and one item. Give every run, including the check of a proposed fix, a hard limit of about a minute: the number of orders explodes with each actor, and one search without a limit can eat the whole session. When the rule holds, enlarge the setting until a run hits the limit, and report the last size that finished as the bound.

**Mixed questions** (partial refunds in any order, each with its own rounding) need two checks, because no single run covers all orders and all amounts. Write the border between them as one sentence that the order check assumes and the arithmetic check establishes, for example "a refund lowers the open balance by exactly the amount it pays out", and put it in the answer. Rounding, overflow and precision are checked on the real function: a model with small whole numbers says nothing about them.

## 4. Take every step from the source

Each step of a model points to a line of code, or to a decision in the spec when no code exists yet. A step ends where the code lets others run: an await, a commit, an external call. Include the crash after each step, the timeout whose request still arrives, and the error branch. Build from this code, not from the protocol it resembles.

When you wrote a model, run a few real sequences through both the code and the model and compare the states. Where they differ, the model is wrong until shown otherwise.

## 5. Break it on purpose

A pass counts only after the same check has failed. Remove from the code or the model the one thing that protects the rule (the status condition, the idempotency key, the rounding of the remainder) and see the check fail for that reason. Also see that the interesting states were reached: the late message did arrive, the crash did happen. If it still passes, the check is blind; repair it before you believe it.

## 6. Repeat each break on the real code

A counterexample is a suspicion until the real code shows the same wrong outcome. When it does not repeat, find the first step where the code and the model part, correct that step, and run again; deleting the suspicious step from the model also deletes the bug. Without code, walk the counterexample through the spec, decision by decision.

## 7. Leave tests, throw the model away

What stays in the project is an ordinary test per confirmed break, in the project's own test suite; it is red until the fix lands, and the answer says so. A break that comes from another system is tested against a stand-in that repeats what the probe saw, so that the suite never calls the live system. The model, the proof and the scripts live in a scratch directory outside the repository: next time they are rebuilt from the code of that day. In a review, change nothing in the repository and put the test in the answer.

## Answer

Start with whether the rule breaks. Then:

- the rule, and what it rests on;
- each break as numbered steps with the wrong outcome, and whether it was repeated on the real code;
- the bounds: how many actors, events and values, what the check assumed, and how it failed when broken on purpose;
- what was not checked, and the other suspicions.

For a claim about another system, say when and where you probed it.
