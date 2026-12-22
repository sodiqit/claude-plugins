---
name: formal-verification
description: Formal verification of one rule that must never break (money adds up to the cent, a payment is never sent twice, a state machine never enters a forbidden state), by model checking, generated inputs, a proof or a live probe. Use when the user asks to verify or prove something formally, says that a rule must hold whatever happens, or asks for the most dangerous place in a system or a design. In a review or a spec, use it when a change alters how money is computed or moved, how a failed external effect is retried or resumed, how concurrent reads and writes of the same data can interleave, or which state transitions are allowed, and the orders or inputs that matter are too many for example tests. Copy, styling, config, and renaming or moving code without a change in behavior do not need it.
---

# Formal Verification

Try to break one rule, and report exactly what the attempt established.

1. **Fix the rule.** Take the rule and the expected results from the user or the spec: the code is what you are checking. Keep every part of it. When an outcome can be read two ways, ask or state your assumption. Given only an area, or nothing, pick the failure that would cost the most. A suspicion about another rule gets one line in the answer.

2. **Decide whether it is needed.** When a safeguard such as a row lock or a unique constraint already covers every part of the rule, two or three ordinary tests that exercise it are the whole check. If they pass, answer. An existing test counts only for the part of the rule that it asserts.

3. **Search for a break.** Start with ordinary requests, including two that share a key but differ otherwise. Then overlap them, then add faults, within a limit you set. For a formula without state, try its borders instead: equality, one smallest unit to each side, exactly the limit and one unit over.
   - Model the stated rule, not the code; read the source only for which steps happen and in what order. A model translated from the code repeats its errors, and comparing the two then agrees.
   - Run the spec's worked examples through the real code.
   - Check full-size amounts on the real function, with overlapping requests where the amount changes the path.

4. **Break it on purpose.** In scratch, put the same error into the code and the model, where they exist. The check counts only if the rule or a worked example that passed before now fails because of it. Comparing the two proves nothing here.

5. **Confirm on the real thing.** A break is confirmed only from a state that can really occur, through the real entry point or the external contract or sandbox. With a design alone, call it a break in the design. A run that ends well counts only when you saw the intended order and the full length of the fault, and the operation finished.

6. **Leave the project clean.** What stays is an ordinary test for each confirmed break, red until the fix lands. In a review, with a design alone, or when the project's rules or an open decision prevent it, the test goes into the answer. The model and scripts stay in a scratch directory outside it. A scratch copy of a repository leaves out its `.git` file: a package install in the copy can rewrite the git config of the shared repository.

## Answer

About 500 words for the owner. Open with the verdict and label each part of the rule, twice if the model and the real code give different evidence:

- **Breaks**: confirmed as in step 5.
- **Proved**: under the assumptions you name.
- **Searched completely**: every case within the bounds you name; sampled values do not count.
- **No break in samples, tests or probes**: name them.
- **Argued informally**: reasoning only.
- **Unfinished**: including a suspicion under this rule that you could not settle.

Then the rule and its source, the shortest trace of each break, the fix and whether you checked it, the owner's decision, and what was not checked.
