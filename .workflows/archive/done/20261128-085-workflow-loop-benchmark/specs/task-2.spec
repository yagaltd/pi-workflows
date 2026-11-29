spec: task
name: workflow-loop-harness
tags: [benchmark, cli, parser]
verify: "bun test tests/bench-workflow-loop.test.ts && bash scripts/wf.sh bench-workflow-loop --help && bash scripts/check-drift.sh"
max-rounds: 2
---

## Intent

Implement the deterministic benchmark harness, launcher, mise task, JSONL parser, and before/after report using recorded fixtures for tests.

## Decisions

- Replay is default for tests; `--record` is owner-only and requires local Pi auth.
- Real runs pin model/thinking and isolate session/agent dirs.
- JSONL parser derives wall time, token totals, tool calls, reviewer rounds, and fix rounds.
- Stable outcomes only; unstable repeats are reported, never treated as pass.
- Report compares two metrics files by median and spread without pass/fail gating.

## Boundaries

### Allowed Changes
- .workflows/specs/task-2.spec
- scripts/bench-workflow-loop.ts
- scripts/wf.sh
- .mise/tasks/bench-workflow-loop
- tests/bench-workflow-loop.test.ts

### Forbidden
- fixtures/**
- docs/**
- README.md
- package.json
- mise.toml
- any path outside Allowed Changes

## Completion Criteria

Scenario: recorded replay parses metrics
  Test: test_replay_parser_metrics
  Given a recorded JSONL fixture
  When replay mode runs
  Then metrics JSON contains all schema fields
  And no model or network invocation occurs

Scenario: record mode is explicit
  Test: test_record_mode_requires_auth
  Given default invocation and `--record`
  When the CLI parses arguments
  Then default uses replay
  And `--record` requires an explicit auth-capable local environment

Scenario: JSONL usage and tool events parse
  Test: test_jsonl_usage_parsing
  Given timestamped assistant/tool entries with usage objects
  When the parser runs
  Then token totals, tool-call count, and wall time are computed
  And reviewer/fix rounds are counted from recorded events

Scenario: report compares two runs
  Test: test_report_median_spread
  Given before and after metrics JSON files
  When report mode runs
  Then medians and spreads are printed for time, tokens, rounds, and precision
  And no pass/fail verdict is emitted

Scenario: launcher and mise task are wired
  Test: test_wf_and_mise_wiring
  Given the shared launcher and mise task directory
  When help and task checks run
  Then `wf.sh bench-workflow-loop --help` exits 0
  And the mise task forwards arguments to the launcher
