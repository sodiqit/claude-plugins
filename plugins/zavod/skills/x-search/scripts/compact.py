#!/usr/bin/env python3
import json
import os
import sys

MAX = int(os.environ.get("XS_TEXT_MAX", "300"))


def fmt_tweet(t: dict) -> str:
    user = t.get("user") or {}
    handle = user.get("username", "?")
    date = (t.get("date") or "")[:16].replace("T", " ")
    likes = t.get("likeCount", 0)
    rts = t.get("retweetCount", 0)
    replies = t.get("replyCount", 0)
    views = t.get("viewCount")
    text = " ".join((t.get("rawContent") or "").split())
    if MAX and len(text) > MAX:
        text = text[:MAX].rstrip() + "…"
    stats = f"♥{likes} ↻{rts} 💬{replies}" + (f" 👁{views}" if views else "")
    return f"{date} @{handle} [{stats}]\n  {text}\n  {t.get('url', '')}"


def fmt_user(u: dict) -> str:
    bio = " ".join((u.get("rawDescription") or "").split())
    return (
        f"@{u.get('username')} ({u.get('displayname')}) id={u.get('id')} "
        f"followers={u.get('followersCount')} tweets={u.get('statusesCount')} "
        f"joined={(u.get('created') or '')[:10]}\n  {bio}\n  {u.get('url', '')}"
    )


def main() -> None:
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        try:
            obj = json.loads(line)
        except json.JSONDecodeError:
            print(line)
            continue
        kind = obj.get("_type", "")
        if kind.endswith(".Tweet"):
            print(fmt_tweet(obj))
        elif kind.endswith(".User"):
            print(fmt_user(obj))
        else:
            print(json.dumps(obj, ensure_ascii=False)[:400])
        print()


if __name__ == "__main__":
    main()
