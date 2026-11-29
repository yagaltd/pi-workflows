spec: task
name: workflow-loop-docs
tags: [docs, wiring, benchmark]
verify: "bun test tests/prompt-doctrine.test.ts tests/gen-docs.test.ts tests/mise-tasks.test.ts && mise exec -- bash scripts/docs-lint.sh && bash scripts/check-drift.sh"
max-rounds: 2
---

## Intent

Document the workflow-loop benchmark and pin its opt-in boundary, generated wiring, and docs budget.

## Decisions

- README documents replay vs owner-run record mode and two-file report usage.
- Architecture describes fixture → runner → JSONL parser → metrics → report.
- Canon records the benchmark command surface without making it a gate.
- Docs policy records generated command/mise wiring expectations.
- No CI gate and no model call during tests.

## Boundaries

### Allowed Changes
- .workflows/specs/task-3.spec
- README.md
- docs/architecture.md
- docs/canon.md
- templates/DOCS-POLICY.md
- scripts/docs-lint-baseline.json
- tests/prompt-doctrine.test.ts
- tests/gen-docs.test.ts
- tests/mise-tasks.test.ts
- tests/workflow-loop-fixture.test.ts
- tests/final-integration.test.ts

### Forbidden
- scripts/bench-workflow-loop.ts
- fixtures/**
- CHANGELOG.md
- package.json
- any path outside Allowed Changes

## Completion Criteria

Scenario: benchmark docs surface is current
  Test: test_benchmark_docs_surface
  Given README, architecture, canon, and docs policy
  When docs are read
  Then the benchmark command, replay/record boundary, and report usage are described
  And no claim turns the benchmark into a gate

Scenario: no CI gate is added
  Test: test_no_benchmark_ci_gate
  Given CI and pre-commit surfaces
  When their wiring is read
  Then bench-workflow-loop is not invoked automatically
  And no model call occurs in the test suite

Scenario: generated wiring matches shipped harness
  Test: test_gen_docs_and_mise_wiring
  Given README command table and mise task inventory
  When generated surfaces are checked
  Then documented command/task names match the shipped harness
  And tests pin the wiring without duplicating implementation

Scenario: docs baseline is clean
  Test: test_docs_baseline_clean
  Given the docs changes and regenerated baseline
  When docs-lint and drift run
  Then both exit zero with no budget rise
