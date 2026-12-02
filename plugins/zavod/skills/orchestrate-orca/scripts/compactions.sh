#!/usr/bin/env bash
set -euo pipefail

session="${1:-${CLAUDE_CODE_SESSION_ID:-}}"
if [ -z "$session" ]; then
  echo "compactions: no session id (pass one, or run inside Claude Code)" >&2
  exit 2
fi

transcript="$(find "${CLAUDE_CONFIG_DIR:-$HOME/.claude}/projects" -maxdepth 2 -name "$session.jsonl" -print -quit)"
if [ -z "$transcript" ]; then
  echo "compactions: no transcript for session $session" >&2
  exit 2
fi

grep -c -F '"subtype":"compact_boundary"' "$transcript" || true
