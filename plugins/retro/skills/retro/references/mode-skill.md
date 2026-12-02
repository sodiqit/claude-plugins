# The personal mode skill

`<handle>-mode` records how the user works across repos, so any agent can follow it. It holds user signals only; repo rules belong in that repo.

## Where it lives

If step 1 found one, edit it in place. Otherwise ask the user once, in the step 4 question round:

- the `retro` plugin's source checkout, under `plugins/retro/skills/<handle>-mode/` (ships with the plugin; bump its versions per that repo's rules),
- the user scope: `~/.claude/skills/<handle>-mode/` (Claude Code) or `~/.agents/skills/<handle>-mode/` (Codex),
- the current repo's `.claude/skills/<handle>-mode/`.

Handle: the user's chosen identifier; propose `git config user.name` lowercased.

## Shape

Frontmatter: `name: <handle>-mode`, a `description` that triggers on the handle and "work in their style" (never on generic words like "write code"), `version`, and `disable-model-invocation: true` unless the user wants it on every turn.

Sections, only those with a specific, non-default rule: response style, autonomy, understand first, subagents, prose and code discipline, review and verify, process, skills. "Communicate clearly" is not a rule; "short paragraphs, tables when comparing options" is.

## Update

Preserve sections the new evidence does not contradict. Revise a section when the evidence changes it. Add a section only for a new rule. Show the diff to the user before saving; a mode skill is judged by whether it reads like the user, so take their edits as final.
