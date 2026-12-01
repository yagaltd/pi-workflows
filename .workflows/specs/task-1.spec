spec: task
name: ship-gate-split
tags: [review-loop, suite-split, ship-gates]
verify: "bun test tests/ship-gates.test.ts && mise run format-check && bash scripts/check-drift.sh"
max-rounds: 2
---

## Intent

Make default `bun test` fast by running the two nested full-suite ship-gates only when `PI_WORKFLOWS_SHIP_GATES=1`, and provide one `mise run ship-check` command that runs the whole ship chain with them enabled.

## Decisions

- `test_final_review_fixes_green` (tests/final-integration.test.ts) and `test_final_review_integration_gates` (tests/mise-tasks.test.ts) run only when `process.env.PI_WORKFLOWS_SHIP_GATES === "1"`; otherwise they skip loudly with the env var named in the skip reason.
- Test names and spec selectors are unchanged — only the gating wrapper changes.
- `.mise/tasks/ship-check` follows the file-task pattern: `#MISE description` line, usage comment, `set -euo pipefail`, then `dprint check --list-different`, `PI_WORKFLOWS_SHIP_GATES=1 bun test`, `bash scripts/docs-lint.sh`, `bash scripts/check-drift.sh` in one chain.
- `tests/ship-gates.test.ts` pins: both tests skip with the env named when unset; both execute when env is set (spawn a probe that asserts the env reaches them, without paying the full suite twice); the mise task exists, declares its description, and exports the env in its command text.
- No assertion inside the two ship-gate tests changes; they must still run the full nested suite when enabled.

## Boundaries

### Allowed Changes
- tests/final-integration.test.ts
- tests/mise-tasks.test.ts
- .mise/tasks/ship-check
- tests/ship-gates.test.ts

### Forbidden
- .workflows/plan.md
- .workflows/specs/
- agents/
- prompts/
- scripts/
- README.md
- docs/
- CHANGELOG.md
- any path outside Allowed Changes

## Completion Criteria

Scenario: default suite skips ship-gates loudly
  Test: test_default_suite_skips_ship_gates_loudly
  Given PI_WORKFLOWS_SHIP_GATES is unset
  When the two ship-gate test names are inspected in their source
  Then both are behind the env gate
  And the skip reason names PI_WORKFLOWS_SHIP_GATES

Scenario: env enables the gates
  Test: test_env_enables_ship_gates
  Given PI_WORKFLOWS_SHIP_GATES=1
  When the gates are probed
  Then both tests take the run path and not the skip path
  And their nested-suite behavior is unchanged

Scenario: ship-check mise task
  Test: test_ship_check_mise_task
  Given .mise/tasks/ship-check
  When it is read
  Then it carries a #MISE description
  And a usage comment
  And `set -euo pipefail`
  And the chain runs dprint, the env-enabled bun test, docs-lint and check-drift

Scenario: no assertions weakened
  Test: test_no_assertions_weakened
  Given the two ship-gate test bodies
  When they are diffed against their previous form
  Then only the gating wrapper differs
  And inner assertions are byte-identical
