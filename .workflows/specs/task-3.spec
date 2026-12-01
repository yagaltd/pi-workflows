spec: task
name: ship-check-docs
tags: [review-loop, docs]
verify: "bun test tests/ship-gates-docs.test.ts && mise exec -- bash scripts/docs-lint.sh && bash scripts/check-drift.sh"
max-rounds: 2
---

## Intent

Document the ship-check command and the recorded-evidence review flow where readers look: README Gates section and the architecture repo-gate-chain paragraph.

## Decisions

- README Gates section gains `mise run ship-check` with a one-line description (full ship chain, runs ship-only gates) and one sentence that reviewer dispatches carry recorded gate outputs.
- `docs/architecture.md` repo gate chain paragraph gains the default-suite vs ship-check split sentence.
- `tests/ship-gates-docs.test.ts` pins both mentions (README contains `ship-check` inside the Gates section; architecture contains the split sentence).
- `scripts/docs-lint-baseline.json` changes only through the gate if the new prose exceeds a file budget; never by hand.

## Boundaries

### Allowed Changes
- README.md
- docs/architecture.md
- scripts/docs-lint-baseline.json
- tests/ship-gates-docs.test.ts

### Forbidden
- .workflows/plan.md
- .workflows/specs/
- agents/
- prompts/
- tests/final-integration.test.ts
- tests/mise-tasks.test.ts
- CHANGELOG.md
- any path outside Allowed Changes

## Completion Criteria

Scenario: README documents ship-check
  Test: test_readme_ship_check
  Given README.md Gates section
  When it is read
  Then it contains `mise run ship-check`
  And it mentions recorded gate outputs

Scenario: architecture documents the split
  Test: test_architecture_split_sentence
  Given docs/architecture.md repo gate chain paragraph
  When it is read
  Then it states the default suite skips ship-only gates
  And ship-check runs them

Scenario: docs stay clean
  Test: test_docs_clean
  Given the docs changes
  When docs-lint and check-drift run
  Then both exit 0
  And the baseline is unchanged or regenerated only through the gate
