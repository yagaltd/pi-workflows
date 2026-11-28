spec: task
name: "design-matrix-docs"
tags: [docs, integration, advisory]
verify: "bun test tests/prompt-doctrine.test.ts tests/gen-docs.test.ts && mise exec -- bash scripts/docs-lint.sh && bash scripts/check-drift.sh"
max-rounds: 2
---

## Intent

Wire the new command into generated docs and add one advisory pointer to the decision-point skills without making it automatic.

## Decisions

- README command table stays generated from prompt frontmatter.
- Architecture and canon describe the artifact and state advisory-only status.
- Idea, plan, refactor, and challenge each get one optional pointer line.
- Docs baseline is regenerated only through the docs-lint gate.

## Boundaries

### Allowed Changes
- .workflows/specs/task-3.spec
- README.md
- docs/architecture.md
- docs/canon.md
- templates/DOCS-POLICY.md
- scripts/docs-lint-baseline.json
- skills/idea/SKILL.md
- skills/plan/SKILL.md
- skills/refactor/SKILL.md
- skills/challenge/SKILL.md
- tests/prompt-doctrine.test.ts
- tests/gen-docs.test.ts

### Forbidden
- scripts/design-matrix.mjs
- prompts/design-matrix.md
- skills/design-matrix/SKILL.md
- CHANGELOG.md
- package.json
- any path not listed in Allowed Changes

## Completion Criteria

Scenario: command table includes the command
  Test: test_commands_table_includes_design_matrix
  Given the generated README command table
  When gen-docs check runs
  Then /design-matrix appears with its frontmatter description
  And the table is byte-stable

Scenario: optional integration pointers exist
  Test: test_optional_integration_pointers
  Given idea, plan, refactor, and challenge skills
  When their bodies are read
  Then each names /design-matrix as optional advisory analysis
  And none invokes it automatically

Scenario: advisory status is pinned
  Test: test_design_matrix_advisory_only
  Given README, architecture, canon, and docs policy
  When doctrine is read
  Then matrix output is advisory and never a gate, verdict, or status

Scenario: docs gates stay clean
  Test: test_design_matrix_docs_clean
  Given the docs changes and regenerated baseline
  When docs-lint and check-drift run
  Then both exit zero with no budget rise
