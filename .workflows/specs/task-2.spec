spec: task
name: deterministic-settle
tags: [closeout, judge, determinism]
verify: "bun test tests/closeout-settle.test.ts && bash scripts/check-drift.sh"
max-rounds: 2
---

## Intent

Make the closeout settle judge deterministic by default: findings derive mechanically from the report's own sections; the model ask becomes opt-in advisory.

## Decisions

- `closeout.mjs judge` default path performs zero network calls: it parses the report file for the section markers (Shipped, Deviations, Discoveries, Deferred, Watch, Next moves) and emits one finding per missing or empty section, plus findings for plan markers referenced but absent (e.g. a DEFERRED line promised by the plan yet absent from the report).
- `--model-settle` flag re-enables the existing typesafe `ask` path unchanged, still advisory (exit codes unchanged: 0 no findings, 1 findings, 2 usage).
- Two consecutive runs on the same report must produce byte-identical verdict JSON (determinism test with the same input twice).
- The report format and the content-fact `judge ask` used by review flows are untouched.

## Boundaries

### Allowed Changes
- scripts/closeout.mjs
- tests/closeout-settle.test.ts
- tests/closeout.test.ts (legacy judge test: adapt to the --model-settle flag only)

### Forbidden
- scripts/judge.mjs
- prompts/review.md
- .workflows/plan.md
- .workflows/specs/
- README.md
- CHANGELOG.md
- any path outside Allowed Changes

## Completion Criteria

Scenario: mechanical settle without network
  Test: test_mechanical_settle_no_network
  Given a fixture report file
  When `closeout.mjs judge --plan <fixture> --report-file <fixture>` runs without model flags
  Then it exits 0 or 1 with findings derived from sections
  And no network-capable call path executes (the ask module is not imported on this path)

Scenario: byte-identical determinism
  Test: test_settle_byte_identical
  Given the same report
  When judge runs twice
  Then both verdict JSON outputs are byte-identical

Scenario: missing section yields a named finding
  Test: test_missing_section_finding
  Given a report lacking the Deferred section content
  When judge runs
  Then a finding names that section
  And exit code is 1

Scenario: model path preserved behind flag
  Test: test_model_settle_flag_preserved
  Given scripts/closeout.mjs
  When it is scanned
  Then the model ask path still exists behind the model-settle flag
  And the default path contains no ask invocation
