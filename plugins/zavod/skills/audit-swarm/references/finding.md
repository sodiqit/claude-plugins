# Common finding format

Each lane keeps its native output as the method wrote it. Its `export.mjs` reads that output and writes
`<lane_dir>/export.json`; the judge writes `swarm/findings.json` in the same shape. Nothing else is shared
between lanes.

```json
{
  "lane": "cloudflare",
  "mode": "swarm | plain",
  "findings": [
    {
      "id": "cloudflare:<native id>",
      "title": "...",
      "verdict": "confirmed | needs_validation | rejected",
      "severity": "critical | high | medium | low | informational | null",
      "root_cause": "...",
      "locations": [{ "file": "path/relative/to/target", "line": 0 }],
      "native": { "file": "findings.json", "id": "<native id>" },
      "found_by": ["<agent>:<model>"],
      "verified_by": ["<agent>:<model>"]
    }
  ]
}
```

- `file` is relative to the target root.
- `found_by` and `verified_by` come from `<lane_dir>/attribution.json`, which the lane lead writes:
  `{ "<native id>": { "found_by": [...], "verified_by": [...] } }`. A plain run has no roster and writes
  none; the export then gives `["plain"]`.
- In `swarm/findings.json` each finding adds `lanes` (the lanes that reported the root cause),
  `members` (the lane finding ids it merges), `agreement` (`consensus`, `contradiction`, `unique`) and
  `judge_note`.
