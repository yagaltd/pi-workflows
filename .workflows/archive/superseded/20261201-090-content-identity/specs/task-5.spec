spec: task
name: doctrine-split-move-only
tags: [refactor, tests, move-only]
verify: "bun test tests/doctrine-split.test.ts && bun test tests/prompt-doctrine.test.ts && bash scripts/check-drift.sh"
max-rounds: 2
---

## Intent

Split the 3,200-line prompt-doctrine test file into era modules by pure moves, keeping every test body byte-identical so no pin semantics change.

## Decisions

- Content moves into `tests/doctrine/` modules grouped by plan era (one module per contiguous pin group); `tests/prompt-doctrine.test.ts` becomes a thin barrel that re-exports the modules so the original entry point and its test names keep working.
- Move-only rule: no test body, assertion, comment, or pin text may change — any conflict with concurrent edits stops the task and reports instead of editing pin text.
- `tests/doctrine-split.test.ts` pins: total test count across modules equals the original count, every original selector name still exists exactly once, and the concatenation of module bodies equals the original body modulo import/export lines and module boundaries (structural byte-identity via normalized comparison).
- Runtime must not regress: the split suite stays under the current wall time of the monolith (generous 2x ceiling to avoid flakiness).

## Boundaries

### Allowed Changes
- tests/prompt-doctrine.test.ts
- tests/doctrine/
- tests/doctrine-split.test.ts

### Forbidden
- scripts/
- tests/final-integration.test.ts
- tests/mise-tasks.test.ts
- .workflows/plan.md
- .workflows/specs/
- README.md
- CHANGELOG.md
- any path outside Allowed Changes

## Completion Criteria

Scenario: selectors preserved exactly once
  Test: test_selectors_preserved_once
  Given the split modules and the barrel
  When all test names are collected
  Then every original selector exists exactly once
  And the total test count matches the original

Scenario: bodies byte-identical
  Test: test_bodies_byte_identical
  Given the pre-split file at its merge-base revision
  When module bodies are compared after normalization of imports/exports
  Then they are byte-identical
  And no assertion line differs

Scenario: suite still green and fast enough
  Test: test_split_suite_green_fast
  When the full prompt-doctrine entry runs
  Then all tests pass
  And wall time stays under the pinned ceiling

Scenario: move-only guard
  Test: test_move_only_guard
  Given the diff of the split
  When inspected
  Then deletions match moved bodies exactly
  And no pin text was edited (zero changed assertion lines)
