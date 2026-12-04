spec: task
name: "scope-wip-proof-and-update-docs"
tags: [wip, check-drift, docs]
max-rounds: 2
verify: "mise run ship-check && bash scripts/wf.sh archive-check .workflows/archive/done/20261204-093-gate-subtraction"
---

## Intent

Keep WIP proof but stop `scripts/check-drift.sh` section 13 from cascading on unrelated docs edits; update the three declared docs for the reduced gate chain.

## Decisions

- `scripts/wip.mjs` remains the source of truth for batch state; no state file is hand-edited.
- `scripts/check-drift.sh` section 13 gates only the active plan's WIP proof path, not every doc edit.
- `docs/architecture.md` describes the thin spine and names the removed shim.
- `README.md` lists only shipped commands/tasks.
- `CHANGELOG.md` carries `v0.15.33` and `plan 20261204-093`.
- `scripts/check-archive.sh` still validates the declared docs paths and CHANGELOG Plan ID.

## Boundaries

### Allowed Changes
- `scripts/check-drift.sh`
- `scripts/wip.mjs`
- `tests/check-drift.test.ts`
- `docs/architecture.md`
- `README.md`
- `CHANGELOG.md`

### Forbidden
- `extensions/index.ts`
- `scripts/flow-gates.mjs`
- `scripts/docs-lint.sh`
- `scripts/judge.mjs`
- Any path outside the six files above.

## Acceptance Criteria

Scenario: unrelated doc edit does not cascade WIP failures
  Test: test_check_drift_wip_section_scoped
  Level: unit
  Targets: file content and filesystem state
  Test Double: none
  Given an active shipped or absent WIP batch and a one-line doc edit
  When `scripts/check-drift.sh` section 13 runs
  Then it skips or passes without staging every unrelated doc edit into `verified_files`

Scenario: WIP proof still blocks an unreviewed batch
  Test: test_wip_awaiting_review_still_blocks
  Level: unit
  Targets: file content and filesystem state
  Test Double: none
  Given an active `awaiting-review` batch for the current plan
  When `scripts/wip.mjs status` and section 13 are read
  Then the unreviewed batch is still refused before SHIP

Scenario: declared docs are updated
  Test: test_plan_093_docs_impact_declared
  Level: unit
  Targets: file content and filesystem state
  Test Double: none
  Given `docs/architecture.md`, `README.md`, and `CHANGELOG.md`
  When each is read
  Then architecture names the reduced chain, README matches shipped tasks, and CHANGELOG contains `20261204-093`

Scenario: ship chain and archive gate stay green
  Test: test_task_5_verify_line_green
  Level: unit
  Targets: file content and filesystem state
  Test Double: none
  Given the exact `verify:` command in this spec
  When it is run
  Then it exits 0

Scenario: unreviewed WIP batch fails SHIP
  Test: test_unreviewed_wip_batch_fails_ship
  Level: unit
  Test Double: none
  Targets: WIP error path
  Given an active awaiting-review batch
  When SHIP is attempted
  Then it fails with the unreviewed-batch reason
