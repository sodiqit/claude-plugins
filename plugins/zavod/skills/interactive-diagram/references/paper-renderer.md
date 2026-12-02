# Paper renderer

The hand-composed renderer of this skill: a page of hand-placed SVG figures, beat-timed animation, statecharts
drawn from a model, money ledgers, and Mermaid rendered to static SVG through Pele. Its helpers are in
`~/.agents/skills/interactive-diagram/paper/paper.mjs`, Pele in `paper/vendor/pele-1.12.0`.

The user dislikes default diagram looks (the stock Mermaid theme, generic light themes). Every diagram page
follows the deploy plan graph of `rrc-v2` (`.agents/skills/deploy/scripts/plan-graph.mjs`), which
took its look from the procedural-film art bible: warm paper, flat colour, hand-inked lines, tone
by hatching, no gradients, no shadows except the hard plate drop.

## Build

1. Write a generator script in the session scratchpad, never by hand in HTML:
   `import { page, section, film, keys, node, chip, chip2, frame, pill, ok, num, ring, arrow, edge, head, flag, sep, ledger, money, mermaid, statechart, setTheme, T, R, G, L, A } from '<skill>/paper/paper.mjs'`, where `<skill>` is this skill's directory as an absolute path
   (by default `~/.agents/skills/interactive-diagram`; an import does not expand `~`).
2. Each figure is one `film({ inner, width, height, length, label, caption })`: a hand-placed SVG
   on a `viewBox`, inside `figure.plate` with a `.scroll` wrapper and a figcaption that says how to
   read it. Tables and cards go into `.plate` or `.cards` next to the figures.
3. `page({ title, h1, lede, keys: keys([...]), sections: [section('01', 'title', body), ...] })`
   returns the whole document: fonts (Onest, JetBrains Mono from Google Fonts), tokens on `:root`
   with both dark-mode guards, body background, the hatch pattern and the animation script. `title`
   stays two to four words; `h1` is lowercase.
4. Check it: serve the scratchpad with `python3 -m http.server`, screenshot (the still frame is
   painted at load, so no waiting), crop each `svg.film` by its bounding rect and look at every
   figure. Add `?v=n` to the URL after each regeneration; the browser caches the page.
5. Publish with the Artifact tool. Keep the same file path to keep the URL.

## Vocabulary of the drawing

| Element | Helper | Meaning |
| --- | --- | --- |
| `c-plain` box | `node(..., 'plain')` | exists today |
| `c-new` teal box | `node(..., 'new')` | new thing, or success |
| `c-old` hatched box | `node(..., 'old')` | replaced, reserve, or later |
| `crate` box with lid | `node(..., 'crate')` | contract, image, artifact |
| `c-soft` yellow box | `node(..., 'soft')` | document, optional step |
| `c-gate` red box | `node(..., 'gate')` | stop, failure, manual gate |
| `frame` shaded container | `frame(x, y, w, h, title)` | a group with a title under a lid line |
| chips | `chip`, `chip2` | small members inside a frame or lane |
| pills | `pill(cx, cy, label, 'pill-add' / 'pill-brk' / 'pill-ok', 'pt')` | additive, breaking, ok marks |
| edges | `arrow(d, endX, endY, dir, cls, a, dur)` | `''` import or call, `ok` teal success, `brk` magenta break, `add` ochre, `soft` dashed artifact or option |
| rings | `ring(x, y, w, h, 'ok' / 'mag' / 'red', a)` | a moment of change, fades out |
| flag | `flag(x, y)` | the primary thing, Last Known Good, Launch |
| numbers | `num(cx, cy, n)` | order of steps |
| lanes | `T(16, y, title, 'lane-t')`, `T(16, y + 18, sub, 'lane-s')`, `sep(y, width)` | one lane per actor, time left to right |

Rules that keep it readable:

- Edges are orthogonal (`M x,y H .. V .. H ..`), round caps, head at the end. Plan the verticals so
  no horizontal crosses a vertical of another edge; when two edges leave one box, the one that goes
  farther uses the vertical nearer the box only if its horizontal does not cross the other.
- Put labels on edges as `ms` text next to the segment, never on top of a line.
- Column or lane headers are `lane-s` mono text. Section titles carry the mono number `01`.
- Text widths: `fit(text, width, size)` squeezes with `textLength` when a label is too long; prefer
  shorter labels over squeezed ones. Cyrillic is wider than Latin.
- A legend at the top names every shape used on the page and nothing else. Pass it to `page` as an
  object, `keys: { new: 'new', gate: 'stop' }`: the page throws when a box kind, mark, pill, flag or
  soft edge is drawn but not named, or named but not drawn. `keys([...])` stays unchecked, for
  custom shapes.
- Animation: `A('pop' | 'fade' | 'draw' | 'ring' | 'out' | 'move' | 'blink', start, duration, end)`
  in beats; one beat is one second. Build order: ground (bands, frames), then boxes, then edges in
  reading order, then the moment of change (ring, gate). The page paints the finished still frame
  first, plays once 1.5 s after the figure first enters the viewport, stops on the still frame, and each
  figure has a replay button (`.replay`, label from `setLabels({ replay, scroll, table })`). Never
  loop. `length` only caps the play; the still frame is the last `start + duration` plus a margin.
- No gradients, no drop shadows inside the SVG, no icons from libraries, no emoji in SVG text.

## Mermaid through Pele

`mermaid(src, { label, caption, minWidth, ...peleOptions })` renders Mermaid text to a static SVG
with Pele (`paper/vendor/pele-1.12.0`, MIT, Obsidian; pele.run) when the generator runs, and wraps it in
`figure.plate` with a figcaption. No script reaches the page. The paper tokens are mapped onto
`--pele-*` variables, so both themes follow the palette.

- Use it for diagrams whose layout an engine does better than hand placement: a user journey, a
  decision tree, a sequence of calls, a timeline. Hand-placed `film` stays for lanes, phases with
  money arrows and anything animated.
- Flowchart nodes take the paper kinds: `A["text"]:::new` or `class A gate`, with `new`, `old`,
  `soft`, `gate`, `crate`. The helper adds the `classDef` lines; colours come from CSS.
- `click A "#slide-id"` turns a node into a link; a map of the journey whose nodes jump to the
  sections below is the way to split one long story into several figures.
- A `timeline` colours its sections with `--pele-series-1..4`: teal, ochre, deep teal, brown.
- Width: Pele scales a wide SVG down to the plate, and text shrinks with it. When a `flowchart LR`
  comes out wider than ~1250 px, switch to `TB` or cut nodes.
- Syntax traps: a colon inside a timeline event ends the event (`12:00` → `12.00`); quote labels
  that hold `%`, `:`, `+` or parentheses.
- To update Pele: `npm pack pele@<version>`, unpack `dist`, `LICENSE`, `package.json`, `README.md`
  into `paper/vendor/pele-<version>/` and change the import path in `paper/paper.mjs`. The package has no
  runtime dependencies and no install scripts; check that before updating.

## Statecharts

Draw a state machine from a model, not by hand: the chart cannot then disagree with the behaviour.
`ledger` does the same for money.

```js
const { figure, mmd, states, drawn, bugs } = statechart({
  init: { screen: 'idle', inflight: 0, charges: 0 },
  actions: { tap: (s) => s.screen === 'idle' && { ...s, screen: 'paying', inflight: 1 }, /* … */ },
  rules: { 'one charge': (s) => s.charges <= 1 },
  state: (s) => `Paying, ${s.charges} charged`,
  step: (action) => ({ tap: 'taps Pay' }[action]),
  group: (s) => s.screen === 'paid' && 'new',
}, { label: 'Payment', caption: 'how to read it' });
```

An action returns the next state, an array of them, or a falsy value when it cannot fire. The search
visits every reachable state and continues past a break, so the chart shows what follows a bug. It
checks safety rules only, on models under `limit` (20000 states). For liveness, or a real concurrent
protocol, write TLA+ and use `/statechart` from pstack; its `chart.mmd` goes into `mermaid()` as is.

- Label a state with what the reader observes, a step with the event that moves the system. No
  variable or action names in labels.
- Start with few states. Split one when the split separates two bugs, or when the reader must see a
  step that leaves the label the same: the chart draws no such step, and `statechart` throws when
  one lies on a bug path. Put what the step changes into `state()`.
- Marks, shared with `/statechart`: `breaks` every model state behind the label breaks a rule,
  `mayBreak` only some do, `bugPath` a state on the shortest path to a bug, `repeats` a state a
  liveness counterexample loops through. `statechart` sets the first three; one bug numbers its steps
  `1.`, several bugs `A1.`, `B1.`. Colour classes of `/statechart` (`teal`, `yellow`, `tan`, `orange`,
  `pink`, `blue`, `purple`) map onto the palette; with `setTheme('pstack')` they take the pstack
  colours.
- `bugs` lists each rule with its steps: retell them in the caption or the hand-off.
- A big `chart.mmd` needs `{ limit: 1_000_000, outputLimit: 8_000_000, maxEdges: 10_000 }`.

## Blueprint

`setTheme('blueprint')` at the top of the generator, before any figure, swaps the page to a navy
drawing sheet with a grid, dashed plates and JetBrains Mono. The drawing vocabulary stays the same.
One look in both colour schemes. Use it only when the user asks for a blueprint; paper is the
default.

## pstack

`setTheme('pstack')` at the top of the generator gives the look of the pstack `/statechart` charts
(its `references/render.md`): a white sheet with thin grey lines, a system sans font, pastel group
colours (`blue`, `orange`, `purple`, `yellow`, `teal`, `tan`, `pink`), and the pstack marks: red
`breaks`, orange `mayBreak`, blue `bugPath`, purple dashed `repeats`. Light and dark follow the
viewer. The paper kinds stay: `new` is pastel teal, `soft` pastel yellow, `gate` red, `crate` tan,
`old` grey hatch. Use it when the user asks for the pstack look ("как в pstack", "pstack format");
draw flows and state machines through `mermaid()` and `statechart()` (Pele), not hand-placed films.
When pstack changes its render colours, copy them from its `references/render.md` into `PSTACK_LIGHT`
and `PSTACK_DARK` of `paper/paper.mjs`.

## Money and invariants

When a page explains where money sits and why a balance invariant holds (escrow, vault, fund,
settlement, refunds, payouts), formulas alone do not land: the user reads numbers, not algebra.
Show it the way accounting does, around one worked example:

1. **One example, start to end.** Round invented numbers, named actors (Аня, Борис, …), from the
   first event (contract creation) to the last payout. The lede says the numbers are invented.
2. **Reconciliation ledger** — the core, `ledger({ accounts, hold, rows, labels, note })`. Rows are
   events grouped under phase titles; columns are accounts: each actor, the treasury, the external
   counterparty, the contract itself. Every row nets to zero, and the helper throws when one does
   not. Right of the thick rule: what the contract holds (running sum of `accounts[hold]`), what it
   owes, ✓ or a red ✗. Mark with `gate: true` the rows where the code checks the invariant. The
   total row is each actor's P&L; the `note` ties it to the economic source (profit = sold −
   bought) and names the rows that never touch the contract (trades between users).
3. **Attribution chart** (optional, hand-placed SVG). One stacked bar per step: height is the
   contract balance, segments are coloured by whose claim it is, the sum with ✓ on top, the
   breakdown under each bar. Step numbers match ledger row numbers. Branches that break or bend the
   invariant go to the right of a dashed divider: a stray deposit shows as a hatched surplus, an
   over-withdraw as a dashed magenta gap with `held ≠ owed` on top.
4. **Invariant cards.** Each card ends with an `🧮 in the example: …` line that restates the
   invariant with the example's numbers, as a sum identity (`30 + 18 + 6 + 6 = 60 = shares held`).
   Branch scenarios that are not in the ledger get their own cards with the same identity line.

```js
ledger({
  accounts: ['Аня', 'Safe', 'Deal'], hold: 2,
  labels: { event: 'событие', held: 'на Deal', owed: 'Deal должен', check: 'сверка', total: 'итого' },
  rows: ['SUBSCRIPTION',
    { n: 1, event: 'Аня подписалась', d: [-5000, 5000, 0], owed: 0 },
    'HOLDING',
    { n: 2, event: 'Safe завёл возвраты, <code>openClaim</code>', d: [0, -2000, 2000], owed: 2000, gate: true },
    { n: 3, event: 'Аня обменяла', d: [2000, 0, -2000], owed: 0 }],
  note: 'Каждая строка в сумме 0.',
});
```

`event` and `note` are HTML; `money(v)` formats a number with space thousands and a true minus.

## Language

Headings and captions follow the user's language of the conversation; glossary terms, package
names and code stay as written in the repository.
