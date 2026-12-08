#!/usr/bin/env bash
set -euo pipefail

DB="${XS_DB:-$HOME/.config/twscrape/accounts.db}"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
mkdir -p "$(dirname "$DB")"

if ! command -v twscrape >/dev/null 2>&1; then
  echo "twscrape is not installed. Run: uv tool install twscrape" >&2
  exit 2
fi

raw=0
if [[ "${1:-}" == "--raw" ]]; then raw=1; shift; fi

if [[ $# -eq 0 ]]; then
  echo "usage: xs.sh [--raw] <twscrape command> [args...]" >&2
  exit 2
fi

if [[ "$1" == "article" ]]; then
  # Use twscrape's own interpreter; -I keeps the cwd and script dir off sys.path.
  py="$(head -1 "$(command -v twscrape)" | sed -n 's/^#! *//p')"
  [[ -x "${py%% *}" ]] || py=python3
  shift
  exec $py -I "$HERE/article.py" "$DB" "$@"
fi

if [[ $raw -eq 1 ]]; then
  exec twscrape --db "$DB" "$@"
fi
twscrape --db "$DB" "$@" | python3 "$HERE/compact.py"
