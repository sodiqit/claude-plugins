# Dispatch protocol

Every agent of a swarm run that is not a native subagent is an Orca worker started this way. The lane lead
and the coordinator both use it. The model of every start is an actual id from the `models` snapshot of
`<run_dir>/swarm.json`, which the coordinator takes once before the first start (below); a lead uses those ids
as they are and never queries the catalog itself. `<dir>` is the directory that owns the worker: the lane directory for a
lane worker, the run directory for a lead or the judge.

## Models

| Short   | `--agent` | model    | `--effort` |
| ------- | --------- | -------- | ---------- |
| `opus`  | `claude`  | `opus`   | `high`     |
| `fable` | `claude`  | `fable`  | `xhigh`    |
| `sol`   | `codex`   | `sol`    | `high`     |
| `astra` | `codex`   | `astra`  | `high`     |

A roster value is a short name or `<agent>:<model>:<effort>`. The model part never carries a version
number, because models are always the latest generation: it is `latest`, a Codex family name (`sol`, `astra`,
`luna`, `terra`) or a Claude alias (`opus`, `fable`, `sonnet`, `haiku`). Before the first start of a run, the
coordinator takes one snapshot: for each agent in the rosters, the judge and the leads it runs
`orca agent models --agent <agent> --worktree path:<workspace> --json` once (`result.models[]`), resolves
every model part the run uses, and writes the result into `swarm.json` as `models`, a map from the short name
or `<agent>:<model part>` to the actual id:

- `latest` — the model with `isDefault: true`;
- a Codex family name — of the ids `gpt-<version>-<family>`, the one with the highest version, compared
  number by number;
- a Claude alias — the entry with that id; its `resolvedModel` is the actual id.

Every start passes the actual id from `models` as `--model` and records it in the dispatch log. A model id
the owner names in the call is passed as written. `orca agent models` failing, or a model part that does not
resolve, stops the run before any start: report it to the owner, start nothing, and do not fall back to
another model. A lead that finds a roster model missing from `models` reports it to the coordinator and
starts nothing for it.

## Steps for one worker

1. **Id**: `<role>-<short>-<nn>`, lowercase, for example `hunt-sol-03`, `vote-astra-01`.
2. **Brief**: write `<dir>/briefs/<id>.md`: [worker-brief.md](worker-brief.md) with its placeholders filled,
   then the method's prompt for that role, assembled exactly as the method says (verbatim blocks included).
   Before you write it, load the `writing-for-agents` skill with the Skill tool (in Codex, invoke
   `$writing-for-agents`) and write it by that skill. The brief template and the method's verbatim blocks
   stay as they are; the skill covers the text you write into them.
3. **Scratch**: create `<dir>/agents/<id>/scratch/`.
4. **Start**:
   `orca orchestration worker-start --spec-file <dir>/briefs/<id>.md --task-title "<run>/<lane> <id>" --worktree path:<workspace> --agent <agent> --model <model> --effort <effort> --json`.
   Keep at most 4 of your workers running at one time. Start every independent worker up to that cap, then
   end your turn. Orca wakes you; never poll.
5. **Result**: on `worker_done`, read the result file the brief named. Copy its exact bytes to
   `<dir>/results/<id>.<ext>`. A missing or unparsable result is **malformed**: apply the method's rule for
   a malformed or failed agent.
6. **Transcript**:
   `node <skill>/scripts/save-transcript.mjs "<marker>" <dir>/transcripts/<id>`. The marker is a text that
   only this worker's brief holds: `<dir>/agents/<id>/scratch/` for a lane worker, the first heading line of
   the brief for a lead (`` Lane lead: `<lane>`, run `<run_dir>` ``) or the judge
   (`` Judge of swarm run `<run_dir>` ``).
   A failure here goes to `NOTES.md`; it never stops the run.
7. **Log**: append one JSON line to `<dir>/dispatches.jsonl`: `id`, `role`, `agent`, `model`, `effort`,
   `dispatch_id`, `scope` (units, focus area or candidate ids), `outcome` (`ok`, `malformed`, `failed`,
   `lost`), `started_at`, `ended_at`.

A worker that stops without `worker_done` gets one `orca orchestration send` to steer it. If it still does not
report, it is `failed`.
