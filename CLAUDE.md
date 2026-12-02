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

## zavod skills

zavod follows the conventions of [mattpocock/skills](https://github.com/mattpocock/skills/blob/main/.agents/invocation.md):

- Every skill is user-invoked (`disable-model-invocation: true` in SKILL.md plus `policy.allow_implicit_invocation: false` in `agents/openai.yaml`) or model-invoked (neither). Keep the two in sync. A user-invoked description is a one-line human summary; a model-invoked one keeps its trigger phrases.
  Exception: `write-spec` and `write-tickets` are user-invoked in Codex (`allow_implicit_invocation: false`) but stay model-callable in Claude on purpose (no `disable-model-invocation`): the PM bot calls them through the Skill tool.
- Every skill has `agents/openai.yaml` beside its SKILL.md with `interface.display_name` and `interface.short_description`.
- zavod skills are installed with the `skills` CLI for both agents, not as a plugin: `npx skills add sodiqit/claude-plugins -g -a claude-code -a codex --skill <name> ...`, updated with `npx skills update -g`. Each skill lands in `~/.agents/skills/<name>` (Codex reads it there) and is symlinked into `~/.claude/skills/<name>`, side by side, with no `zavod:` prefix.
- A skill that runs another says `Call the Skill tool with "<skill>"` with the bare name (Matt's form), and slash mentions are bare too (`/prorab`). Bare names are safe: a user-level skill shadows Claude Code's bundled `code-review`. Only a model-invoked skill can be called this way.
- A new skill goes into the `skills` list of `plugins/zavod/.claude-plugin/plugin.json`.
- No `version` in SKILL.md frontmatter.
