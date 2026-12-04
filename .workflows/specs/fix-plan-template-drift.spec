spec: task
name: fix-plan-template-drift
tags: [workflow, dispatch, docs]
verify: "bun test tests/fix-plan-template-drift.test.ts && bun test tests/dispatch-parse.test.ts tests/dispatch-contract.test.ts tests/init-extract.test.ts && mise run format-check && bash scripts/docs-lint.sh && bash scripts/check-drift.sh"
max-rounds: 2
---

## Intent

Make the plan-authoring surface match `dispatch_next`'s actual contract so a plan written from the docs dispatches on the first try, with `tdd-guard` enabled and a tracked contract path available in worker worktrees.

## Decisions

- `skills/plan/SKILL.md` Tasks template uses the canonical parser shape: `### TASK N (Tier B, ⚪): <goal>`; bullets `**Wave**`, `**Depends On**`, `**Allowed**`, `**Verify**`, `**tdd**: true`, `**Status**`; no `**Flags**`, no `**Contract**`, no `**Bottleneck**` as the sole policy source; state explicitly that the contract path is derived from the task number and printed by the pack.
- `templates/CONTRACT-FORMAT.md` and `docs/architecture.md` use the same canonical labels and heading.
- `skills/idea/SKILL.md` tag vocabulary uses bare emojis, with words as prose only.
- `prompts/next.md` and `prompts/auto-next.md` list `plan-lint` and `contract-not-at-head` with repair remedies.
- `skills/init/SKILL.md` stops recommending a blanket `.workflows/` ignore; `scripts/init-extract.ts` `mergeInitGitignore` emits negations for `plan.md`, `specs/`, `reviews/`, `wip/`, `LOG.md`, `CONTEXT.md`, `ideas.md`, `tree.json`, `proposals/`, `decisions/`, `archive/`, `profile.json`, `evals/`.
- `tests/fix-plan-template-drift.test.ts` pins all of the above at their source files; existing parser-shaped fixtures stay green.
- `scripts/docs-lint-baseline.json` is regenerated through `bash scripts/docs-lint.sh --write-baseline` only if the canonical docs edits change measured counts; no hand edits.
- No parser changes: `extensions/index.ts` stays strict.

## Boundaries

### Allowed Changes
- skills/plan/SKILL.md
- skills/idea/SKILL.md
- skills/init/SKILL.md
- templates/CONTRACT-FORMAT.md
- docs/architecture.md
- prompts/next.md
- prompts/auto-next.md
- scripts/init-extract.ts
- scripts/docs-lint-baseline.json (adjudicated: gate-regenerated only — the canonical docs edits lower the measured markdownlint/harper counts)
- .workflows/LOG.md (orchestrator execution note only)
- .workflows/CONTEXT.md (adjudicated: one glossary line — replace the stale blanket-gitignore wording with the tracked-negation wording)
- .workflows/reviews/** (adjudicated: the fix verdict file is part of the gate proof)
- .workflows/wip/** (adjudicated: the active WIP batch state file is part of the gate proof, not a code change)
- tests/fix-plan-template-drift.test.ts
- tests/dispatch-parse.test.ts (fixture alignment only)
- tests/dispatch-contract.test.ts (fixture alignment only)
- tests/init-extract.test.ts (gitignore assertions only)
- .workflows/specs/fix-plan-template-drift.spec

### Forbidden
- extensions/index.ts
- .workflows/plan.md
- AGENTS.md
- README.md
- CHANGELOG.md
- any path outside Allowed Changes

## Completion Criteria

Scenario: documented template dispatches
  Test: test_documented_plan_template_dispatches
  Given the TASK template in skills/plan/SKILL.md
  When its example is parsed by parsePlan, lintPlan and gateCommandsFor
  Then no plan-lint finding occurs, tdd is true, and the gate command contains tdd-guard

Scenario: canonical labels across docs
  Test: test_canonical_plan_labels_across_docs
  Given skills/plan/SKILL.md, templates/CONTRACT-FORMAT.md and docs/architecture.md
  When their task examples are read
  Then each uses a parenthesized heading, **Depends On**, **Wave**, **Allowed**, **tdd** and no **Flags** or **Contract** bullet

Scenario: prompts license the blockers
  Test: test_prompts_license_plan_lint_and_contract_at_head
  Given prompts/next.md and prompts/auto-next.md
  When the exception lists are read
  Then plan-lint and contract-not-at-head appear with repair remedies

Scenario: init ignore matches contract-at-head
  Test: test_init_gitignore_matches_contract_at_head
  Given skills/init/SKILL.md and mergeInitGitignore
  When a fresh ignore list is generated
  Then it contains negations for .workflows/plan.md and .workflows/specs/ and does not recommend a blanket .workflows/ ignore

Scenario: parser stays strict (error path)
  Test: test_parser_remains_strict
  Level: unit
  Targets: parsePlan, lintPlan
  Given a plan written with the pre-update template shape
  When parsePlan and lintPlan inspect it
  Then it produces no TASK blocks or a plan-lint finding, and never silently dispatches with a weakened gate
