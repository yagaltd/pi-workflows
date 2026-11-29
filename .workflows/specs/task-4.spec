spec: task
name: workflow-loop-final-fixes
tags: [benchmark, fix, final-review]
verify: "bun test tests/workflow-loop-final-fixes.test.ts && bash scripts/wf.sh bench-workflow-loop --help && bash scripts/check-drift.sh"
max-rounds: 2
---

## Intent

Fix the seven evidence-backed defects found in the final review of the workflow-loop harness.

## Decisions

- JSONL parser accepts real Pi `message`/`message_update` rows, nested `toolCall` content, and `totalTokens` usage while retaining the recorded synthetic vocabulary.
- `--record` stages an isolated copy of a minimal fixture workspace and runs Pi there; never in the pi-workflows repo root.
- `--record` scores the staged workspace with the hidden checker and populates seededDefectsFound, escapedDefects, and finalGatePass.
- README replay command uses a real `.jsonl` session fixture that the harness can parse.
- `--record --baseline <file>` works without `--jsonl`.
- Every temporary session, agent, and workspace directory is removed after each repeat, including on failure.
- Fixture replay preserves every schema-required metric field, including finalGatePass and stability.

## Boundaries

### Allowed Changes
- .workflows/specs/task-4.spec
- scripts/bench-workflow-loop.ts
- fixtures/workflow-loop/**
- tests/workflow-loop-final-fixes.test.ts
- README.md

### Forbidden
- .workflows/plan.md
- docs/**
- scripts/wf.sh
- CHANGELOG.md
- package.json
- any path outside Allowed Changes

## Completion Criteria

Scenario: real Pi JSONL parses
  Test: test_real_pi_jsonl_usage_vocabulary
  Given session rows of type message and message_update with totalTokens and nested toolCall content
  When replay parses them
  Then token totals and tool-call count are non-zero and match the recorded values
  And synthetic recorded rows still parse

Scenario: record stages a fixture workspace
  Test: test_record_stages_fixture_workspace
  Given a stubbed Pi CLI and fake local auth
  When --record runs
  Then the stub's recorded cwd is a staged fixture workspace containing src/parse-tags.ts
  And the pi-workflows repo root is never the Pi cwd

Scenario: record scores the fixture
  Test: test_record_scores_fixture
  Given a stubbed Pi that clears one seeded marker in the staged workspace
  When --record writes metrics
  Then seededDefectsFound and escapedDefects match the hidden checker
  And finalGatePass is false when escaped defects remain

Scenario: README replay example works
  Test: test_readme_replay_example
  Given README's replay command
  When its `--jsonl` path is resolved and replay runs
  Then the file exists and is JSONL
  And replay exits 0 with all required metric fields

Scenario: baseline shorthand works
  Test: test_baseline_shorthand_without_jsonl
  Given fake auth and stubbed Pi
  When --record --baseline <file> runs without --jsonl
  Then metrics are written to the baseline file
  And no usage error is emitted

Scenario: temporary directories are cleaned
  Test: test_record_temp_dirs_cleaned
  Given an isolated TMPDIR and stubbed Pi
  When --record succeeds and when it fails
  Then no bench-workflow-loop temp session, agent, or workspace directories remain

Scenario: fixture replay keeps schema fields
  Test: test_fixture_replay_schema_complete
  Given the recorded replay artifact and metrics schema
  When replayFixture returns metrics
  Then every schema-required field is present
  And finalGatePass and stability are preserved
