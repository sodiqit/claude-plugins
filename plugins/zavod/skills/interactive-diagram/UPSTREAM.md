# Upstream

This skill is a vendored copy of the `archify/` package from [tt-a1i/archify](https://github.com/tt-a1i/archify), Apache-2.0 (`LICENSE`, `NOTICE`, `THIRD_PARTY_NOTICES.md`).

- Version 3.3.2, tag `v3.3.2`, commit `a0199aa` (`a0199aab7bc1e87821c286f9b297afb8f98894ec`, 2026-11-25). Re-synced 2026-11-28 from 3.2.0 (`a7ed6fd`); the 3.2.0 copy is kept in `~/.agents/skills/.backup/interactive-diagram-3.2.0-20261128/`.
- Copied as is (the `archify/` package only: no `archify-pr` companion), minus `references/update-awareness.md`. Upstream no longer ships `examples/*.html`.

## Local changes

Everything local lives in three places, so a re-sync cannot lose it:

| What | Where | Applied by |
|---|---|---|
| Paper house style: palette, inked plate, hard drop shadow on the plate, cards, node index and floating panels (Passport, Route, Lens, Finder, guide, navigation dock), sans title, hidden upstream badges. Layered on the `editorial` preset. | `local/paper.css` | `local/apply.mjs` injects it at the end of the last `<style>` in `assets/template.html` that sits outside an optional `<!-- ARCHIFY:<NAME>_START/END -->` section (the renderer cuts those out; since 3.3 the template ends with the Code Analysis one), between `>>> interactive-diagram` markers |
| Plannotator style, opt-in: `--style plannotator` on any command (or `ARCHIFY_STYLE=plannotator`) puts `data-style="plannotator"` on `<html>`; colors from plannotator's tokens, hairline borders, its radius, primary Export button, no preset picker. Archify's fonts. Paper stays the default | `local/plannotator.css`; the flag in `bin/archify.mjs`, the attribute in `renderers/shared/utils.mjs` | `local/apply.mjs`: the CSS rides in the paper tune block after `paper.css`; two swaps (step 6) |
| Phone width (480 px and below): the top bar and the navigation dock wrap, so no control leaves the screen; the plate gets more bottom room for the two-row dock. CSS only, no change at desktop width. | `local/paper.css`, last `@media (max-width: 480px)` block | `local/apply.mjs`, with the paper tune |
| Russian viewer interface (`meta.locale: "ru"`): our wording over upstream's bundled catalog | `local/ru.json` (486 keys + 1) | `local/apply.mjs` lays it over `locales/ru.json` key by key (see Russian below) |
| Default preset `editorial` instead of `classic`; preset label "Paper"; the references state the new defaults | string swaps listed in `local/apply.mjs` | `local/apply.mjs` |
| Off by default (owner's decision, 2026-11-28): the update check on delivery (`ARCHIFY_UPDATE_CHECK_DISABLED=0` turns it on), the in-page "update available" notice of #1489 (`ARCHIFY_UPDATE_NOTICE_DISABLED=0`), and the Star / Feedback footer of #1455–1457 on diagram and explainer pages (`meta.feedback_links: true` shows it; `schemas/README.md` says so) | env defaults in `bin/archify.mjs`; swaps in `renderers/shared/cli.mjs`, `renderers/shared/utils.mjs`, `explainer/render.mjs` | `local/apply.mjs` |
| Not taken from upstream 3.3: proactive explainer pages (#1299; our `SKILL.md` makes them only on request and never writes an `[archify ...]` line into a rules file), the `archify-pr` companion skill (#1488; not installed), the Architecture Diagnosis offer block after finalize (`SKILL.md`: one line, run only on yes) | `SKILL.md` | by hand |
| Paper renderer, from the former `paper-diagram` skill: hand-composed pages, beat-timed SVG animation, `statechart`, `ledger`, Mermaid through Pele, `blueprint` and `pstack` themes | `paper/` (`paper.mjs`, vendored Pele), `references/paper-renderer.md`, the renderer choice in `SKILL.md` | not patched into upstream files, so a re-sync keeps it; `write-spec` imports `paper/paper.mjs` |
| Step-by-step scenario player on a finalized Architecture page: chapters, steps, hops, travelling token, side panel; owns the motion | `local/scenario.mjs` | run by hand after `finalize`; not patched into upstream files, so a re-sync keeps it. Depends on `data-edge-from`/`data-edge-to` paths, `g[data-node-id]` and the motion class names it hides |
| Instructions | `SKILL.md`, this file | written by hand; upstream `SKILL.md` and `references/update-awareness.md` are not kept. From upstream 3.3 `SKILL.md` we carried over: `layout.mode: "auto"` for a new Architecture, node `explanation` (≤ 1200 chars), `drilldowns`/`parentHref`, story mode (pointer only; its UI has no Russian), static SVG for a README, ERD grid width fit, Code Analysis and PR review only on request |

`node local/apply.mjs --check` exits 1 when any patch is missing. `node local/apply.mjs` applies them and is idempotent. It fails loudly when an upstream string it replaces has moved; fix the swap in `local/apply.mjs`, not the patched file.

## Plannotator style

Made 2026-11-28 for spec reviews in plannotator 0.29.5 (`plannotator annotate spec.md a.html ...`), where the paper plate looked foreign.

How plannotator shows an HTML file in `annotate`: the page goes into an `<iframe srcdoc>` with `sandbox="allow-scripts allow-modals"` (no `allow-same-origin`, so `localStorage` throws; Archify already guards it). Plannotator writes its theme into the document as `:root { --pn-background: …; --pn-foreground: …; … }` (26 tokens: background, foreground, card, primary, secondary, muted, accent, destructive, success, warning with their `-foreground`, border, input, ring, code-bg, focus-highlight, font-sans, font-mono, radius) and, when the reader switches theme, posts the new values into the frame, which sets them on `<html>` live. It sends no light/dark flag and no `color-scheme` unless the page carries `<meta name="plannotator-theme" content="host">` (that mode also writes the tokens unprefixed, `--border`, `--accent`, …, which would collide with Archify's names; not used). `prefers-color-scheme` inside the frame follows the system, not plannotator: with plannotator set to Light and the system dark, the frame still matches `dark`.

So every color in `local/plannotator.css` reads `var(--pn-*, fallback)`: inside plannotator the page follows plannotator's actual theme, including the Light/Dark/System setting and custom themes, even when it disagrees with the system; Archify's own theme switch then changes almost nothing. Opened on its own, the fallbacks apply, light or dark by the system as usual.

Fallback tokens: plannotator's built-in theme `plannotator`, copied from the CSS bundled in the 0.29.5 binary (`strings ~/.local/bin/plannotator`, rules `.theme-plannotator{…}` and `.theme-plannotator.light{…}`); they are the same values the frame receives as `--pn-*` with the default theme.

| Token | Light | Dark |
|---|---|---|
| background | `oklch(97% .005 260)` | `oklch(15% .02 260)` |
| foreground | `oklch(18% .02 260)` | `oklch(90% .01 260)` |
| card | `oklch(100% 0 0)` | `oklch(22% .02 260)` |
| muted / muted-foreground | `oklch(92% .01 260)` / `oklch(40% .02 260)` | `oklch(26% .02 260)` / `oklch(72% .02 260)` |
| border | `oklch(88% .01 260)` | `oklch(35% .02 260)` |
| primary / primary-foreground | `oklch(50% .25 280)` / `oklch(100% 0 0)` | `oklch(75% .18 280)` / `oklch(15% .02 260)` |
| secondary | `oklch(50% .18 180)` | `oklch(65% .15 180)` |
| accent | `oklch(60% .22 50)` | `oklch(70% .2 60)` |
| success | `oklch(45% .2 150)` | `oklch(72% .17 150)` |
| warning | `oklch(55% .18 85)` | `oklch(75% .15 85)` |
| destructive | `oklch(50% .25 25)` | `oklch(65% .2 25)` |
| radius | `.625rem` (light inherits it) | `.625rem` |

Categories map to meaning: security = failure (destructive), cloud = problem or attention (warning), backend = ok and after the fix (success), frontend = secondary, database = primary, message bus = accent, external = muted. The main path (`--arrow-emphasis`) is primary.

Checked 2026-11-28 in plannotator 0.29.5 at 1280 px, light and dark: architecture, workflow and dataflow examples finalize with `pass`, no horizontal overflow, nodes open the passport, an annotation lands on a node. Not checked: Export (SVG/PNG) bakes colors per preset and may come out in the paper palette rather than plannotator's.

## Russian

Since 3.3.0 upstream bundles a complete `ru` catalog (542 messages, #1385). Re-sync 2026-11-28 compared it with ours: our 486 keys were all still valid, 233 of them worded differently, 56 new keys (Code Analysis entry, Star/Feedback footer, payload diff, node explanation, drill-down, Back) existed only upstream. Decision: merge. Upstream's catalog is the base, so keys it adds later arrive in Russian with no English fallback; `local/ru.json` is laid over it because our wording is plainer (no «семантический …», «Паспорт узла», «Движение» instead of «Динамика») and matches the paper skill. One override was added for the new keys: `viewer.diagnosis.copy` «Скопировать запрос». A `ru` render of each of the ten types reports no `i18n/translation-coverage` and no placeholder mismatch.

Known gap, upstream, every locale: Class diagrams show the kinds «Class» / «Interface» in the node index and the Lens, because the viewer has no `viewer.kind.class` / `viewer.kind.interface` messages and capitalises the raw kind. It was the same in 3.2.0.

## Changing the look

Edit `local/paper.css`, run `node local/apply.mjs`, then finalize an example and look at it in both themes:

```bash
node bin/archify.mjs finalize architecture examples/web-app.architecture.json /tmp/paper-check/web-app.html --quality showcase --json
open "/tmp/paper-check/web-app.html?theme=light"
```

A headless screenshot taken with `--virtual-time-budget` shows the legend running under the navigation dock on wide legends (ERD). That is an artefact of virtual time: in a real browser the viewer reserves the space. Judge layout in a real browser.

## Re-syncing

1. Copy the new upstream `archify/` over this directory, keeping `local/`, `paper/`, `agents/`, `references/paper-renderer.md`, `SKILL.md`, `UPSTREAM.md` and `evals/`. Delete `examples/*.html` and `references/update-awareness.md`.
2. Run `node local/apply.mjs` and repair any swap that no longer matches. Check that the paper CSS reaches a rendered page (its background `#EFE3C9` is in the HTML), that pages carry no `archify-update-notice` and no `page-feedback`, and look for new upstream defaults that phone home, add marketing or act unasked.
3. Validate the merged `locales/ru.json` against the new `locales/en.json`: a `ru` render reports `i18n/translation-coverage` with the keys that fell back to English. Compare upstream's own `ru.json` with `local/ru.json` for keys we override that upstream reworded.
4. Compare upstream's `SKILL.md` with ours for new authoring rules worth carrying over.
5. Build a scenario page with `local/scenario.mjs` on one Architecture example and check that the hops still light up and nothing else moves.
6. Finalize one example per type and check light and dark in a browser, at 1280 and 390 px. Update the commit above.
7. Plannotator style: finalize one Architecture with `--style plannotator`, open it with `plannotator annotate` on a free port, and check both themes. If plannotator changed its frame or token names, look again at what reaches the frame (`--pn-*` on `<html>`).

Known since 3.2.0, not a regression: at 1280 px the scenario player's side panel covers the viewer's Export button.
