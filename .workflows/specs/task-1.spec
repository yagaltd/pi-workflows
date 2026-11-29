spec: task
name: workflow-loop-fixture
tags: [benchmark, fixture, hidden-checker]
verify: "bun test tests/workflow-loop-fixture.test.ts && bash scripts/check-drift.sh"
max-rounds: 2
---

## Intent

Create the fixed small-task fixture, hidden correctness checker, recorded replay artifact, and metrics JSON schema for the workflow-loop benchmark.

## Decisions

- Fixture prompt and checker are separate; prompt never contains checker details.
- Seeded defects are known only to the checker and test fixtures.
- Metrics schema fields are fixed: runId, commit, model, thinking, repeat, wallMs, tokens.input/output/total, toolCalls, reviewerRounds, fixRounds, seededDefectsFound, escapedDefects, finalGatePass, stability.
- Replay mode is deterministic and needs no key or network.
- Hidden checker computes precision and escaped defects from deterministic fixture results.

## Boundaries

### Allowed Changes
- .workflows/specs/task-1.spec
- fixtures/workflow-loop/**
- tests/workflow-loop-fixture.test.ts

### Forbidden
- scripts/**
- docs/**
- README.md
- package.json
- mise.toml
- any path outside Allowed Changes

## Completion Criteria

Scenario: seeded defects are hidden
  Test: test_fixture_seeded_defects_hidden
  Given the fixture prompt and hidden checker
  When their files are read
  Then seeded defect identifiers appear only in checker/fixture metadata
  And no checker identifier appears in the agent prompt

Scenario: metrics schema is complete
  Test: test_metrics_schema_complete
  Given the declared schema fixture
  When schema validation runs
  Then every required metric field is present with its declared type
  And no extra field is silently accepted

Scenario: replay is hermetic
  Test: test_replay_no_model_network
  Given the recorded replay artifact
  When replay mode runs in tests
  Then no model call, key lookup, or network request occurs
  And the same input yields the same metrics

Scenario: checker computes precision and escapes
  Test: test_checker_precision_and_escapes
  Given seeded defects and recorded checker findings
  When the hidden checker runs
  Then seededDefectsFound and escapedDefects match the fixture truth
  And precision is derived only from those values
