# Issue tracker: GitHub

Issues and specs for this repo live as GitHub issues. Use the `gh` CLI for all operations.

## Conventions

- **Create an issue**: `gh issue create --title "..." --body "..."`. Use a heredoc for multi-line bodies.
- **Read an issue**: `gh issue view <number> --comments`, filtering comments by `jq` and also fetching labels.
- **List issues**: `gh issue list --state open --json number,title,body,labels,comments --jq '[.[] | {number, title, body, labels: [.labels[].name], comments: [.comments[].body]}]'` with appropriate `--label` and `--state` filters.
- **Comment on an issue**: `gh issue comment <number> --body "..."`
- **Apply / remove labels**: `gh issue edit <number> --add-label "..."` / `--remove-label "..."`
- **Close**: `gh issue close <number> --comment "..."`

Infer the repo from `git remote -v`; `gh` does this automatically when run inside a clone.

## Priority

**Priority** is an issue field of the organisation (`Urgent`, `High`, `Medium`, `Low`), and the board groups by it. It is set in one case: the owner asks, in the chat, for one issue on its own.

- **Propose**: before `gh issue create`, name a value with a one-line reason and wait for the owner's answer.
- **Set**: `node tools/harness/issue-priority.mjs <number> <value>` with the owner's answer. `gh issue create` and `gh issue edit` have no flag for an issue field.
- **List by value**: `gh issue list --search "field.priority:High"`.

Every other issue keeps the field as it is: a spec, a ticket of a spec, an issue that a run or a skill creates. An empty Priority is the owner's inbox.

## When a skill says "publish to the issue tracker"

Create a GitHub issue.

## When a skill says "fetch the relevant ticket"

Run `gh issue view <number> --comments`.

