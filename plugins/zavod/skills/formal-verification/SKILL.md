---
name: formal-verification
description: Formal verification of one rule that must never break (money adds up to the cent, a payment is never sent twice, a state machine never enters a forbidden state), by model checking, generated inputs, a proof or a live probe. Use when the user asks to verify or prove something formally, says that a rule must hold whatever happens, or asks for the most dangerous place in a system or a design. In a review or a spec, use it when a change alters how money is computed or moved, how a failed external effect is retried or resumed, how concurrent reads and writes of the same data can interleave, or which state transitions are allowed, and the orders or inputs that matter are too many for example tests. Copy, styling, config, and renaming or moving code without a change in behavior do not need it.
---

# Formal Verification

Try to break one rule, and report exactly what the attempt established.

1. **Fix the rule.** Take the rule and the expected results from the user or the spec: the code is what you are checking. Keep every part of the rule. Given only an area, or nothing, pick the failure that would cost the most. A suspicion about another rule gets one line in the answer.

2. **Decide whether it is needed.** When a safeguard such as a row lock or a unique constraint already covers every part of the rule, two or three ordinary tests that exercise it are the whole check. If they pass, answer. An existing test counts only for the part of the rule that it asserts.

3. **Search for a break.** Start with ordinary requests, including two that share a key but differ otherwise. Then overlap them, then add faults. For a formula without state, try its borders instead: equality, one smallest unit to each side, exactly the limit and one unit over.
   - Take the model and the expected values from the spec; read the source only for which steps happen and in what order. A model translated from the code repeats its errors, and comparing the two then agrees.
   - Run the spec's worked examples through the real code.
   - Check real amounts on the real function: model checkers with bounded integers cannot hold token amounts with 18 decimals.

4. **Break it on purpose.** Put the same error into the code and the model, if there is one. The check counts only if the rule or a worked example then fails: comparing the two agrees, and an error put into the code alone shows only that they differ.

5. **Confirm on the real thing.** A break is confirmed only on the real code, or on the real external contract or sandbox. With a design alone, call it a break in the design. A run that ends well refutes nothing until you show that the fault took effect and the run reached its end.

6. **Leave the project clean.** What stays is an ordinary test for each confirmed break, red until the fix lands. If the project's rules forbid that test, or it waits for a decision, it goes into the answer. The model and scripts stay in a scratch directory outside it. A scratch copy of a repository leaves out its `.git` file: a package install in the copy can rewrite the git config of the shared repository.

## Answer

About 500 words for the owner. Open with the verdict and label each part of the rule, twice if the model and the real code give different evidence:

- **Breaks**: confirmed as in step 5.
- **Proved**: under the assumptions you name.
- **Searched completely**: every case within the bounds you name.
- **No break in samples, tests or probes**: name them.
- **Argued informally**: reasoning only.
- **Unfinished**: including a suspicion under this rule that you could not settle.

Then the rule and its source, the shortest trace of each break, the fix and whether you checked it, the owner's decision, and what was not checked.
