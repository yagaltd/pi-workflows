# Review — task-2
Task: Deterministic checker + tests · Contract: .workflows/specs/task-2.spec

## Round 1 — 2026-11-28 · reviewer

**ok: false**

Findings:
1. [P1] `mise run format-check` fails on the newly added checker and test file inside Allowed Changes. Fix by running the repo's pinned dprint formatter on those files.
2. [P1] Legacy `test_rust_gate_no_forbidden_changes` fails because `.mise/tasks/design-matrix` is a legitimate new allowed surface. Orchestrator expanded Allowed Changes to include `tests/prompt-doctrine.test.ts`; update that pin truthfully without weakening the guard.

## Round 2 — 2026-11-28 · reviewer
**ok: true**

Evidence: lifecycle PASS 7/7; tdd-guard lint/verify PASS; exact Verify line PASS for task-2 surfaces (7 tests, lower fixture, drift). Pinned dprint formatting applied to new checker/test files; legacy forbidden-path pin recognizes `.mise/tasks/design-matrix`. Docs-lint baseline debt from new task-1 docs is orchestrator/TASK-3 scoped, not a TASK-2 finding.
