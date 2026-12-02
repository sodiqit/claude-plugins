---
name: setup-repo
description: "Configure this repo once for code-review, write-spec and write-tickets: its issue tracker, the ready-for-agent label, and the domain doc layout. Use when the user asks to set the repo up for those skills."
---

# Setup repo

Write the per-repo configuration that `code-review`, `write-spec` and `write-tickets` read:

- **Issue tracker**: where issues live (GitHub, GitLab, local markdown, or another workflow)
- **Ready label**: the label string that marks a spec or ticket as ready for an agent
- **Domain docs**: where `GLOSSARY.md` and ADRs live, and how to read them

Explore, present what you found, confirm with the user, then write.

## Process

### 1. Explore

Read what exists; don't assume:

- `git remote -v` and `.git/config`: is this a GitHub or GitLab repo? Which one?
- `AGENTS.md` and `CLAUDE.md` at the repo root: does either exist? Is there already an `## Agent skills` section in either?
- `GLOSSARY.md` and `GLOSSARY-MAP.md` at the repo root
- `docs/adr/` and any `src/*/docs/adr/` directories
- `docs/agents/`: does this skill's prior output already exist?
- `.scratch/`: a sign that a local-markdown issue tracker is already in use
- Monorepo signals: a `pnpm-workspace.yaml`, a `workspaces` field in `package.json`, or a populated `packages/*` with its own `src/`. Their absence means single-context, which is almost every repo.

### 2. Present findings and ask

Summarise what's present and what's missing. Then take the sections in order. One section, one answer, then the next.

Lead each section with the recommended answer so the user can accept it in a word. Skip a section when exploration already settled it (Section C when there's no monorepo).

**Section A: Issue tracker.**

> The issue tracker is where issues live for this repo. `write-spec` and `write-tickets` publish to it, `code-review` reads the spec from it. They need to know whether to call `gh issue create`, write a markdown file under `.scratch/`, or follow another workflow you describe.

If a `git remote` points at GitHub, propose GitHub. If it points at GitLab (`gitlab.com` or a self-hosted host), propose GitLab. Otherwise, or if the user prefers, offer:

- **GitHub**: issues live in the repo's GitHub Issues (uses the `gh` CLI)
- **GitLab**: issues live in the repo's GitLab Issues (uses the [`glab`](https://gitlab.com/gitlab-org/cli) CLI)
- **Local markdown**: issues live as files under `.scratch/<feature>/` in this repo (good for solo projects or repos without a remote)
- **Other** (Jira, Linear, etc.): ask the user to describe the workflow in one paragraph and record it as prose

Record the choice in `docs/agents/issue-tracker.md`.

**Section B: Ready label.** Ask one question:

> Keep `ready-for-agent` as the label for work an agent may take? (recommended: **yes**)

`write-spec` and `write-tickets` apply it when they publish; `prorab` picks up work by it. On **no**, usually because the tracker already has a label for this, take that label string instead so the skills reuse it rather than create a duplicate.

On GitHub or GitLab, check that the label exists (`gh label list`, `glab label list`). If it doesn't, create it in step 4 (`gh label create <label>`, `glab label create --name <label>`); publishing fails on a missing label.

**Section C: Domain docs.** Default to **single-context** (one `GLOSSARY.md` + `docs/adr/` at the repo root). This fits almost every repo; write it without asking.

Offer **multi-context** (a root `GLOSSARY-MAP.md` pointing to per-context `GLOSSARY.md` files) only when exploration found monorepo signals. Then confirm which layout they want.

### 3. Confirm and edit

Show the user a draft of:

- The `## Agent skills` block to add to whichever of `CLAUDE.md` / `AGENTS.md` is being edited (see step 4)
- The contents of `docs/agents/issue-tracker.md`, `docs/agents/triage-labels.md` and `docs/agents/domain.md`

Let them edit before writing.

### 4. Write

**Pick the file to edit:**

- If `CLAUDE.md` exists, edit it.
- Else if `AGENTS.md` exists, edit it.
- If neither exists, ask the user which one to create; don't pick for them.

Never create `AGENTS.md` when `CLAUDE.md` already exists (or vice versa); always edit the one that's already there.

If an `## Agent skills` block already exists in the chosen file, update its contents in place rather than appending a duplicate. Don't overwrite user edits to the surrounding sections.

The block:

```markdown
## Agent skills

### Issue tracker

[one-line summary of where issues are tracked]. See `docs/agents/issue-tracker.md`.

### Triage labels

[one-line summary: the label for work an agent may take]. See `docs/agents/triage-labels.md`.

### Domain docs

[one-line summary of layout: "single-context" or "multi-context"]. See `docs/agents/domain.md`.
```

Then write the docs files, using the seed templates in this skill folder as a starting point:

- [issue-tracker-github.md](./issue-tracker-github.md): GitHub issue tracker. Write its `## Priority` section only when the repo has `tools/harness/issue-priority.mjs`; otherwise leave the section out.
- [issue-tracker-gitlab.md](./issue-tracker-gitlab.md): GitLab issue tracker
- [issue-tracker-local.md](./issue-tracker-local.md): local-markdown issue tracker
- [triage-labels.md](./triage-labels.md): the ready label
- [domain.md](./domain.md): domain doc rules + layout

If Section B found the label missing, create it now.

For an "other" issue tracker, write `docs/agents/issue-tracker.md` from scratch using the user's description.

### 5. Done

Tell the user the setup is complete and that `code-review`, `write-spec` and `write-tickets` now read these files. They can edit `docs/agents/*.md` directly later; re-run this skill only to switch issue trackers or start over.
