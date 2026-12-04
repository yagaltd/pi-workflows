spec: task
name: "remove-per-spec-guard-shim"
tags: [flow-gates, agent-spec, subtraction]
max-rounds: 2
verify: "bun test tests/gate-subtraction.test.ts && mise run format-check"
---

## Intent

Replace `scripts/flow-gates.mjs`'s temp-dir-per-spec workaround with one `agent-spec guard` call plus one lifecycle per spec, and delete the three test files that pinned the shim.

## Decisions

- `agent-spec 0.3.5` has no `guard --spec`; use `guard --spec-dir .workflows/specs --code . --change-scope staged` once.
- One `agent-spec lifecycle <spec> --code . --format json` per spec replaces per-spec staging.
- `extensions/index.ts` `lintPlan` and `contract-not-at-head` stay unchanged.
- Delete `tests/dispatch-contract.test.ts`, `tests/flows-gates.test.ts`, and `tests/contract-format-rules.test.ts`; replace their checks with one surviving test file under `tests/gate-subtraction.test.ts/**` that carries the five exact `Test:` selectors and mirrors every Allowed boundary path.
- No new compatibility shim, version probe, or temp-dir staging remains.

## Boundaries

### Allowed Changes
- `scripts/flow-gates.mjs`
- `prompts/verify.md`
- `tests/dispatch-contract.test.ts`
- `tests/flows-gates.test.ts`
- `tests/contract-format-rules.test.ts`
- `tests/gate-subtraction.test.ts/**`

### Forbidden
- `extensions/index.ts`
- `scripts/wip.mjs`
- `scripts/check-drift.sh`
- Any doc, README, CHANGELOG, or path outside the Allowed Changes paths above.

## Acceptance Criteria

Scenario: flow-gates has no temp-dir staging
  Test: test_flow_gates_no_staged_spec_dirs
  Level: unit
  Targets: file content and filesystem state
  Test Double: none
  Given `scripts/flow-gates.mjs`
  When its source is read
  Then `stagedSpecDirs`, `SPEC_GUARD_DEGRADED`, and `mkdtemp` are absent and no temp-dir staging helper remains
  And `agent-spec guard --spec-dir` and `agent-spec lifecycle` are present

Scenario: shim test files are gone
  Test: test_per_spec_shim_tests_deleted
  Level: unit
  Targets: file content and filesystem state
  Test Double: none
  Given `tests/dispatch-contract.test.ts`, `tests/flows-gates.test.ts`, and `tests/contract-format-rules.test.ts`
  When the filesystem is checked
  Then none of the three files exist

Scenario: narrow dispatch guards remain
  Test: test_lint_plan_and_contract_at_head_remain
  Level: unit
  Targets: file content and filesystem state
  Test Double: none
  Given the dispatcher source
  When `lintPlan` and `contract-not-at-head` are read
  Then both selectors remain present and unchanged
  And `gateCommandsFor` still derives contract paths from task numbers

Scenario: verify line and formatting exit zero
  Test: test_task_2_verify_line_green
  Level: unit
  Targets: file content and filesystem state
  Test Double: none
  Given the exact `verify:` command in this spec
  When it is run
  Then it exits 0

Scenario: missing spec directory fails loudly
  Test: test_flow_gates_empty_specs_dir_fails
  Level: unit
  Targets: flow-gates error path
  Test Double: none
  Given an empty spec directory
  When the contract gate runs
  Then it exits non-zero with `no specs found`
