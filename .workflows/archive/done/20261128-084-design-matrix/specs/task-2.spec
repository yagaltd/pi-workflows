spec: task
name: "design-matrix-checker"
tags: [design, checker, launcher]
verify: "bun test tests/design-matrix.test.ts && bash scripts/wf.sh design-matrix check tests/fixtures/design-matrix/lower.md && bash scripts/check-drift.sh"
max-rounds: 2
---

## Intent

Add a deterministic checker that parses a design-matrix artifact and classifies its shape without invoking a model or mutating files.

## Decisions

- Check mode is read-only and exits 0 clean / 1 malformed or coupled-as-declared / 2 tool error.
- Classification uses the declared FR/DP order; no silent permutation.
- Diagonal: marks only i==j and every FR has at least one DP; lower: marks only j<=i; upper: marks only j>=i; coupled: marks outside the declared triangle.
- Malformed includes missing FR/DP declarations, duplicate IDs, unknown mark values, empty FR rows, or missing matrix section.
- Expose through the shared launcher and a mise file task.

## Boundaries

### Allowed Changes
- .workflows/specs/task-2.spec
- scripts/design-matrix.mjs
- scripts/wf.sh
- .mise/tasks/design-matrix
- tests/design-matrix.test.ts
- tests/prompt-doctrine.test.ts
- tests/fixtures/design-matrix/**

### Forbidden
- .workflows/plan.md
- prompts/**
- skills/**
- docs/**
- README.md
- package.json
- mise.toml
- any path not listed in Allowed Changes

## Completion Criteria

Scenario: diagonal matrix passes
  Test: test_diagonal_matrix
  Given a matrix with marks only on the diagonal
  When the checker runs
  Then it reports diagonal and exits 0

Scenario: lower triangular matrix passes
  Test: test_lower_triangular_matrix
  Given a matrix with marks only at or below the diagonal
  When the checker runs
  Then it reports lower-triangular and exits 0

Scenario: upper triangular matrix passes
  Test: test_upper_triangular_matrix
  Given a matrix with marks only at or above the diagonal
  When the checker runs
  Then it reports upper-triangular and exits 0

Scenario: coupled matrix fails
  Test: test_coupled_matrix
  Given a matrix with marks on both sides of the declared triangle
  When the checker runs
  Then it reports coupled-as-declared and exits 1

Scenario: malformed matrix fails
  Test: test_malformed_matrix
  Given duplicate DP ids or unknown marks
  When the checker runs
  Then it names the malformed finding and exits 1

Scenario: order dependence is explicit
  Test: test_order_dependence_warning
  Given a coupled matrix
  When the checker reports it
  Then output states that classification is relative to declared order

Scenario: check mode never writes
  Test: test_checker_never_writes
  Given a valid matrix artifact
  When check mode runs
  Then no file in the fixture tree changes
  And the launcher and mise task forward the same command
