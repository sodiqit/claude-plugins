"""Print an X Article as Markdown: article.py DB TWEET_ID_OR_URL.

One TweetDetail request with the article field toggles on. Runs under the twscrape
interpreter with `python -I`. Never prints session data.
"""
import asyncio
import json
import re
import sys

LIST = {"unordered-list-item": "- ", "ordered-list-item": "1. "}
PREFIX = {"header-one": "# ", "header-two": "## ", "header-three": "### ", "blockquote": "> ", **LIST}


def tweet_id(arg: str) -> str:
    if "/i/article/" in arg:
        sys.exit("article: this is an article id, not a tweet; pass the x.com/<user>/status/<id> link that posts it")
    m = re.search(r"/status(?:es)?/(\d+)", arg) or re.fullmatch(r"\s*(\d+)\s*", arg)
    if not m:
        sys.exit(f"article: not a tweet id or x.com status URL: {arg}")
    return m.group(1)


async def fetch(db: str, twid: str) -> dict:
    from twscrape import API
    from twscrape.api import GQL_FEATURES, GQL_URL, OP_TweetDetail
    from twscrape.queue_client import QueueClient
    from twscrape.utils import encode_params

    api = API(db)
    kv = {"focalTweetId": twid, "with_rux_injections": False, "includePromotedContent": False,
          "withCommunity": True, "withQuickPromoteEligibilityTweetFields": True,
          "withBirdwatchNotes": True, "withVoice": True, "withV2Timeline": True}
    ft = {**GQL_FEATURES, "articles_preview_enabled": True,
          "responsive_web_twitter_article_tweet_consumption_enabled": True}
    params = {"variables": kv, "features": ft,
              "fieldToggles": {"withArticleRichContentState": True, "withArticlePlainText": True}}
    async with QueueClient(api.pool, "TweetDetail", False, proxy=api.proxy) as client:
        rep = await client.get(f"{GQL_URL}/{OP_TweetDetail}", params=encode_params(params))
    if rep is None:
        sys.exit("article: no response (no active account or rate limit); wait and try once more later")
    return rep.json()


def find_tweet(obj, twid: str):
    """The focal tweet object (has rest_id == twid and legacy), searched depth-first."""
    if isinstance(obj, dict):
        if obj.get("rest_id") == twid and "legacy" in obj:
            return obj
        obj = obj.values()
    if isinstance(obj, (list, type({}.values()))):
        for v in obj:
            t = find_tweet(v, twid)
            if t is not None:
                return t
    return None


def to_markdown(data: dict, twid: str) -> str:
    tweet = find_tweet(data, twid)
    if tweet is None:
        sys.exit(f"article: tweet {twid} not found (deleted, protected or wrong id)")
    art = ((tweet.get("article") or {}).get("article_results") or {}).get("result")
    if not art:
        sys.exit(f"article: tweet {twid} has no X Article; read it with tweet_details")
    handle = (((tweet.get("core") or {}).get("user_results") or {}).get("result") or {})
    handle = (handle.get("core") or {}).get("screen_name") or (handle.get("legacy") or {}).get("screen_name") or "i"
    out = [f"# {art.get('title') or '(untitled)'}", "", f"https://x.com/{handle}/status/{twid}"]
    blocks = (art.get("content_state") or {}).get("blocks") or []
    if not blocks:
        out += ["", art.get("plain_text") or ""]
        return "\n".join(out).rstrip() + "\n"
    prev = None
    for b in blocks:
        kind, text = b.get("type"), (b.get("text") or "").strip()
        if kind == "atomic":
            text, kind = "[media]", "unstyled"
        elif not text:
            continue
        # consecutive list items stay together; everything else is its own paragraph
        if not (kind in LIST and prev == kind):
            out.append("")
        out.append(PREFIX.get(kind, "") + text)
        prev = kind
    return "\n".join(out).strip() + "\n"


def main() -> None:
    if len(sys.argv) != 3:
        sys.exit("usage: xs.sh article <tweet id or x.com status URL>")
    twid = tweet_id(sys.argv[2])
    sys.stdout.write(to_markdown(asyncio.run(fetch(sys.argv[1], twid)), twid))


if __name__ == "__main__":
    main()
