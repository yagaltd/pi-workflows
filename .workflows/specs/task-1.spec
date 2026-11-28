spec: task
name: "design-matrix-command"
tags: [design, command, skill]
verify: "bun test tests/design-matrix-command.test.ts && node scripts/gen-docs.mjs --check && bash scripts/check-drift.sh"
max-rounds: 2
---

## Intent

Add the thin `/design-matrix` command, its skill workflow, and the artifact format template.

## Decisions

- Command frontmatter is one description line; behavior lives in the skill.
- Skill writes `.workflows/docs/design-matrix/<slug>.md` from the template.
- Artifact records FRs, DPs, matrix marks, declared order, classification, and findings.
- Command is advisory only: no status, verdict, gate, or plan mutation.
- Matrix order is declared and preserved; the skill never silently permutes it.

## Boundaries

### Allowed Changes
- .workflows/specs/task-1.spec
- prompts/design-matrix.md
- README.md
- skills/design-matrix/SKILL.md
- templates/DESIGN-MATRIX-FORMAT.md
- tests/design-matrix-command.test.ts

### Forbidden
- .workflows/plan.md
- scripts/**
- docs/**
- package.json
- mise.toml
- any path not listed in Allowed Changes

## Completion Criteria

Scenario: command is thin and discovered
  Test: test_design_matrix_command_frontmatter
  Given prompts/design-matrix.md
  When command discovery reads frontmatter
  Then it has one description and no hidden marker
  And README generation can include the command

Scenario: skill owns behavior
  Test: test_design_matrix_skill_authority
  Given the command and skill files
  When their bodies are read
  Then the prompt points to the skill
  And the skill defines extraction, artifact path, and advisory status

Scenario: format template is deterministic
  Test: test_design_matrix_format_template
  Given templates/DESIGN-MATRIX-FORMAT.md
  When a filled artifact is checked
  Then it contains FR list, DP list, matrix rows, declared order, classification, and findings
  And no field invites status or verdict mutation
