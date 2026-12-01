spec: task
name: lean-flow-doctrine
tags: [workflow, dispatch, review]
verify: "bun test tests/lean-flow.test.ts && bash scripts/agents-lint.sh AGENTS.md && bash scripts/check-drift.sh"
max-rounds: 2
---

## Intent

Codify the owner's loop diet into the doctrine files so the next plan executes lean: tester only for RED/RISKY tasks, reviewers post-merge and evidence-only, /review integration-only, agent-chosen checks constrained by three rules.

## Decisions

- agents/dispatch-shapes.md TDD shape: Wave A tester exists ONLY for RED/RISKY tiers; ⚪ STANDARD tasks have the worker write the spec's named selectors red-first (tdd-guard coverage still gates); add the reviewer dispatch rule — reviewers run in a separate call after the worker branch merges, never batched pre-merge, and never re-run recorded outputs.
- skills/review/SKILL.md Stage 0: /review is integration-level only — whole-diff, cross-task seams, quality judgment at ship; per-task contract verdicts belong to the task reviewer; the mechanical Stage 1 reads recorded evidence and runs only fast checks.
- agents/reviewer.md: add the necessity read — every mechanical check the reviewer reads must name the defect it catches; checks without a named defect are flagged for removal; add the no-repo-gate-duplication rule (drift, docs-lint, budgets, suite live only in the SHIP chain).
- agents/registry.md: dispatch policy pointers updated to the above (tester-conditional shape, post-merge reviewer).
- tests/lean-flow.test.ts pins each rule at its pinned location (content-fact) and asserts the old unconditional-tester phrasing ("tester wave" without tier condition) is gone from dispatch-shapes.md.
- Line discipline: all edits ≤80 cols (agents-lint), no AGENTS.md growth.

## Boundaries

### Allowed Changes
- agents/dispatch-shapes.md
- skills/add-feature/SKILL.md (adjudicated, retroactive: stale TDD-heading quote realignment only — commit 02f6980)
- agents/registry.md
- agents/reviewer.md
- skills/review/SKILL.md
- tests/lean-flow.test.ts

### Forbidden
- scripts/
- tests/final-integration.test.ts
- .workflows/plan.md
- .workflows/specs/
- README.md
- CHANGELOG.md
- AGENTS.md
- any path outside Allowed Changes

## Completion Criteria

Scenario: tester wave conditional
  Test: test_tester_wave_conditional
  Given agents/dispatch-shapes.md
  When the TDD shape section is read
  Then it states the tester wave applies to RED/RISKY tiers
  And it states ⚪ tasks have the worker write spec-named selectors red-first

Scenario: post-merge reviewer rule
  Test: test_post_merge_reviewer_rule
  Given agents/dispatch-shapes.md and agents/reviewer.md
  When both are read
  Then a rule states reviewers are dispatched after the worker merge
  And never re-run recorded outputs

Scenario: review skill integration scope
  Test: test_review_skill_integration_scope
  Given skills/review/SKILL.md
  When Stage 0 is read
  Then /review is scoped to integration-level review
  And per-task verdicts are assigned to the task reviewer

Scenario: three-rule check constraint
  Test: test_three_rule_check_constraint
  Given agents/reviewer.md
  When the check-law paragraph is read
  Then decision-tracing, no repo-gate duplication and the necessity read are all present
