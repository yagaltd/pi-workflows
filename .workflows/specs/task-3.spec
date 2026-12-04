spec: task
name: "archive-typellm-confidence-surface"
tags: [typellm, confidence, subtraction]
max-rounds: 2
verify: "bun test tests/judge.test.ts tests/closeout.test.ts && mise run format-check"
---

## Intent

Remove TypeLLM confidence/probability wiring from the default decision path, keep `--model-settle` opt-in, and archive the 2444-line fixture bench that never influenced a shipped decision.

## Decisions

- `scripts/closeout.mjs` default remains deterministic mechanical settle; `--model-settle` stays opt-in.
- `scripts/judge.mjs` may keep only the opt-in typesafe path; remove confidence/pYes/probability from default outputs.
- `scripts/bench-intake-triage.ts` is archived (moved out of `scripts/` into `.workflows/archive/...` or deleted) and its `.mise/tasks/bench-intake-triage` launcher removed.
- `scripts/intent-guard.mjs` and `scripts/format-chooser.mjs` lose confidence scoring if nothing else consumes it.
- No plan-level A/B measurement is added; impact remains unmeasured and is documented as such.

## Boundaries

### Allowed Changes
- `scripts/judge.mjs`
- `scripts/closeout.mjs`
- `scripts/bench-intake-triage.ts`
- `scripts/intent-guard.mjs`
- `scripts/format-chooser.mjs`
- `.mise/tasks/bench-intake-triage`
- `tests/judge.test.ts`

### Forbidden
- `scripts/flow-gates.mjs`
- `scripts/check-drift.sh`
- `scripts/wip.mjs`
- `extensions/index.ts`
- Any doc, README, CHANGELOG, or path outside the seven files above.

## Acceptance Criteria

Scenario: default settle remains mechanical
  Test: test_closeout_default_mechanical_settle
  Level: unit
  Targets: file content and filesystem state
  Test Double: none
  Given `scripts/closeout.mjs`
  When the default judge path is read
  Then `mechanicalSettle` is the default and `--model-settle` is the only opt-in switch

Scenario: confidence is not in the default path
  Test: test_judge_default_has_no_confidence
  Level: unit
  Targets: file content and filesystem state
  Test Double: none
  Given `scripts/judge.mjs`, `scripts/intent-guard.mjs`, and `scripts/format-chooser.mjs`
  When their default outputs are read
  Then `confidence`, `pYes`, and `probabilities` are absent outside the opt-in typesafe branch

Scenario: bench harness is archived
  Test: test_bench_intake_triage_archived
  Level: unit
  Targets: file content and filesystem state
  Test Double: none
  Given `scripts/bench-intake-triage.ts` and `.mise/tasks/bench-intake-triage`
  When the filesystem is checked
  Then neither path remains in the shipped scripts/tasks surface
  And no `ship-check` command references it

Scenario: verify line stays green
  Test: test_task_3_verify_line_green
  Level: unit
  Targets: file content and filesystem state
  Test Double: none
  Given the exact `verify:` command in this spec
  When it is run
  Then it exits 0

Scenario: model-settle error path reports NO-JUDGE
  Test: test_model_settle_opt_in_still_reachable
  Level: unit
  Targets: closeout --model-settle error path
  Test Double: none
  Given `--model-settle` is requested without a key
  When the judge path runs
  Then it reports NO-JUDGE loudly and fails the opt-in path check and never changes the default mechanical verdict
