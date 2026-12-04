spec: task
name: "gate-subtraction-replay"
tags: [measurement, gates, scout]
max-rounds: 2
---

## Intent

Produce a replay artifact that classifies the last five archived plans' failures and records current vs reduced-chain timings, so gate subtraction is evidence-led rather than speculative.

## Decisions

- Classify each failure as `worker-defect`, `gate-false-positive`, or `bookkeeping` using `.workflows/reviews/*.md`, `.workflows/LOG.md` and commit subjects.
- Capture the current chain from `/tmp/092-bench.json` and the reduced-chain projection from `scripts/bench-gates.ts`.
- Keep `agent-spec lifecycle`, `guard`, `bun test`, `dprint`, minimal docs/drift, WIP proof, mechanical settle, and post-merge reviewer in the reduced chain.

## Boundaries

### Allowed Changes
- `.workflows/reviews/gate-subtraction-replay.md`

### Forbidden
- Production scripts, tests, prompts, docs, plan files, or any path outside the single replay artifact.

## Acceptance Criteria

Scenario: replay artifact exists with all three classifications
  Test: test_gate_subtraction_replay_classifies_last_five_plans
  Level: unit
  Targets: file content and filesystem state
  Test Double: none
  Given the five most recent archived plan bundles
  When the replay artifact is read
  Then it names every plan and assigns at least one `worker-defect`, `gate-false-positive`, or `bookkeeping` label per observed failure

Scenario: current and reduced timings are recorded
  Test: test_gate_subtraction_replay_records_timings
  Level: unit
  Targets: file content and filesystem state
  Test Double: none
  Given the recorded bench output and the reduced-chain projection
  When the replay artifact is read
  Then it records dprint, docs-lint, check-drift, full suite, and total milliseconds for the current chain
  And it states the reduced-chain projection separately without claiming a measured runtime

Scenario: known true positives are preserved
  Level: unit
  Test Double: none
  Targets: replay artifact content
  Test: test_gate_subtraction_replay_names_real_catches
  Level: unit
  Targets: file content and filesystem state
  Test Double: none
  Given the pre-commit TMPDIR bug, T3 deleted raise, unrecorded grant, and plan-lint drift
  When the replay artifact is read
  Then each is named as a `worker-defect` or `gate-false-positive` that the thin spine must still catch

Scenario: replay artifact error path is missing classifications
  Test: test_gate_subtraction_replay_rejects_missing_classification
  Level: unit
  Test Double: none
  Targets: replay artifact error handling
  Given a replay row with no classification
  When the replay artifact is validated
  Then it fails the classification check
