# CLAUDE.md

Guidance for working in this repo — a Claude Code plugin marketplace (`sodiqit-plugins`).

## Layout

```
.claude-plugin/marketplace.json   # marketplace manifest — lists plugins + their versions (shown in /plugin UI)
release-please-config.json        # one release-please package per plugin
.release-please-manifest.json     # current version of each plugin (written by release-please)
plugins/<name>/
  .claude-plugin/plugin.json       # per-plugin manifest (name, description, version, author)
  skills/<skill>/SKILL.md          # a skill: frontmatter (name, description) + body — no `version`
  agents/ | commands/              # other plugin components
```

Each plugin's `source` in `marketplace.json` points to `./plugins/<name>`.

## Versioning (automated — never bump versions by hand)

release-please owns every version. Do not edit `version` in `plugin.json`, `marketplace.json` or `.release-please-manifest.json`, and do not add `version` to SKILL.md frontmatter: the plugin version is the only one.

- Write conventional commits scoped to the plugin: `fix(<plugin>): ...` (patch), `feat(<plugin>): ...` (minor), `feat(<plugin>)!: ...` or a `BREAKING CHANGE:` footer (major). `chore:`, `docs:`, `ci:`, `refactor:` do not bump.
- The bump goes to whichever plugin's `plugins/<name>/` files the commit touches; the scope is for humans. Keep one plugin per `feat`/`fix` commit (and per squash-merged PR) so the bump lands where you mean it.
- On push to `main`, `.github/workflows/release-please.yml` opens or updates one release PR that bumps `plugins/<name>/.claude-plugin/plugin.json`, that plugin's entry in `.claude-plugin/marketplace.json`, the manifest, and `plugins/<name>/CHANGELOG.md`. The owner reviews and merges it by hand; merging tags `<plugin>-v<version>` and publishes a GitHub release.
- A new plugin: add it to `marketplace.json`, add a package to `release-please-config.json` (copy an existing entry, change the path, component and the name in the marketplace JSONPath filter), and seed its version in `.release-please-manifest.json` (same value as in `plugin.json` and `marketplace.json`). This is the one time you write a version yourself.

Consumers update with `/plugin marketplace update sodiqit-plugins` then `/reload-plugins`.

## Conventions

- Skill content (SKILL.md, instructions, examples) is in English.
- Keep `marketplace.json` valid JSON; every `source` path must exist and contain `.claude-plugin/plugin.json`.
- Do not track IDE files (`.idea`) or `.DS_Store` — they are gitignored.
