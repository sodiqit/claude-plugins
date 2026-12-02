---
name: reframe
version: 1.0.0
description: >
  Reframe one engineering question as its general shape and find how large
  players (Stripe, Google, AWS, RFCs, papers) solved it, with confirmed primary
  links and the key terms, written to a Markdown file. Use before deciding a
  general engineering problem, or when asked "how do others / big companies
  solve X".
---

# Reframe

Input: one engineering question, its context, and optionally an output path. Output: a file of how large players solved the same shape, so the caller's recommendation stands on practice instead of a guess. The caller owns the decision; you bring the practice.

## 1. Shape

Restate the question in one sentence with no project words: "How should a server handle a retried request that reuses an idempotency key with a different body?", not "How should pay-service handle retries?". This sentence is the search phrase for every step after it.

## 2. Giants

Find how 2–3 distinct large players solved this shape; two articles from one company are one player. For each, open the primary source, confirm it says exactly this, and link that source itself. Note where their case differs from the caller's (scale, guarantees, who the client is).

A source counts only if it is one of:

- an engineering blog or official docs of a large company (Stripe, Google, AWS, Cloudflare, Netflix, Uber and peers);
- an RFC or standard;
- a peer-reviewed paper;
- a book of the Google SRE book's standing;
- a library that a named large company uses or that is clearly mass-adopted.

Medium and SEO posts, forum answers, and libraries without such adoption stay out of the file.

Before settling for fewer than two players, search at least the engineering blogs and docs of the large companies most likely to face this shape, the relevant RFCs and standards, and paper search (Google Scholar or the ACM/USENIX libraries). The step is done when exactly one of these holds:

- 2–3 confirmed players;
- exactly 1 confirmed player, written up, plus the places you searched for more;
- 0 players: the section reads `Not found at large players` and lists where you searched.

## 3. Terms

Pull the key words of the giants' solutions. For each: the word, its meaning in one plain sentence, and the question it raises for the caller's task ("idempotency key: the client sends a key, the server recognises a retry by it. Who generates the key here?"). With 0 players, the section reads `None: no large-player solution to draw terms from`.

## 4. File

Write one Markdown file to the path the caller gave. Without one, save it where the repo keeps such notes (a `research/` or `docs/` folder); with no such convention, pick a sensible place and say where. Use this format:

```markdown
# Reframe: <the caller's question>

## Shape
<one sentence>

## How large players solved it
- **<source: company, standard, paper, book or library>**: <solution in 1–2 sentences>. Differs from ours: <how>. <primary-source link>

## Terms
- **<word>**: <meaning>. Question for this task: <question>
```

## Report

Reply in 1–2 lines: the file path and the gist with links ("<source A> and <source B>: <shared solution in a few words>; <links>"), or `Not found at large players`.

Idea adapted from the `reframe` skill in pstack (MIT).
