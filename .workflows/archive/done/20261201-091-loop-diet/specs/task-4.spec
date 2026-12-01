spec: task
name: declared-surfaces-registry
tags: [containment, registry, allowlist]
verify: "bun test tests/declared-surfaces.test.ts tests/final-integration.test.ts && bash scripts/check-drift.sh"
max-rounds: 2
---

## Intent

Replace the per-plan hardcoded allowlist blocks with one derived registry: a path is allowed exactly when a plan or spec declares it (or it is SHIP-owned), so future plans stop requiring allowlist adjudications.

## Decisions

- `scripts/declared-surfaces.ts` exports a cached parser: it reads archived plan bundles and the live plan for `**Allowed**` task lines, and every spec's `### Allowed Changes` bullet list, expands glob entries conservatively (only `**` directory wildcards already used in the repo), unions them with the existing SHIP_OWNED constant, and exposes `isDeclared(path)`.
- `tests/final-integration.test.ts` guards call the registry instead of the six hardcoded "declared surfaces" blocks; the blocks are deleted.
- Detection power is proven by tests: a path declared nowhere (a seeded fake path) must return false; SHIP_OWNED paths return true; a path from an archived plan's Allowed returns true.
- Performance: parsing is memoized per process; one full parse under 100ms on this repo (pinned with a generous 1s ceiling to avoid flakiness).
- The registry is strictly derived — it contains no hand-maintained path list beyond the pre-existing SHIP_OWNED constant.

## Boundaries

### Allowed Changes
- scripts/declared-surfaces.ts
- tests/final-integration.test.ts
- tests/declared-surfaces.test.ts
- tests/ship-gates.test.ts (snapshot re-pin ONLY: swap the six allowlist lines to the registry-driven body; all other snapshot lines and assertions byte-identical)

### Forbidden
- .workflows/plan.md
- .workflows/specs/
- scripts/closeout.mjs
- tests/prompt-doctrine.test.ts
- README.md
- CHANGELOG.md
- any path outside Allowed Changes

## Completion Criteria

Scenario: declared path accepted
  Test: test_declared_path_accepted
  Given an archived plan Allowed entry (a known fixture path)
  When isDeclared runs
  Then it returns true

Scenario: undeclared path rejected
  Test: test_undeclared_path_rejected
  Given a seeded fake path that no plan or spec declares
  When isDeclared runs
  Then it returns false

Scenario: guards use the registry
  Test: test_guards_use_registry
  Given tests/final-integration.test.ts
  When the two guard tests are read
  Then they call the registry
  And no per-plan hardcoded allowlist block remains

Scenario: derived and fast
  Test: test_registry_derived_and_fast
  Given scripts/declared-surfaces.ts
  When it is scanned
  Then it contains no hand-maintained path array beyond the ship-owned constant
  And one parse completes under the pinned ceiling
