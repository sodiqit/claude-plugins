# The feature PR body

The coordinator builds the body at Delivery. The summary worker writes two of its blocks, `Summary` and
`Merge danger`, from the diff. The coordinator writes the others from `state.json` and the reports.

Before you write the body or the worker's two blocks, load the `technical-writing` skill with the Skill
tool (in Codex, invoke `$technical-writing`) and follow its rules for all prose. The visuals stay as this
file shows them.

## The whole body

When the spec is a GitHub issue, the body opens with the closing lines, before every section: `Closes #<spec>`
on the first line, then `Closes #<n>` for each ticket issue, one issue to a line, nothing else on the line.
The tickets do not carry the spec, so the spec has its own line. The place is part of the rule: with the
same references on one line under `## Tickets`, the API listed the links and the Development block of the
spec issue stayed empty; at the top, one to a line, the block showed the PR.

Then the sections, in this order. A section with nothing to say is absent.

1. `**For the owner:**` — one line that counts what the owner must do or decide below: the door, the
   actions before the first release, the decisions, and the number of rule collisions the run settled by itself.
2. `## Summary` — the worker's block, verbatim.
3. `## Tickets` — one line for each ticket: the issue number, the title, the PR and the merge SHA. No
   `Closes` here: the closing lines are at the top.
4. `## Merge danger` — the worker's block, verbatim: one list of the dangers. The manual tail lives here:
   an action of the owner sits in the item of its danger, and an action the profile's manual tail adds
   becomes an item of that list.
5. `## Decisions` — first each `kind: rule` record of `deviations`: the rule, what the plan wanted, what the run
   decided by itself, the option not taken, and "the rule is bypassed" when `bypass` is true. Then each other
   deviation from the plan and each assumption the run made for the owner; a light run says so here.
6. `## Checks` — the SHA, the gate commands, the counts.
7. A section of the project's own, under its own name, for a matter none of the above holds.

**The reader is the owner.** The owner wrote the spec and saw the ticket PRs, but reads this body without
them open, in one pass, and may stop at any line. Every section is written for that reader, the worker's
two blocks included:

- **Gap.** Write what the spec and the ticket PRs do not hold. For what they hold, give the link.
- **Once.** Each thing is told in one place, with all its sides, so the body reads from top to bottom. A
  second place that needs it names the first.
- **Claim first.** One item is one thing. It opens with the claim as a full sentence in bold, so the bold
  sentences alone tell the section. The file:line follows; a reason or a proof follows where the claim
  does not stand without it. A second thing gets its own item:

  ```markdown
  - **The new columns stay until the `down` of the migration runs.** `db/migrations/Migration1.ts:6-9`.
    Run the `down` from a checkout of the merge commit.
  ```

- **Most important first** inside a section.
- A table holds short cells only. A path goes into a list: GitHub does not wrap code inside a table cell.

## The worker's two blocks

The text below is the `pr` skill of mattpocock/skills v1.3.1 (MIT), copied word for word: its Summary
visuals come from Dex Horthy's `show-me`. Only the Evidence section is left out: the executors' reports
already carry the red and green outputs.

Skip all preambles and keep prose brief.

## Summary

Pick the smallest view that makes the key point clear.

- Show logic or an algorithm as pseudocode:

```text
on(save)
  if content is unchanged
    return cached result
  write new content
  return fresh result
```

- Show runtime control flow as a call tree:

```text
submitForm
  createSession
    persistPrompt
    launchAgent
  navigateToSession
```

- Show UI structure as a component tree, including state and module boundaries that matter:

```text
<SessionPage> (apps/example/src/routes/session.tsx)
  useSessionEvents()
  <SessionToolbar>
    <RunSkillButton> (packages/ui)
```

- Show file responsibility or a broad refactor as a shallow file tree:

```text
src/
├── commands/       # parses user actions
├── sessions/       # owns session state
└── transport/      # sends API requests
```

- Show component interaction, control flow, or data flow with Mermaid:

```mermaid
sequenceDiagram
    participant User
    participant UI
    participant Daemon
    User->>UI: choose command
    UI->>Daemon: send expanded prompt
    Daemon-->>UI: stream result
```

- Use `diff` when the point is what changes and the surrounding shape already exists. Match the diff shape to the topic.

For a component change:

```diff
 <SessionPage>
   useSessionEvents()
   <SessionToolbar>
+    <RunSkillButton />
   <SessionTimeline>
+    <SkillResultCard />
```

For a file-layout change:

```diff
 src/
 ├── commands/
+│   └── show-me.ts       # expands the slash command
 ├── sessions/
-└── transport.ts
+└── transport/
+    ├── client.ts
+    └── stream.ts
```

For a call-tree or call-stack change:

```diff
 submitForm
   createSession
     persistPrompt
+    expandSkillMention
     launchAgent
-  navigateToSession
+  navigateToSession
+    subscribeToEvents
```

For a state or control-flow change:

```diff
 on(save)
-  write content
+  if content is unchanged
+    return cached result
+  write new content
+  invalidate cache
```

- Show the whole block when most of it is new, when omitted context would hide ownership or order, or when the user needs a copyable target shape:

```ts
function expandSkill(command: string): string {
  const skillName = command.slice(1);
  return `use the ${skillName} skill`;
}
```

#### Guidance

Place each visual next to the short text it supports. Keep only the calls, files, props, states, and boundaries needed to answer the user's current question or the options to resolve the current discussion point.

You may use one of these, you may use several, it is unlikely you will use all of them. Use your judgement and don't overwhelm the user.

## Merge danger

Describe whether it's a one-way or two-way door. You can walk back through two-way doors, but not one-way doors. A PR that is cheap to roll back is lower risk. Changes that involve destructive actions or hard-to-reverse decisions are one-way doors.

The blast radius is the potential impact or scope of the changes introduced by this PR. Consider all possibilities. Examples are layout shift, breakages for consumers, mobile responsiveness, etc.
