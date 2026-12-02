# Decision board

The owner round runs on a published page: a map of the modules, one animated scenario per item, option buttons
with their cost. The owner clicks; each decision lands in the artifact store, where you read it back.

The script imports the drawing helpers of the `interactive-diagram` skill's paper renderer from
`~/.agents/skills/interactive-diagram/paper/`. If the import fails, or the Artifact tool or the ArtifactData
tool is unavailable, run the round in the chat.

## Build

1. Write `board.json` in the scratchpad, in the language of the conversation. Start from
   `~/.agents/skills/write-spec/scripts/example.board.json`: it builds, and it has one item of each kind.
2. `node ~/.agents/skills/write-spec/scripts/board.mjs <board.json> <board.html>`. It rejects an invalid
   board with the reason, and prints `toDecide` (the item IDs) and `hash` (one hash per item). Keep the
   output: step 6 needs it.
3. Publish `<board.html>` with the Artifact tool, `capabilities: {db: {}}`, icon `checklist`. For a new
   revision, rebuild and publish to the same path: the URL stays, and decisions on unchanged items stay valid.
4. Give the owner the link. Wait until the owner says done.
5. Read the decisions in three calls: ArtifactData `get` of `board/status`, then `list` of the collection
   `decisions`, then `get` of `board/status` again. Each document `decisions/<item id>` holds
   `{k, note, h, rev, at}`: `k` is the option key, `note` the comment. `board/status` holds
   `{done, rev, answers, nonce}`: `answers` is `{<item id>: {k, h, note}}`, the set that the owner
   confirmed with Done.
6. Accept the round only when all of these hold:
   - both status reads have `done: true`, the current `rev` and the same `nonce`;
   - every ID of `toDecide` has an answer and a decision;
   - each answer equals its decision in `k`, `h` and `note`;
   - each `h` equals the hash of the item from step 2;
   - each `k` is an option key of the item;
   - `note` is not empty if the option has `note: true`.

   If the two status reads differ, do the three reads once more. If a check still fails, put the item
   to the owner in the chat, with the same story, options and cost, and ask which decision stands. These
   reads are the authority: the page only checks them ahead.
7. List the accepted decisions in the chat, one line per item: the item title and the chosen option. A
   withdrawal that never reached the store, for example after a forced reload, stays invisible to the
   reads; this list lets the owner catch it.
8. Write the `spec` line of each chosen option into the draft, with its note.

## board.json

`scripts/example.board.json` is the reference example. The fields:

- The map is drawn by the `interactive-diagram` skill (Archify): the script writes an Architecture candidate from
  `modules` and `edges`, renders it, repairs label overlaps from Archify's own suggestions and embeds the result.
  A `fix` edge is a red dashed line, an edge of a non-`fix` item a violet dashed line, the rest solid. Archify
  routes the lines but cannot move boxes, so place them as its authoring defaults say: a hub with many edges as a
  wide bar, its targets directly below it, a shared target with gaps above it for the lines, and a source that
  only feeds packages below them. Check the map with
  `node ~/.agents/skills/interactive-diagram/bin/archify.mjs visual-check` on the rendered candidate (the
  script prints its path). When Archify is missing or fails, the script falls back to its own paper map;
  `BOARD_MAP=paper` forces that map.
- Top level: `lang` (`ru` or `en`), `title`, `spec` (the slug), `rev`, `modules`, `edges`, `items`.
- Module: `id`, `name`, `layer` (an integer: the rank in the layer map, top first; one layer is one row),
  `owns` (the decisions the module owns). Optional `pos` `[x, y]` and `size` `[w, h]` place the box by hand,
  and optional `type` (an Architecture component type) sets its colour; without `type`, the top layer is a client,
  the bottom layer a package, the rest modules.
- Edge: `id`, `from`, `to` (module IDs), `label`, `status`: `ok` an edge the rules allow, `fix` a violation
  (its item is a `fix`), `ask` an owner choice. `note` is optional: the text for an edge with no item.
- Item: `id` (the spec ID: `R1`, `S2`, `C1`, …), `kind`, `title`, `story`, `modules` and `edges` (lit on the
  map when the item is open), `scenario`.
  - `kind`: `fix` (a required change: `fix` text and `cost` tags, no options), `risk`, `assumption`, or `choice`
    (two options or more). A `verified` assumption does not go on the board.
  - `scenario`: lanes, usually two, before and after. A lane has `title`, `steps`, and `result`
    (`{label, bad}`). A step has `label`, `sub`, and `kind`: `plain`, `gate` (a failure), `new` (after the
    decision), `soft` (outside data), `crate` (a contract or a transaction).
  - Option: `key`, `label`, `how` (how it works, in plain words), `cost` (tags, required), `rec` (your
    recommendation), `spec` (the line for the spec). `note: true` makes a comment required, for an "other"
    option.
- An ID starts with a letter and has up to 41 letters, digits, `-` and `_`. Module, edge and item IDs are
  unique; option keys are unique within the item.
