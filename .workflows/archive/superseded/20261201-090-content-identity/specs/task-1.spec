spec: task
name: bench-gates-timing
tags: [metrics, gates, timing]
verify: "bun test tests/bench-gates.test.ts && mise run format-check && bash scripts/check-drift.sh"
max-rounds: 2
---

## Intent

Record wall-clock cost of the mechanical gate chain so regressions are visible: one command times each gate and emits a schema-pinned JSON artifact.

## Decisions

- `scripts/bench-gates.ts` is a Bun script: default runs dprint check, docs-lint, check-drift sequentially; `--suite` additionally times the full bun test; each gate records name, wall ms, exit code; JSON output has exactly runAt, gates, totalMs fields; `--out <file>` writes the artifact, stdout gets the same JSON by default.
- `.mise/tasks/bench-gates` follows the file-task pattern: #MISE description, usage comment, set -euo pipefail, forwards "$@" to the script.
- Tests are hermetic: they stub the gate commands (or time a trivial in-process chain) — no model, no network, no key; a schema test pins field names and types; an exit-propagation test pins non-zero gate exit → script exit non-zero with JSON still emitted.
- The script never mutates the repo (read-only gates only).

## Boundaries

### Allowed Changes
- scripts/bench-gates.ts
- .mise/tasks/bench-gates
- tests/bench-gates.test.ts

### Forbidden
- .workflows/plan.md
- .workflows/specs/
- scripts/closeout.mjs
- scripts/docs-lint.sh
- tests/final-integration.test.ts
- README.md
- CHANGELOG.md
- any path outside Allowed Changes

## Completion Criteria

Scenario: schema-pinned JSON output
  Test: test_bench_gates_schema_pinned
  Given scripts/bench-gates.ts
  When it runs against stubbed fast gates
  Then the JSON has runAt, gates, totalMs
  And each gate entry has name, ms, exit
  And totalMs equals the sum of gate ms within tolerance

Scenario: exit propagation
  Test: test_bench_gates_exit_propagation
  Given a stubbed failing gate
  When bench-gates runs
  Then the script exits non-zero
  And still emits the JSON artifact

Scenario: no side effects or network
  Test: test_bench_gates_no_side_effects
  Given the script and the mise task
  When they are scanned
  Then no model or network call exists
  And the mise task carries a description, usage comment and strict shell mode
