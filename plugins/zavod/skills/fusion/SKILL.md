---
name: fusion
description: >-
  Multi-agent deliberation through Orca: the same question goes to a panel of different coding agents
  (Claude, Codex, Grok, …) as supervised Orca workers, each answers independently with its own tools,
  then the answers are compared — consensus, contradictions, partial coverage, unique insights, blind
  spots — and one final answer is written from that comparison. Use it when the user says "fusion",
  "/fusion", "консилиум", "спроси несколько моделей", "собери панель", "second opinion from other
  models", "что скажут codex и grok", or asks to cross-check a research question, an architecture
  decision, a plan or a review with several agents. It costs several full agent runs and minutes of
  wall clock, so do not reach for it on routine questions unless the user asked for a panel.
  `/fusion <question> [--panel <a,b,c>] [--judge self|<agent>] [--budget <minutes>]`.
---

# fusion — a panel of agents, one compared answer

The same shape as OpenRouter Fusion, built on Orca workers instead of API calls: a **panel** answers in
parallel, a **judge** compares the answers, and the final answer is written from the comparison. You are
the **coordinator**: you write the brief, start the panel, wait, judge, and answer.

The value is in the disagreement. One model follows one reasoning path and one choice of sources; three
different vendors rarely make the same mistake. So the panel must be independent, the brief identical for
everyone, and the judge must compare rather than average.

```text
/fusion <question> [--panel <a,b,c>] [--judge self|<agent>] [--budget <minutes>]
```

- `<question>` — what the panel answers. It may point at files, a diff or a URL to read.
- `--panel` — 2–5 members, each `agent[:model[:effort]]`. Default: `claude:opus:high,codex:latest,grok`.
  Different vendors beat different sizes of one vendor; the same agent twice is allowed only with
  different models. `model` and `effort` work for the agents `orca orchestration worker-start --help`
  lists as supporting them (Claude and Codex among them); every other agent runs on the model from its
  own config, so give it no model. For Claude and Codex the model part never carries a version number:
  it is `latest` (the `isDefault: true` model), a Codex family name (`sol`, `astra`, `luna`, `terra`: the
  highest `gpt-<version>-<family>`) or a Claude alias (`opus`, `sonnet`, `haiku`, `fable`: its
  `resolvedModel`), resolved once before the first start in `orca agent models --agent <agent>
  --worktree current --json` (`result.models[]`). A Claude or Codex member that names no model is
  `latest`. A model id the user names in the call is passed as written. `orca agent models` failing, or a
  model part that does not resolve, is reported, and no member starts.
- `--judge` — `self` (default): you compare and write the final answer. `<agent>`: a fresh worker
  writes the comparison and you write the final answer from it. Take a separate judge when you already
  hold a strong opinion from the conversation, or when the reports are too long for your context.
- `--budget` — minutes to wait for the panel. Default 20.

Fusion answers; it does not edit. Panelists work read-only. A task that needs code written is not a
fusion task — run the panel on the design question, then implement its answer yourself.

## Step 0 — Orca guides first

`orca skills get orca-cli` and `orca skills get orchestration`, then `orca status --json`. The guides own
the flags, the worker preamble, the wake and mail model, liveness and cleanup; this skill only says what
to run in which order. Written for Orca 1.4.258 or later (`orca --version`); below that, say so and stop. No runtime — say so and stop; do not fall back to another subagent tool, the user asked
for other vendors' models and a Claude subagent is not one.

## Step 1 — the run directory and the brief

Everything the run writes lives outside the repository, so nothing dirties the tree:

```text
~/.fusion/<YYYYMMDD-HHMM>-<slug>/
  briefs/<member>.md  the brief, one copy per panelist — identical except for the report path
  reports/<member>.md one per panelist (member = agent, or agent-model when an agent repeats)
  analysis.md         the comparison
  final.md            the answer given to the user
```

Write the briefs before any worker starts. A panelist has a fresh context: it has not seen this
conversation, so everything it needs is in the brief or reachable from a path in it. Fill the template;
keep the user's question verbatim — a paraphrase answers your reading of the question, and then the whole
panel inherits one bias.

Before you write a brief (a panelist's or the judge's), load the `writing-for-agents` skill with the Skill
tool (in Codex, invoke `$writing-for-agents`) and write it by that skill. The template stays as it is; the
skill covers the text you write into it.

```
You are one of several independent experts asked the same question. Answer it yourself, from your own
research. Do not look for the other experts' answers.

QUESTION (verbatim):
  <the user's question>

CONTEXT (facts the question depends on; each with its source):
  - <fact, constraint, decision already taken — or "none">
MATERIAL TO READ (read-only):
  - <absolute paths, URLs — or "none">

WHERE YOU LOOK FIRST: <the member's lens, from the table below>

HOW TO WORK:
  - Read-only: change nothing in the repository. The one file you write is the report below.
  - Use your own search and file tools.
  - A number, a version, a default, a quote — only with a source you opened. No source: say "not verified".
  - Do the work yourself: no subagents, no Orca workers, no fusion. The panel is one level deep.
  - A question only the asker can answer: do not stop. State the assumption you took and go on.

REPORT — write it to exactly this path: <absolute report path>
  first line: STATUS: ANSWERED | COULD-NOT-ANSWER
  ## Answer            — the direct answer, first sentence first; your recommendation when one is asked.
  ## Claims            — the claims the answer rests on, one per line:
                         `- <claim> — <verified | inferred | not verified> — <source: URL or file:line>`
  ## Risks and unknowns — what could make this answer wrong; what you did not check.
  last line: === END ===
Then send the preamble's worker_done with --report-path <absolute report path>: `--outcome succeeded`
for ANSWERED, `--outcome failed` for COULD-NOT-ANSWER. Your message: the status and the path, nothing else.
```

The `Claims` section is what makes the comparison cheap: the judge lines up claims, not prose.

The question, the context and the material are identical for every member; only the lens and the report
path differ. Do not tell a panelist who else is on the panel, and do not put your own answer or
hypothesis into it — an agent handed a hypothesis returns it confirmed.

### Lenses — where each member digs

Same question, different source pools: members that read the same three pages make the same mistake
together, so each one starts where it is strongest.

| Member | Lens (goes into `WHERE YOU LOOK FIRST`) |
| --- | --- |
| `claude` | Primary sources: official docs, specs, source code, changelogs, schemas. The web beyond them only to fill a gap. |
| `codex` | Primary sources and the code itself: repositories, issues, pull requests, the files named in MATERIAL. Run a command when that settles a claim. |
| `grok` | X first: what practitioners, maintainers and the project's own accounts posted — recent posts, threads, replies, with links and dates. This is most of your research. The web second and briefly, to check what X claims against a primary source. |
| any other agent | Primary sources, as `claude`. |

An X post is testimony, not proof: the Grok brief asks it to mark such claims `X: <post URL>, <date>` and
to say whether a primary source confirms them. The lens is a starting point, not a fence — a member that
finds the answer elsewhere reports it.

A question with nothing outside to look up (a local file, a diff, a plan to critique) has no use for a
lens: write "the material above" for every member, and Grok answers as an ordinary expert.

## Step 2 — start the panel

One Run, then one `worker-start` per member, all before the first wait. Workers stay in the current
worktree (they only read):

```text
orca orchestration run-create --objective "fusion: <question, one line>" --json
orca orchestration worker-start --spec-file <member brief path> --task-title "fusion · <member>" \
  --worktree current --agent <agent> [--model <actual id> [--effort <level>]] --json
```

Record each member's dispatch id (`result.dispatchId`) from the receipt. A receipt with `ok: false`, or
with a `failedStage`, is a failed start and is not relaunched: read `failedStage`, `lastError` and
`residualResources`, follow its `nextCommands`, and count the member as failed.

**Preflight, about 30 seconds after the last start.** A receipt with `state: ready` proves the prompt was
typed, not that the agent is working. An agent stopped by a usage limit, a login screen or a trust prompt
sits in a terminal Orca still reports as `live`, and it will never send `worker_done` — without this
check you wait out the whole budget for it. Read each member's screen once:

```text
orca orchestration worker-read --dispatch <id> --source terminal --limit 40 --json
```

A screen that shows a blocking prompt and no work on the task ("You hit your weekly limit", a sign-in
request) is the positive proof the orchestration guide asks for: `worker-stop --dispatch <id>`, and the
member is `failed (<the prompt's text>)`. Do not answer the prompt for the agent and do not retry it —
buying credits or logging in is the user's call. A worker with no terminal is skipped here.

Fewer than two members working after the preflight — there is no panel: tell the user which agents
failed and why, and stop; answering alone and calling it fusion would be a lie. Two left out of three is
still a panel: go on, and say in the final answer that it was two.

## Step 3 — wait

End the turn with one status line: Orca wakes you when a member reports, asks or stops. Waiting is the
end of the turn — no `check --wait`, no polling. `check` hands the mail to whoever runs it and marks it
handled at once, with no ack and no second delivery, so it is run by you, once per wake.

Before ending the turn, arm one reserve timer for the budget, so that a panel that never reports still
gets you back. It types a line into your own terminal and reads no mail:

```text
nohup bash -c 'sleep <budget seconds>; exec orca terminal send --terminal "$0" --text "FUSION BUDGET: the wait is over, go on with the reports that are in" --enter' "$ORCA_TERMINAL_HANDLE" >/dev/null 2>&1 &
```

On a wake, a message arrives whole in your chat, or the wake names a `check` command — then run
`orca orchestration check --json`. Handle every message of the batch:

- `worker_done` — read the report file. Complete (STATUS first, `=== END ===` last) — release the
  worker (`worker-release --dispatch <id>`). Missing or unterminated — one follow-up
  (`orca orchestration send --to dispatch:<id> --subject "report missing" --body "write <path> now" --json`).
  That `send` creates a new Dispatch: take its `dispatchId` from the receipt, the answer is its
  `worker_done`. Still nothing — take the answer from
  `orca orchestration worker-read --dispatch <id> --json`, mark the member `degraded`, release.
- `question` — `orca orchestration reply --id <message id> --body "decide yourself and state it"`.
  Do not feed one panelist a fact the others did not get.
- `escalation` with `payload.stopReason` — the member ended its turn without `worker_done`. `finished`,
  `errored` or `needs-input`: one `send` asking for the report; a second stop is `failed`. `exited` or
  `lost`: `failed`.
- `escalation` with `payload.approval` — a permission prompt: `orca orchestration deny --dispatch <id>
  --prompt <the approval id> --reason "read-only task: answer without it"`.
- any other `escalation` — the member is failed; read why, release.

Members still out — end the turn again; the timer stays armed. On `FUSION BUDGET` with at least two
reports in, go on to Step 4 with what you have and leave the straggler running: only positive proof that
an agent exited authorizes `worker-stop`, and silence is not proof. After the final answer, look at the
straggler once (`worker-show --dispatch <id> --json`); if it has settled, read its report, say in one
line whether it changes the answer, and release it. If it has not, name it in your last message with its
dispatch id and its `liveness` and `activity`, and let the user decide.

Fewer than two reports when the budget ends — arm the timer for ten more minutes and end the turn; say
so in a status line.

## Step 4 — judge: compare, do not merge

Read every report whole. Write `analysis.md` with exactly these sections:

```
## Consensus          claims all or most members state — higher confidence, not proof
## Contradictions     where members disagree: the claim, who says what, each side's source
## Partial coverage   what only some members addressed
## Unique insights    a point one member raised that the others missed
## Blind spots        what the question needed and nobody addressed
## Members            <member> — ANSWERED | COULD-NOT-ANSWER | degraded | failed (<reason>) | timed out
```

What makes this a judgement and not a vote:

- **Consensus is not truth.** Three agents repeating one unsourced claim are one unsourced claim.
  Weigh the source, not the head count. A claim resting on X posts alone is what people report, not what
  the docs promise: it enters the answer as "reported on X", and it outranks the docs only when it is
  recent, first-hand and about behaviour the docs cannot show (an outage, a silent change, a real bill). A consensus claim marked `not verified` by everyone goes into
  the final answer as unverified.
- **A contradiction is the most valuable line in the file.** Resolve it when the proof is cheap: open
  the cited source, read the file, run the command. Record what you checked and what it showed. When it
  is not cheap, the final answer names both positions and what would settle it — it does not pick the
  majority.
- **A unique insight is kept, not outvoted.** Check it the same way; one member being right alone is
  exactly the case fusion exists for.
- **Blind spots are yours to find.** Reread the question after the reports: what did it ask that nobody
  answered?

With `--judge <agent>`: start one more worker with a brief that holds the question, the report paths and
the section list above, asks for `analysis.md` at its path, and forbids writing a final answer. You
still verify its contradictions before answering.

## Step 5 — the final answer

Write `final.md` and give the same text to the user, in the user's language:

1. **The answer** — first sentence first, as if one expert wrote it. No "the panel says".
2. **Where the panel disagreed** — each contradiction in one line: the positions, which one you took and
   the check that decided it; or "unresolved" with what would settle it. Omit the section when there was
   none.
3. **Not verified** — claims the answer leans on that no member and no check confirmed.
4. **Panel** — one line: members and their status, the run directory path.

Keep sources next to the claims they support. Do not pad: a fusion answer is not longer than a good
single answer, it is better checked.

## Step 6 — cleanup

Every settled worker is released as soon as its report is read; none is reused.
`orca orchestration worker-list --run <run id> --terminal-state reclaimable --json` must return none
before the turn ends. The run directory stays: it is the record of who said what.
