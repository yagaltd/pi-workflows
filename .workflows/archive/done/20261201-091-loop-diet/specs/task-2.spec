spec: task
name: baseline-regen-docs-debt
tags: [docs, baseline, maintenance]
verify: "bun test tests/docs-debt.test.ts && mise exec -- bash scripts/docs-lint.sh && bash scripts/check-drift.sh"
max-rounds: 2
---

## Intent

Clear the stale-high baseline and the docs debt left by plan 090's landed tasks: regenerate the baseline through the gate and document bench-gates and the mechanical settle default.

## Decisions

- scripts/docs-lint-baseline.json is regenerated ONLY via `bash scripts/docs-lint.sh --write-baseline` (the gate itself records current findings); never hand-edited; after regen the committed file equals a fresh regeneration byte-for-byte (343→342-class staleness gone).
- README Gates section gains: a `mise run bench-gates` line (times the gate chain, writes schema-pinned JSON) and one sentence that the closeout settle judge defaults to deterministic mechanical findings with the model ask behind an opt-in flag.
- docs/architecture.md gate-chain paragraph gains one sentence: budget/line pins derive from committed content at runtime and task checks are task-scoped (points at the doctrine, no numbers).
- New tests/docs-debt.test.ts pins: byte-identity of the baseline, both README mentions present, architecture sentence present, and every section total within its regenerated budget.
- All prose ≤80 cols where markdownlint applies; harper total must not rise above the regenerated value.

## Boundaries

### Allowed Changes
- scripts/docs-lint-baseline.json
- README.md
- docs/architecture.md
- tests/docs-debt.test.ts
- agents/dispatch-shapes.md (T1 follow-up touch-ups only: stale shape-name refs at :186/:314, parallel-wave pre-merge reviewer exemption note)
- prompts/next.md (line 21 default wording only)

### Forbidden
- scripts/docs-lint.sh
- tests/final-integration.test.ts
- tests/prompt-doctrine.test.ts
- agents/
- skills/
- .workflows/plan.md
- .workflows/specs/
- CHANGELOG.md
- any path outside Allowed Changes

Scenario: T1 follow-up touch-ups
  Test: test_t1_followup_touchups
  Given agents/dispatch-shapes.md and prompts/next.md
  When read
  Then no stale "sequential worker→reviewer" shape-name reference remains
  And prompts/next.md no longer calls that shape the default
  And the parallel-wave section states its reviewer runs post-merge or carries an explicit exemption note

## Completion Criteria

Scenario: baseline regenerated through the gate
  Test: test_baseline_regenerated
  Given scripts/docs-lint-baseline.json
  When a fresh regeneration runs in a temp copy
  Then it equals the committed file byte-for-byte

Scenario: README documents the new gates
  Test: test_readme_documents_new_gates
  Given README.md
  When the Gates section is read
  Then `mise run bench-gates` appears
  And the mechanical settle default sentence appears

Scenario: architecture sentence present and budgets hold
  Test: test_architecture_sentence_and_budgets
  Given docs/architecture.md and the regenerated baseline
  When checked
  Then the derived-pins/task-scoped sentence exists
  And every section total is within budget
