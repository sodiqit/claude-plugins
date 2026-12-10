#!/usr/bin/env bash
# The coordinator's reserve wake. One detached timer per run directory: after <minutes> it types a
# WATCHDOG line into the coordinator's own terminal. It never runs `check`, so it takes no mail.
#
#   watchdog.sh <run dir> [minutes]   arm, replacing the timer armed before (default 45)
#   watchdog.sh <run dir> off         disarm
set -euo pipefail

run_dir="${1:?usage: watchdog.sh <run dir> [minutes|off]}"
arg="${2:-45}"
pidfile="$run_dir/watchdog.pid"
marker="prorab-watchdog"

if [ -f "$pidfile" ]; then
  old="$(cat "$pidfile" 2>/dev/null || true)"
  # The pid file goes first: a timer whose sleep is killed runs on to its guard, and the guard must fail.
  rm -f "$pidfile"
  # Kill only a process that is still this timer: a pid can be reused.
  if [ -n "$old" ] && ps -o args= -p "$old" 2>/dev/null | grep -q "$marker"; then
    kids="$(pgrep -P "$old" 2>/dev/null || true)"
    kill "$old" 2>/dev/null || true
    # shellcheck disable=SC2086
    [ -z "$kids" ] || kill $kids 2>/dev/null || true
  fi
fi

if [ "$arg" = "off" ]; then
  echo "watchdog: off"
  exit 0
fi

case "$arg" in
  '' | *[!0-9]*) echo "watchdog: minutes must be a whole number, got '$arg'" >&2; exit 2 ;;
esac

if [ -z "${ORCA_TERMINAL_HANDLE:-}" ]; then
  echo "watchdog: ORCA_TERMINAL_HANDLE is not set. A Claude Code chat coordinator (CLAUDECODE=1) arms the background sleep of the Wait step instead; any other coordinator with no terminal has no reserve wake and arms nothing" >&2
  exit 1
fi
handle="$ORCA_TERMINAL_HANDLE"
orca_bin="$(command -v orca)"
text="WATCHDOG prorab: $arg min with no wake. Run the watchdog check of the Wait step. Run dir: $run_dir"

# shellcheck disable=SC2016
nohup bash -c '
  sleep "$2"
  [ "$(cat "$5" 2>/dev/null)" = "$$" ] || exit 0
  rm -f "$5"
  exec "$3" terminal send --terminal "$4" --text "$6" --enter --json
' "$marker" "$marker" "$((arg * 60))" "$orca_bin" "$handle" "$pidfile" "$text" >/dev/null 2>&1 &

echo "$!" >"$pidfile"
echo "watchdog: armed, $arg min, pid $!"
