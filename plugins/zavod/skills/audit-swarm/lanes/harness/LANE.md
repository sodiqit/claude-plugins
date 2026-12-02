# Lane: harness

## Method

Anthropic `defending-code-reference-harness`, at `~/projects/defending-code-reference-harness/`. The method
is three of its skills, in this order. Read each `SKILL.md` when you reach it and follow it. On method
(briefs, bars, scoring, votes, output shapes) the method wins.

1. `.claude/skills/threat-model/SKILL.md` in `bootstrap` mode.
2. `.claude/skills/vuln-scan/SKILL.md`, with `--focus` set to focus areas that lie inside the scope.
3. `.claude/skills/triage/SKILL.md` with `--auto` on `VULN-FINDINGS.json`.

Out of this lane: `patch`, `verify`, `dnr-*`, `quickstart`, `customize` and the autonomous ASAN pipeline.

### Paths

The skills write into their target directory and into `./`. Make a writable work copy:

1. `cp -R <target> <lane_dir>/target && chmod -R u+w <lane_dir>/target`. This copy is the method's
   `<target-dir>` and `--repo`. Cite paths relative to it; they equal the snapshot paths.
2. The method's `./` is `<lane_dir>`: `TRIAGE.json`, `TRIAGE.md` and `.triage-state/` go there, with
   absolute paths.
3. Run the checkpoint helper by its absolute path:
   `python3 ~/projects/defending-code-reference-harness/.claude/skills/_lib/checkpoint.py <cmd> <lane_dir>/.triage-state ...`.
4. When the work is done, move `THREAT_MODEL.md`, `VULN-FINDINGS.json` and `VULN-FINDINGS.md` from the copy
   to `<lane_dir>`. Leave `<lane_dir>/target` in place; the owner removes work copies.

The threat model reads the scope and what the scope calls; it does not model the whole repository.

`plain` mode ends here: run the three skills with your native subagents.

## Delegation in `swarm` mode

Through `../../references/dispatch.md`. Other subagent steps of the method (vuln-scan confidence pass,
triage semantic dedupe, triage ranking) stay native subagents of the lead.

| Method step                   | Workers                                                    | Result file              |
| ----------------------------- | ---------------------------------------------------------- | ------------------------ |
| vuln-scan review, each focus  | two: `opus` and `sol`, the same review brief               | `<scratch>/result.md`    |
| triage Phase 3 verifier votes | one worker for each vote: vote 1 `opus`, 2 `sol`, 3 `astra`| `<scratch>/result.md`    |

- **Review**: the brief is the method's review brief, verbatim, with the focus area filled. The result is
  the method's `<finding>` blocks. Both workers' findings go to collation; the method's light dedupe joins
  the same `file:line` and category.
- **Votes**: `--votes 3`. Vote worker `k` gets every candidate, up to 5 candidates for each worker (more
  candidates: more workers of the same model). For each candidate the brief holds the method's verifier
  prompt verbatim; the result holds the method's VERDICT block for each candidate id. Tally as the method
  says.
- **Attribution**: `attribution.json` keys are the `TRIAGE.json` ids. `found_by` is the models of the
  reviewers that reported the finding (both when the dedupe joined them); `verified_by` is the models of the
  votes.
