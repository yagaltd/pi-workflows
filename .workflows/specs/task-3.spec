spec: task
name: derived-numeric-pins
tags: [pins, content-identity, budgets]
verify: "bun test tests/derived-pins.test.ts tests/final-integration.test.ts tests/mise-tasks.test.ts && bash scripts/check-drift.sh"
max-rounds: 2
---

## Intent

Reuse the surviving red tests from the aborted plan 090 (branch subagents/run_mx4smjo1_1vbvlx/task_1 carries tests/derived-pins.test.ts, 3/4 red with the documented budget-shaped-literal pattern) and remove duplicated hardcoded numeric pins: budgets and line counts derive from committed content at runtime, while detection power (a rise still fails) is preserved through byte-identity and docs-lint.

## Decisions

- Hardcoded numeric budget constants in the three files (markdownlint/harper totals, per-file ceilings, prompt line-count ceilings) are replaced by values read at runtime from scripts/docs-lint-baseline.json and the target file contents.
- A byte-identity check asserts a freshly regenerated baseline equals the committed baseline (drift = finding); docs-lint remains the actual-over-budget enforcer, so a real rise still fails the chain.
- Literal base-SHA pins (e.g. the plan-083 task-4 base) become runtime lookups via git rev-list against a stable tag or message anchor instead of a hex literal, so future history rewrites cannot strand them.
- Detection-power tests: a seeded rise (temp baseline with a lower number) must still fail; a seeded unchanged tree must pass.
- New tests/derived-pins.test.ts pins: no bare numeric budget/line-count constants remain in the three files (a regex over budget-shaped literals), byte-identity holds, SHA pins are derived.

## Boundaries

### Allowed Changes
- scripts/docs-lint-raises.json (adjudicated: justified-raise ledger; budget + plan + justification, no typed test constants)
- tests/final-integration.test.ts
- tests/prompt-doctrine.test.ts
- tests/mise-tasks.test.ts
- tests/derived-pins.test.ts

### Forbidden
- scripts/docs-lint-baseline.json
- scripts/docs-lint.sh
- scripts/declared-surfaces.ts
- .workflows/plan.md
- .workflows/specs/
- README.md
- CHANGELOG.md
- any path outside Allowed Changes

## Completion Criteria

Scenario: constants derived not hardcoded
  Test: test_no_bare_budget_constants
  Given the three test files
  When scanned for budget-shaped numeric literals
  Then none remain as hardcoded expectations
  And values are read from the baseline or file contents at runtime

Scenario: byte identity holds
  Test: test_baseline_byte_identity
  Given scripts/docs-lint-baseline.json
  When it is regenerated in memory from the current tree
  Then it equals the committed file byte-for-byte

Scenario: a seeded rise still fails
  Test: test_seeded_rise_still_fails
  Given a temp baseline with one lowered budget
  When the derived-pin logic runs against it
  Then it reports a finding (detection power preserved)

Scenario: SHA pins derived at runtime
  Test: test_sha_pins_derived
  Given the plan-083 base reference in tests/final-integration.test.ts
  When it is read
  Then it resolves via git at runtime
  And no 7-or-more hex literal pin remains
