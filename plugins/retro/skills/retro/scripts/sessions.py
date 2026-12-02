#!/usr/bin/env python3
"""List and digest Claude Code and Codex sessions of one project.

  sessions.py list   [--cwd DIR] [--since 14d|YYYY-MM-DD] [--all-projects]
  sessions.py digest FILE [--width 300]

list   prints one row per session: mtime, agent, size, path, first prompt.
       Scope is DIR (default: the current directory) plus its git worktrees.
digest prints a transcript as compact numbered lines (L<line> ROLE: text, where ROLE is USER, AGENT,
       CALL <tool>, RESULT, ERROR, or SKILL/COMPACTED/INTERRUPT/STEERING for injected text), so
       evidence pointers are FILE:L<line>. Thinking, reasoning and system
       noise are dropped; tool calls and results are truncated to --width.
"""
import argparse, glob, json, os, re, subprocess, sys, time
from datetime import datetime

CLAUDE = os.path.expanduser("~/.claude/projects")
CODEX = os.path.expanduser("~/.codex/sessions")


def slug(path):
    return re.sub(r"[^A-Za-z0-9]", "-", path)


def project_dirs(cwd):
    dirs = {os.path.realpath(cwd)}
    try:
        out = subprocess.run(["git", "-C", cwd, "worktree", "list", "--porcelain"],
                             capture_output=True, text=True, check=True).stdout
        dirs |= {os.path.realpath(l[9:]) for l in out.splitlines() if l.startswith("worktree ")}
    except Exception:
        pass
    return dirs


def since_ts(s):
    if not s:
        return 0
    m = re.fullmatch(r"(\d+)([dhw])", s)
    if m:
        n, u = int(m[1]), m[2]
        return time.time() - n * {"h": 3600, "d": 86400, "w": 604800}[u]
    return datetime.fromisoformat(s).timestamp()


def first_prompt(path, codex):
    try:
        with open(path) as f:
            for line in f:
                d = json.loads(line)
                if codex:
                    p = d.get("payload", {})
                    if p.get("type") == "message" and p.get("role") == "user":
                        t = " ".join(c.get("text", "") for c in p.get("content", []))
                        if not t.lstrip().startswith("<"):
                            return t
                elif d.get("type") == "user" and not d.get("isSidechain"):
                    c = d["message"]["content"]
                    t = c if isinstance(c, str) else " ".join(b.get("text", "") for b in c if b.get("type") == "text")
                    if t and not t.lstrip().startswith("<"):
                        return t
    except Exception:
        pass
    return ""


def codex_cwd(path):
    try:
        with open(path) as f:
            d = json.loads(f.readline())
        return d.get("payload", {}).get("cwd") or ""
    except Exception:
        return ""


def cmd_list(a):
    floor = since_ts(a.since)
    dirs = project_dirs(a.cwd)
    rows = []
    pattern = [os.path.join(CLAUDE, "*", "*.jsonl")] if a.all_projects else \
        [os.path.join(CLAUDE, slug(d), "*.jsonl") for d in dirs]
    for pat in pattern:
        for p in glob.glob(pat):
            rows.append(("claude", p))
    for p in glob.glob(os.path.join(CODEX, "**", "*.jsonl"), recursive=True):
        if os.path.getmtime(p) < floor:
            continue
        c = codex_cwd(p)
        if a.all_projects or any(c == d or c.startswith(d + "/") for d in dirs):
            rows.append(("codex", p))
    rows = [(os.path.getmtime(p), agent, p) for agent, p in rows if os.path.getmtime(p) >= floor]
    for m, agent, p in sorted(rows, reverse=True):
        size = os.path.getsize(p) // 1024
        fp = re.sub(r"\s+", " ", first_prompt(p, agent == "codex"))[:100]
        print(f"{datetime.fromtimestamp(m):%Y-%m-%d %H:%M}  {agent:6} {size:>7}K  {p}  | {fp}")


def clip(s, w):
    s = re.sub(r"\s+", " ", str(s)).strip()
    return s if len(s) <= w else s[:w] + f" …(+{len(s) - w})"


INJECTED = (("Base directory for this skill", "SKILL"), ("This session is being continued", "COMPACTED"),
            ("[Request interrupted", "INTERRUPT"), ("# AGENTS.md instructions", "STEERING"),
            ("<environment_context>", None), ("[Image", None))


def tag_user(txt, w):
    for prefix, tag in INJECTED:
        if txt.lstrip().startswith(prefix):
            return (tag, clip(txt, 120)) if tag else None
    return "USER", clip(txt, w * 4)


def digest_claude(d, w):
    if d.get("type") not in ("user", "assistant") or d.get("isSidechain"):
        return
    c = d["message"]["content"]
    who = "USER" if d["type"] == "user" else "AGENT"
    if isinstance(c, str):
        c = [{"type": "text", "text": c}]
    for b in c:
        t = b.get("type")
        if t == "text":
            row = tag_user(b["text"], w) if who == "USER" else (who, clip(b["text"], w))
            if row:
                yield row
        elif t == "tool_use":
            yield f"CALL {b.get('name')}", clip(json.dumps(b.get("input"), ensure_ascii=False), w)
        elif t == "tool_result":
            r = b.get("content")
            if isinstance(r, list):
                r = " ".join(x.get("text", "") for x in r if isinstance(x, dict))
            yield "ERROR" if b.get("is_error") else "RESULT", clip(r, w)


def digest_codex(d, w):
    p = d.get("payload", {})
    t = p.get("type")
    if d.get("type") != "response_item":
        return
    if t == "message" and p.get("role") in ("user", "assistant"):
        txt = " ".join(c.get("text", "") for c in p.get("content", []))
        row = tag_user(txt, w) if p["role"] == "user" else ("AGENT", clip(txt, w))
        if row:
            yield row
    elif t in ("function_call", "custom_tool_call", "local_shell_call"):
        yield f"CALL {p.get('name', t)}", clip(p.get("arguments") or p.get("input") or p.get("action"), w)
    elif t in ("function_call_output", "custom_tool_call_output"):
        o = p.get("output")
        if isinstance(o, list):
            o = " ".join(x.get("text", "") for x in o if isinstance(x, dict))
        yield "RESULT", clip(o, w)


def cmd_digest(a):
    codex = os.path.realpath(a.file).startswith(os.path.realpath(CODEX))
    with open(a.file) as f:
        for i, line in enumerate(f, 1):
            try:
                d = json.loads(line)
            except ValueError:
                continue
            for who, txt in (digest_codex if codex else digest_claude)(d, a.width):
                if txt:
                    print(f"L{i} {who}: {txt}")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest="cmd", required=True)
    l = sub.add_parser("list")
    l.add_argument("--cwd", default=os.getcwd())
    l.add_argument("--since")
    l.add_argument("--all-projects", action="store_true")
    g = sub.add_parser("digest")
    g.add_argument("file")
    g.add_argument("--width", type=int, default=300)
    a = ap.parse_args()
    (cmd_list if a.cmd == "list" else cmd_digest)(a)


if __name__ == "__main__":
    sys.exit(main())
