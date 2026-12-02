---
name: interactive-diagram
description: "Every diagram, graph, scheme or schematic, in the paper house style (warm paper, inked boxes, hatching, teal for new). Two renderers. Explorable HTML: click a node to see what it touches, trace a route, light up upstream or downstream, filter, search, zoom, export PNG/SVG/WebM; types: architecture, workflow, sequence, dataflow, lifecycle/state, ERD, class, tree, timeline, waterfall. Paper page: hand-composed sketches, beat-timed SVG animation, statecharts with bug paths, money ledgers and balance invariants, Mermaid as static SVG, blueprint and pstack looks. Use whenever the user asks for a diagram, scheme, graph, statechart or visual plan; a map of a codebase, service or infrastructure, a database schema, an API call chain, a pipeline or request trace, anything over a dozen nodes; when a skill emits a graph page; when the user says interactive, clickable, explorable, «схема», «интерактивная», «кликабельная», «карта системы», «схема БД», «как устроен этот репозиторий», or hands over Mermaid."
license: Apache-2.0
---

# Interactive diagram

One skill, two renderers, both in the paper house style. Pick the renderer first.

## Pick the renderer

Pick by what the reader does with the picture:

- **Explorable HTML**, everything below this section. A local copy of [Archify](https://github.com/tt-a1i/archify) with the paper house style as its default look: you write a JSON candidate that states the nodes, relationships and meaning; the renderer lays it out, checks it in a real browser, and writes one self-contained HTML file with the viewer inside. You never write SVG or HTML by hand. Use it when the diagram is something to explore rather than read once. A map of a real codebase, service or infrastructure, a database schema, an API call chain, a pipeline, a request trace, anything with more than about a dozen nodes, a step-by-step scenario on an Architecture map, or a static SVG export of such a diagram for a README.
- **Paper page**, [Paper renderer](references/paper-renderer.md): a picture read once, composed by hand with the helpers of `paper/paper.mjs`. A small sketch or visual plan (layers, phases, lanes with money arrows), a timed animation that plays once and stops on the still frame, a state machine drawn from a model with its bug paths (`statechart`), where money sits and why a balance invariant holds (`ledger`), Mermaid rendered to a static SVG through Pele (journeys, decision trees, timelines), and the `blueprint` and `pstack` looks. There you write a generator script that places the figures by hand. Read that file and follow it; the rest of this file does not apply to it.

When a skill asks for a graph page without naming a renderer, use the paper page.

`UPSTREAM.md` records the upstream commit and the local patches. Read it only when changing the skill itself.

## Paths

`CLI` below stands for `bin/archify.mjs` in this skill's directory, as an absolute path: `${CLAUDE_SKILL_DIR}/bin/archify.mjs`, or, where that variable is not substituted (Codex), `~/.agents/skills/interactive-diagram/bin/archify.mjs`. Schema, example and reference paths in this file are relative to the same directory. The references write commands as `node bin/archify.mjs ...` or `node archify/bin/archify.mjs ...`; substitute the absolute path there too. Input and output paths on the command line resolve from your working directory.

Give each new diagram its own folder `.archify/<type>-<slug>-<YYYYMMDD-HHMMSS>/` in the working directory (local time, chosen once), unless the user names another place. Keep `candidate.json` and `<slug>.html` there and reuse the folder for repairs; `meta.output` is relative to the working directory. In a git repository, check that `.archify/` is ignored; if no rule covers it, append `.archify/` to the exclude file that `git rev-parse --git-path info/exclude` prints (in a linked worktree `.git` is a file), which stays local and uncommitted.

## Authoring

1. **Pick the type** from the question with the router below. When two types fit, run `node CLI guide "<scenario>" --json`.
2. **Read before writing**, in one bounded batch: [Authoring defaults](references/authoring-defaults.md), the type's example, the type's schema and `schemas/common.schema.json`. The examples are minimal (the Architecture ones carry no `meta.locale`, `meta.legend`, `icon`, `sources` or `meta.repository`), so read the schema definition before using any field, enum or constrained text you have not seen in the example. The schemas give shape, not meaning. The type's renderer notes, `renderers/<type>/README.md`, say what each field states, how the layout follows from it and which diagnostics exist: read its `## Input` section with the schema, and the rest when a field's effect or a diagnostic is unclear. Architecture has no such file; its rules are in Authoring defaults and the [Authoring contract](references/authoring-contract.md). Examples teach shape, not facts: use fresh IDs, wording and layout. Skip `doctor`, help output and trial renders; go straight to the candidate.
3. **For a real codebase**, read [Repository authoring](references/repository-authoring.md) while tracing the behaviour. Every key node cites the file it was read from, and the candidate freezes the commit. A diagram of code you did not read is a guess that looks verified.
4. **Write the complete candidate in one pass.** Show the main journey and the branches that change behaviour; keep control roles, conditions, protocols and relationship direction. No count of nodes, relationships or cards is a target. A new Architecture takes top-level `"layout": {"mode": "auto"}` and no `pos`, `row`, `col`, `size` or `meta.viewBox`: the renderer places the cards from their relationships, sizes them from their text and fits the canvas (it works best up to about 24 cards). Place nodes yourself only when the user supplied a layout or a measured defect needs it, by their connections first (Authoring defaults explains how); a `pos` you write stays fixed in auto mode. Use automatic routes; pin a route only to repair a measured defect.
5. **Finalize.** One command runs schema validation, atomic delivery, a strict static check and a real-browser check:

   ```bash
   node CLI finalize <type> <candidate.json> <output.html> --quality showcase --json
   ```

   `<output.html>` is the same file `meta.output` names; the command-line path is the one written. Add `--repo-root <repo-root>` for a repository-backed candidate. Write `meta.quality_profile` in the candidate and pass the matching `--quality` (`showcase` by default; `standard` for a deliberately dense map such as an ERD over about 8 tables or 50 columns).
6. **A non-zero exit is never success.** Read the compact stdout, then [repair the failed gate](references/delivery-contract.md#failed-finalize-and-candidate-repair), within its repair limit, and rerun the same complete command. Keep the requested meaning and the source evidence while repairing. Tangled Architecture routes: [Architecture layout repair](references/architecture-layout-repair.md). Measured field or geometry failures: [Authoring contract](references/authoring-contract.md). The references suggest `validate --layout-json` for measurements; it exists for Architecture and Workflow only, so in the other types work from the diagnostic and a trial `validate`. Once a run has reached `browser-check`, the output path owns that evidence, so every later run, a repair or a content fix after a pass, takes `--out-dir <folder>/review-<n>`: the HTML is rewritten at the same output path and only the receipts go to the new folder.

When the user hands over a finished candidate, run `finalize` on it first and repair only what fails.

## Type router

| Type | Use for | Schema | Example |
|---|---|---|---|
| `architecture` | Components, services, boundaries, infrastructure; what something is made of | `schemas/architecture.schema.json` | `examples/web-app.architecture.json`; deployment topology: `examples/production-deployment.architecture.json` |
| `workflow` | Processes, approval gates, tool calls, runbooks, CI/CD, step-by-step plans | `schemas/workflow.schema.json` | `examples/agent-tool-call.workflow.json` |
| `sequence` | API call chains, request lifecycles, async traces, back-and-forth between parties | `schemas/sequence.schema.json` | `examples/cache-miss-request.sequence.json` |
| `dataflow` | Pipelines, ETL, lineage, consumers; where money or documents go | `schemas/dataflow.schema.json` | `examples/product-analytics.dataflow.json` |
| `lifecycle` | States and transitions, retries, waiting and terminal states | `schemas/lifecycle.schema.json` | `examples/deployment-release.lifecycle.json` |
| `erd` | Tables, columns, primary/foreign/unique keys, cardinality | `schemas/erd.schema.json` | `examples/orders.erd.json` |
| `class` | Classes, interfaces, selected members, inheritance and composition | `schemas/class.schema.json` | `examples/payments.class.json` |
| `tree` | Single-parent containment: repository or module trees, feature breakdowns | `schemas/tree.schema.json` | `examples/payment-platform.tree.json` |
| `timeline` | When things happened: incidents, release histories, events on a proportional clock | `schemas/timeline.schema.json` | `examples/payment-incident.timeline.json` |
| `waterfall` | Where the time went: span durations, overlap and nesting on one time axis | `schemas/waterfall.schema.json` | `examples/checkout-request.waterfall.json` |

Mermaid input is read for topology and meaning, then authored as fresh JSON: `flowchart`/`graph` → `workflow` (or `architecture` for a component map), `sequenceDiagram` → `sequence`, `stateDiagram` → `lifecycle`, `erDiagram` → `erd`, `classDiagram` → `class`. Mermaid styling is dropped. In a `stateDiagram`, `[*] --> X` makes `X` the first `mainPath` state; the initial marker carries no text, so a label on that line becomes the `sublabel` of `X`.

Architecture: the seven component types are named for infrastructure (`frontend`, `backend`, `database`, ...) and the automatic legend prints those names. For any other subject, such as a map of files or teams, give each role one type for its colour, rename it for the reader with `meta.legend.entries.<type>.label`, and set `icon` where the default corner symbol would mislead. A connection `variant` changes the line (`emphasis` is the accented main path, `security` red dashed, `dashed` violet dashed) and the legend has no entry for line styles, so a card says what each one means in this diagram. A hub that touches most of the map (a validator, a gateway) reads best as a tall or wide bar along the column or row it serves: each relationship then leaves it straight.

ERD is table-first: every physical column stays in `entities[].attributes` with its SQL type and key roles (a junction column is `["pk", "fk"]`, and each `fk` names its `references`). A relationship runs from the child table (`from`, usually `many`) to the parent (`to`, `one`); `fromOptional`/`toOptional` lower that end's minimum to zero. Leave `identifying` out when the foreign key is part of the child's primary key (solid line) and set `identifying: false` otherwise (dashed line). Three facts have no field and go into a card: what the dashed line means (the legend has no entry for it), which columns are nullable, and which columns form one composite `UNIQUE` or primary key (`key` is per column, so a composite constraint draws as separate badges). Group tables into functional domains with a `tag` and give each domain one solid rectangle of grid cells, preferably one domain per column. On a grid ERD with an automatic canvas and routes, leave out `layout.entityW` and entity `width`: tables then fit their field text.

Lifecycle: transitions on `mainPath` are drawn as bold accent lines without a `variant` (teal in the paper style), every other transition as a thin dark line, and `variant: "security"` as a red dashed line, which suits failure and regression exits. The legend keys state kinds only, so a card says what the line styles mean. Two self-transitions on one state (an ok loop and a fail loop, common in Mermaid input) draw as nested arcs 24px apart with no placement control. Give neither a `note`, list the short one first and keep its label to about ten characters; the second can carry a full phrase. `lifecycle/label-unplaced` on a self-loop means this budget, whatever its suggested fix says: shorten the label it names to ten characters and move the wording to the other loop, the state's `sublabel` or a card.

For an everyday subject (a trip plan, a household process), keep the same types and name things for the reader with everyday `icon` values and `meta.legend` labels. Ask for missing personal facts instead of inventing dates, amounts or rules.

## Look and language

- **Style.** Omit `meta.visual_preset`: the diagram opens in the paper house style, in light or dark by the reader's system setting. Set `classic`, `signal-flow` or `blueprint` only when the user asks for that look; the reader can switch styles in the viewer either way. Several examples pin a preset of their own; do not copy that field.
- **Inside plannotator.** When the page will be reviewed in `plannotator annotate` (a spec review with diagrams beside the Markdown), add `--style plannotator` to `finalize` (or set `ARCHIFY_STYLE=plannotator`). The page then wears plannotator's colors, borders and radii and keeps Archify's fonts; inside plannotator it follows plannotator's live theme (light, dark or a custom one), opened on its own it follows the system. The viewer's style picker is hidden in this style. Every other diagram stays in the paper style: leave the flag out. Details: `UPSTREAM.md`, Plannotator style.
- **Retired field.** `meta.views` still validates and the ERD examples carry it, but the renderer ignores it: nothing from it reaches the page. Leave it out and put that guidance into cards.
- **Language.** Author every reader-facing string in the user's language and set `meta.locale` to match. `ru`, `en`, `zh-CN`, `zh-TW`, `es`, `ko` and `ar` translate the viewer's own interface too. Keep product names, identifiers, commands, protocols and API paths as they are.
- **Label budgets.** Text is measured, not wrapped, and Cyrillic runs wider than the English in the examples. In an auto Architecture the renderer sizes the cards; when you place and size boxes yourself, give labelled gaps and node widths the room the [layout budgets](references/authoring-defaults.md#layout-and-routing) ask for. In the other types the renderer sizes things: leave out the widths and gaps an example sets, and widen only what a `finalize` diagnostic names. Either way, long explanation belongs in a card, not a label.
- **Reading depth.** The page opens at 100%, where the viewer hides fine detail: a node's `tag`, and a Lifecycle `step` or transition `note`. They appear at 175% zoom or when the reader hovers, focuses or routes through the element. What must be seen at first glance goes into `label`, `sublabel` or a card.
- **Motion** is on by default; omit `meta.animation`.

## After a passing finalize

A passing receipt proves the four automated gates, not that the picture reads well. Then:

- If a passing Architecture receipt reports `visualReviewRecommendation.signals.resolvedCrossovers`, apply its hints once, moving only node positions and sizes, and rerun with `--out-dir <folder>/review-2`. Keep the better of the two results; do not start a second placement round. Hints about extra bends alone are optional. [Delivery contract](references/delivery-contract.md) has the exact rules, and the Sequence width review for `layoutReviewRecommendation`. In the types that place and route for you, a recommendation marked "Advisory only" (for example `routesOverSuggestedStretch` on Lifecycle self-loops) needs no repair.
- Look at the result when the user asked for a visual check, when the diagram is dense, or when labels are in a non-Latin script: run `node CLI visual-check <output.html> --summary --require-provenance --out-dir <dir>` and read the captures it lists. Evidence belongs to exact HTML bytes, so `<dir>` is `<folder>/visual-check` after a first finalize and the same `<folder>/review-<n>` after a rerun. They show the first viewport only, so the cards below the diagram are not in them. Say "visually checked" only for what you have seen.
- Open the file for the user (`open <output.html>` on macOS) unless they asked only for the file.

For a project README, deliver a static SVG unless the user asks for the interactive page: `node <skill>/bin/export-svg.mjs <diagram.html> <image.svg> [auto|light|dark]` (needs Chrome), then a Markdown image with a one-line caption.

Read [Viewer runtime](references/viewer-runtime.md) only when the user asks for a deep link to a focused node or route, presentation mode, share cards or another viewer feature.

## Node explanations and linked diagrams

- **Explanation.** An Architecture, Workflow, Sequence, Dataflow or Lifecycle node may carry `explanation`: plain text, up to 1200 characters, what the node does and why it matters. The Passport gets an «Объяснить» button that opens it. It never enters the SVG or exports. Use it for what does not fit `sublabel` and is about one node; leave it out when label, sublabel and sources already say it.
- **Drill-down.** A big system splits into an overview and detail pages in one folder. A node lists its children in `drilldowns` (`[{ "href": "payments.html", "label": "…" }]`, or `href` for one child); targets are bare `name.html` files next to the page, no `../` or schemes. One child: a click follows the link (Alt-click focuses). Several: the Passport lists them. The child sets `meta.parentHref` for a «Назад» button. Finalize each page separately. Examples: `examples/drilldown-overview.architecture.json`, `examples/drilldown-platform.architecture.json` ↔ `examples/drilldown-integrations.architecture.json`.

## Step-by-step scenario

Use this when the user wants to watch a process run on the map: "покажи по шагам", "туториал", "что куда идёт", "сценарий от начала до конца", "медленно, с подсветкой". The viewer's own motion runs on every line at once, so it cannot tell a story. The scenario player adds one: chapters of steps, each step lights only its hops, a comet runs along each hop on the line itself (the same layered stroke the viewer uses: head, halo, broken tail, a wake that draws the path), a payload card rides beside it and changes its text at each hand-off, the rest of the map dims but stays readable, and a side panel shows the step text and a pseudocode line. Play, pause, previous, next, speed, chapter buttons and a clickable step list let the reader choose any part. The player owns the motion and honours reduced motion: it keeps the page in the still mode and hides the viewer's ambient flow, relay comets and pulses, so nothing moves outside the current step.

Architecture only: the player follows `data-edge-from`/`data-edge-to` relationship paths, which only the Architecture renderer writes.

Upstream has its own **story** mode ([Story authoring](references/story-authoring.md)): `story draft`/`attach` add a timeline with captions and a soundtrack to any of the ten types, and export a 1080p WebM/MP4 video; `story svg|stage|video` choreograph several diagrams. Its interface is English or Chinese, not Russian. Use it when the user asks for a video, or a walkthrough of a non-Architecture diagram; for a Russian step-by-step on an Architecture map with payloads per hop, use the scenario player and the steps below.

1. Draw the Architecture diagram first and finalize it as usual. Every hop of the scenario must run along a relationship of the candidate, in either direction (the token travels backwards on a reversed hop). When a step needs a hop that has no line, add the relationship to the candidate and finalize again; do not move a token through empty space.
2. Write `scenario.json` next to the candidate:

   ```json
   {
     "title": "ВЕСЬ LAUNCH · ОТ PREPARE ДО ПРОДАЖ",
     "locale": "ru",
     "chapters": [
       { "name": "2 · Launch", "steps": [
         { "title": "Operator жмёт «Launch»", "text": "Запрос доходит до api; api ставит задачу в очередь, worker её берёт.",
           "code": "POST /attempts/42/launch",
           "hops": [["browser", "cloudflare", "POST /launch"], ["cloudflare", "api", "POST /launch + JWT"], ["api", "queue", "job launch #42"], ["queue", "worker", "job launch #42"]] }
       ] }
     ]
   }
   ```

   Each hop is `[from, to, payload]`: node ids in the order the data moves, and what travels on that hop in a few words. A step with several hops moves one token through all of them, and the label changes at each hand-off. Name the data as it is on that line: the HTTP request reaches the api, the api puts a job on the queue, the worker signs, a raw transaction goes to the RPC. One payload carried through all hops is the common mistake: it shows an HTTP request inside a queue. A step-level `payload` is the default for hops that leave it out; use it only when the data does not change. `code` is optional. Keep `text` to one or two plain sentences. Cover the whole process from its first action to its result, and give the user's own edge cases their own steps: the reader picks a chapter to watch only that part.
3. Build the page into a new file; the finalized HTML keeps its receipts:

   ```bash
   node <skill>/local/scenario.mjs <folder>/<slug>.html <folder>/scenario.json <folder>/<slug>-tutorial.html
   ```

   Exit 1 lists every hop without a relationship and every unknown node id. Fix the scenario or the candidate and rerun.
4. Open the tutorial file. Its link leads the reply.

## Code analysis and pull requests

Both only on an explicit request. `node CLI code-analysis prepare <repo> --out <dir>` builds an offline workbench of a local repository: dependency star map, 3D model, ranked findings (cycles, coupling, hotspots, layer rules); read [its guide](modules/code-analysis/docs/USAGE.md#agent-entry-and-investigation) first. When a `finalize --repo-root` receipt carries `codeAnalysisOffer`, say in one line that this analysis exists and run it only on a yes; do not paste upstream's offer block. A diagram of a pull request or a diff: read [PR review](references/pr-review.md). The `archify-pr` companion skill is not installed, and nothing here offers PR diagrams unasked.

## Explainer pages

`finalize explainer` turns an answer into a one-page explainer with the conclusion first, panels, and embedded diagrams and charts. Use it only when the user asks for the answer as a page: upstream 3.3 makes such pages unasked by default, and that mode is off here. It is upstream's separate reader: it has its own four styles rather than the paper look, and its interface is English or Chinese. Read [Explainer authoring](references/explainer-authoring.md) before writing one. Never offer to enable a proactive explainer mode and never write an `[archify explainer: ...]` line into the user's rules files.

## Reply

Reply in the user's language, briefly; the diagram carries the content.

- Lead with a clickable Markdown link: a descriptive title and the absolute path of the HTML.
- When the user wanted to understand a system, add one or two sentences with the takeaway the diagram supports. Do not restate what it obviously shows.
- State what changes how it should be read: the abstraction level, parts deliberately left out, illustrative rather than measured values, missing source evidence, content merged or dropped during repair, and for a repository-backed diagram the uncommitted paths the frozen commit does not cover.
- Leave commands, repair rounds, hashes and gate lists in the receipts. If asked whether it was verified, answer in one line, for example "automated checks passed, not visually reviewed".

Example: `[Checkout request timing](/abs/path/checkout-timing.html): durations are illustrative, not measured.`

## Setup

Requires Node.js 18+ and a local Chrome or Chromium for the browser gate; nothing to install inside the skill. `node CLI doctor` diagnoses a broken setup. The update check that upstream runs on delivery is off here (`ARCHIFY_UPDATE_CHECK_DISABLED=1` by default), and so is the in-page «update available» notice (`ARCHIFY_UPDATE_NOTICE_DISABLED=1`): receipts and pages carry no update notice, and `finalize` makes no network request unless a brand mark is explicitly requested ([Brand marks](references/brand-marks.md)). The page footer with GitHub Star and Feedback links is hidden unless the candidate sets `meta.feedback_links: true`.
