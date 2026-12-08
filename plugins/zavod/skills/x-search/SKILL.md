---
name: x-search
description: Read-only search and reading of X (Twitter) through the user's own logged-in session via the twscrape CLI, with no paid X API and no Grok. Use this whenever the user wants to find, read, summarise, or monitor tweets, threads, replies, profiles, followers, lists, or trends on X/Twitter, mentions "твиттер", "твиты", "X.com", "что пишут про", "кто упоминает", asks what people are saying about a topic, project, token, or account, or pastes an x.com/twitter.com link to read. Also use it when the user asks to set up or check X/Twitter access for Claude Code. Never use it for posting, liking, following, or any write action.
---

# X search (twscrape, own session)

All access goes through `scripts/xs.sh`, a thin wrapper around `twscrape` that pins the
account database to `~/.config/twscrape/accounts.db` and condenses the JSON Lines output
into short readable rows. Use the wrapper, not bare `twscrape`: bare `twscrape` writes
`accounts.db` into the current directory, and that file holds the user's session cookies.
Dropping it into a repository is a credential leak.

```bash
XS=~/.agents/skills/x-search/scripts/xs.sh
```

## Before the first request

Run `$XS --raw accounts`. It prints one line per stored account with an `active` flag.

- **No twscrape** → tell the user to run `uv tool install twscrape` (or `pip install twscrape`).
- **No accounts, or none active** → the session is missing or expired. Cookie entry is an
  interactive prompt, so hand it to the user; do not try to read cookies out of their browser
  yourself:

  ```
  ! twscrape --db ~/.config/twscrape/accounts.db add_cookie me
  ```

  They paste `auth_token` and `ct0` from x.com → DevTools → Application → Cookies. Explain
  that a burner account is safer than their main one and that the cookies never leave the
  local SQLite file.
- **Active account present** → proceed.

## Commands

Every command prints compact rows: `date @user [♥likes ↻rts 💬replies 👁views]`, text, URL.
Text longer than 300 characters is cut with `…`; set `XS_TEXT_MAX=0` when the user wants a long
post or thread verbatim. Add `--raw` before the command to get the original JSON Lines when a
field is needed that the compact view drops. `--limit` is a floor, not a cap: twscrape returns
whole pages of about 20, so `--limit=5` still prints up to 20 rows.

| Need | Command |
| --- | --- |
| Search tweets (Latest tab) | `$XS search "QUERY" --limit=20` |
| One tweet | `$XS tweet_details TWEET_ID` |
| X Article (long post) as Markdown | `$XS article TWEET_ID_OR_URL` |
| Thread (author's own continuation) | `$XS tweet_thread TWEET_ID --limit=30` |
| Replies to a tweet | `$XS tweet_replies TWEET_ID --limit=30` |
| Profile by handle | `$XS user_by_login HANDLE` |
| A user's tweets | `$XS user_tweets USER_ID --limit=20` |
| Tweets and replies | `$XS user_tweets_and_replies USER_ID --limit=20` |
| Followers / following | `$XS followers USER_ID --limit=50`, `$XS following USER_ID --limit=50` |
| List timeline | `$XS list_timeline LIST_ID --limit=20` |
| Trends | `$XS trends news` (also `sport`, `entertainment`) |

Use `article` when the user pastes an `x.com/i/article/...` link or a tweet whose text is only a
link to an article: `tweet_details` drops the article body. `article` needs the status link
(`x.com/<user>/status/<id>`) or the tweet ID of the post that carries the article. An
`/i/article/` link exits 1, so for one, find the post that carries it and pass that. The command
prints the title, the tweet URL and the body with headings, quotes and lists; `[media]` marks an
image or embed. A tweet without an article exits nonzero with a one-line message. It is one request.

User commands take a numeric `USER_ID`, not a handle. Get it from `user_by_login` first; the
compact profile row prints `id=...`. Tweet IDs are the number at the end of an x.com URL.

### Search operators

Combine freely inside the query string:

`from:handle` `to:handle` `@handle` `"exact phrase"` `#tag` `$TICKER` `lang:en` `lang:ru`
`since:2026-09-01` `until:2026-09-22` `min_faves:50` `min_retweets:10` `min_replies:5`
`filter:links` `filter:media` `filter:replies` `-filter:retweets` `-word` `url:domain.com`

For "what are people saying about X" start narrow (`min_faves:5 -filter:retweets`) and
widen only if the result set is thin. Search returns the Latest tab, so recent noise comes
first; sort or filter by the engagement numbers in the row when the user wants signal.

## Pacing

These calls ride on the user's real session. X treats bursts as automation and answers with
429 or, if it keeps happening, a temporary account lock. That is the user's account, so
protect it:

- Run requests one at a time. Never fan out searches in parallel, never loop over many
  queries in one go. Two or three focused searches usually answer the question.
- Keep `--limit` at 50 or below. Paginating deep costs one request per 20 items.
- On a 429 or "no active account" message, stop. Report it and suggest waiting 15 minutes.
  Do not retry, do not loop. twscrape itself waits for the lock to lift, so a hung command is
  a lock, not a bug; kill it and tell the user.
- If the user asks for ongoing monitoring, propose a single scheduled run per interval rather
  than polling.

## Reporting

Return the tweets that answer the question, not the whole dump. For each keep author, date,
engagement, and a one-line gist or the verbatim text if it is short, with the URL so the user
can open it. Group by theme when there are more than five. Say how many results were fetched
and with which query so the user can judge coverage. Note any 429 or empty result explicitly.

## Boundaries

- Read-only. twscrape has no posting commands, and this skill must not reach for other tools
  to post, like, follow, or DM.
- Never print, log, or copy `auth_token` or `ct0`. Never `cat` the accounts database.
- Never pass `--db` pointing inside a repository or the current project.
