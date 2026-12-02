# retro

One user-invoked skill, `/retro`, for Claude Code and Codex. It reads one session (default: the current one) or a window of the current project's sessions, finds recurring user corrections and agent friction, routes each finding to the cheapest durable place, and applies the ones you pick. Personal working-style findings go into a `<handle>-mode` skill it creates or updates.

`skills/retro/scripts/sessions.py` lists a project's Claude Code and Codex sessions and digests a transcript into numbered lines for evidence pointers.

Credits: merges pstack's `automate-me` (Cursor) and Matt Pocock's `retro` skill.
