# Finding Unknowns — Extended Playbook

This file holds the full user-facing prompt library and a worked end-to-end
example. The core methodology (taxonomy, phase routing, W1–W8) lives in
`SKILL.md`; read that first. Come here when you want concrete phrasings to offer
the user, or a model of how the techniques chain together on a real task.

> Source methodology: "A Field Guide to Fable: Finding Your Unknowns" by Thariq
> (Anthropic).

---

## How the user might invoke each technique

These are examples of how a user would *ask* for each move. Recognizing these
phrasings helps you route correctly; offering them back helps a user who doesn't
yet know the vocabulary.

### W1 — Blindspot Pass

```
I'm adding a new auth provider but I know nothing about the auth modules in this
codebase. Do a blindspot pass to help me figure out my relevant unknown unknowns
and help me prompt you better.
```

```
I don't know what color grading is but I need to grade this video. Teach me to
understand my unknown unknowns about color grading, so I can prompt better.
```

### W2 — Brainstorms & Prototypes

```
I want a dashboard for this data but I have no visual taste and don't know what's
possible. Make me an HTML page with 4 wildly different design directions so I can
react to them.
```

```
Before wiring anything up, make a single HTML file mocking the new editor toolbar
with fake data. I want to react to the layout before you touch the real app.
```

```
Here's my rough problem: users churn after onboarding. Search the codebase and
brainstorm 10 places we could intervene, from cheapest to most ambitious. I'll
tell you which ones resonate.
```

### W3 — Interview

```
Interview me one question at a time about anything ambiguous. Prioritize
questions where my answer would change the architecture.
```

### W4 — References

```
This Rust crate in vendor/rate-limiter implements the exact backoff behavior I
want. Read it and reimplement the same semantics in our TypeScript API client.
```

### W5 — Implementation Plan

```
Write an implementation plan in HTML, but lead with the decisions I'm most likely
to tweak: data model changes, new type interfaces, and anything user-facing. Bury
the mechanical refactoring at the bottom — I trust you on that part.
```

### W6 — Implementation Notes

```
Keep an implementation-notes.md file. If you hit an edge case that forces you to
deviate from the plan, pick the conservative option, log it under 'Deviations',
and keep going.
```

### W7 — Pitch & Explainer

```
Package the prototype, the spec, and the implementation notes into a single doc I
can drop in Slack to get buy-in. Lead with the demo GIF.
```

### W8 — Quiz

```
I want to make sure I understand everything that's happened in this change. Give
me an HTML report on the changes to read and understand — with context,
intuition, what was done — and a quiz at the bottom that I must pass.
```

---

## Worked example — the Fable launch video

A real end-to-end run. New domain (video editing), user not an expert. Notice
that the techniques are re-entrant: the run drops back into an earlier technique
the moment a later one stalls.

1. **Start from known knowns.** The code can already cut and transcribe video.
   That's the map; everything else is territory.

2. **W1 Blindspot.** "Explain how Whisper-style transcription works. Can ffmpeg
   cut ums and pauses accurately?" — converts unknown unknowns about the pipeline
   into concrete, answerable questions.

3. **W2 Prototype.** A Remotion + transcript prototype to test the word-synced UI
   *before* committing to wiring it into the real app.

4. **W1 again, mid-flight.** The video looked muted. First reflex was W2 (generate
   variations to react to) — but the user realized they couldn't even *recognize*
   what "good" looked like. So the run dropped back to W1: teach-me mode on color
   grading, building the vocabulary needed to judge the options at all.

**Lesson:** when W2 fails because the user can't judge the options, fall back to
W1 to build the judgment first. The techniques are tools you re-enter freely, not
a fixed sequence you run once.
