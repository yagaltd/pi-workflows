spec: task
name: recorded-evidence-review
tags: [review-loop, evidence, judge]
verify: "bun test tests/review-evidence.test.ts && bash scripts/agents-lint.sh AGENTS.md && bash scripts/check-drift.sh"
max-rounds: 2
---

## Intent

Bind the mechanical-first review contract: recorded gate outputs ride the dispatch pack, reviewers rerun only fast checks, the full suite reruns only when recorded output is missing or stale, and the judge content-fact pass is invoked or its skip is loud with mechanical-only fallback.

## Decisions

- `agents/reviewer.md` gains the rule: recorded gate outputs (Verify line, lifecycle, tdd-guard, dprint, suite) arrive in the dispatch pack; re-run only fast checks (exact Verify line, targeted greps, dprint) and the full `bun test` only when the recorded output is missing or stale — with the staleness note recorded in the verdict.
- `agents/registry.md` verification-policy section gains one line: allowed reviewer re-runs scale by tier (docs/scrub-tier = recorded + fast checks + diff skim; 🔴/high-risk may run the full pipeline).
- `prompts/review.md` Stage 1 invokes the judge content-fact ask on plan scenarios; when the tool fails or returns artifact-form only, the verdict records `judge skip → mechanical-only` and deep-read is waived for docs-tier but required for 🔴/high-risk tasks.
- `tests/review-evidence.test.ts` pins all four strings and asserts no history-rewrite or force-push invocation exists in the three edited files.
- No new gate, no status/verdict semantics change, no CI wiring.

## Boundaries

### Allowed Changes
- agents/reviewer.md
- agents/registry.md
- prompts/review.md
- tests/review-evidence.test.ts

### Forbidden
- .workflows/plan.md
- .workflows/specs/
- tests/final-integration.test.ts
- tests/mise-tasks.test.ts
- README.md
- docs/
- CHANGELOG.md
- any path outside Allowed Changes

## Completion Criteria

Scenario: recorded outputs rule present
  Test: test_recorded_outputs_rule
  Given agents/reviewer.md
  When the verification section is read
  Then it states recorded gate outputs arrive in the dispatch pack
  And it limits re-runs to fast checks
  And it allows the full suite only when recorded output is missing or stale

Scenario: tier-scaled reruns in registry
  Test: test_registry_tier_scaled_reruns
  Given agents/registry.md verification policy
  When it is read
  Then it states allowed reviewer re-runs scale by tier
  And docs-tier is recorded evidence plus fast checks plus diff skim

Scenario: judge invocation with loud fallback
  Test: test_judge_invocation_and_fallback
  Given prompts/review.md Stage 1
  When it is read
  Then it invokes the judge content-fact ask
  And records a loud mechanical-only fallback when the tool fails
  And requires deep-read for high-risk tasks despite the skip

Scenario: no rewrite side effects
  Test: test_no_rewrite_side_effects
  Given the three edited files and the new test
  When they are scanned
  Then none invokes git-filter-repo, force-push, filter-branch or rebase
