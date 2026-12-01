spec: task
name: path-hygiene-gate-and-policy
tags: [hygiene, gate, doctrine]
verify: "bun test tests/history-hygiene.test.ts && bash scripts/agents-lint.sh AGENTS.md && bash scripts/check-drift.sh"
max-rounds: 2
---

## Intent

Make the path rule durable: a drift-gate section that fails on personal paths anywhere in the tracked tree, plus the AGENTS.md policy lines that stop the noisy commit shape from reproducing.

## Decisions

- `scripts/check-drift.sh` gains numbered section 14 "path hygiene": `git grep -nE '/home/[A-Za-z0-9._-]+|(^|[^A-Za-z0-9._-])home/[A-Za-z0-9._-]+'` over tracked files — leading-slash form plus slashless `home/<user>` form, no trailing-slash requirement; any hit fails with file:line evidence.
- `AGENTS.md` CORE gains one line: the gate merges subagent branches with `--squash`, uses `yagaltd <referryaga@gmail.com>` for human commits, and never commits personal home-directory paths — keeping AGENTS.md at or under 60 lines.
- The hygiene test constructs its seeded path at runtime from fragments so no tracked file carries a contiguous literal.
- `tests/history-hygiene.test.ts` pins: section 14 exists and passes on this tree; a temp copy whose file carries a seeded personal home path makes check-drift fail; AGENTS.md carries the squash/identity/path policy line.
- No rewrite, push, or history operation runs from this task.

## Boundaries

### Allowed Changes
- scripts/check-drift.sh
- AGENTS.md
- tests/history-hygiene.test.ts
- .workflows/plan.md (orchestrator adjudication amendments only)
- .workflows/specs/ (orchestrator adjudication amendments only)
- .workflows/reviews/judge-20261201-088.md (judge bookkeeping)

### Forbidden
- scripts/open-diagram-render.mjs
- fixtures/
- README.md
- docs/
- package.json
- CHANGELOG.md
- any path outside Allowed Changes

## Completion Criteria

Scenario: drift section rejects personal paths
  Test: test_drift_section_rejects_home_paths
  Given scripts/check-drift.sh contains section 14
  When it runs against a temp repo whose file carries a seeded absolute home-directory path
  Then it exits non-zero and prints the offending file:line
  And on this repository's clean tree it exits 0

Scenario: section present and green here
  Test: test_drift_section_present_and_clean
  Given the real check-drift script
  When `bash scripts/check-drift.sh` runs
  Then stdout contains the path-hygiene section heading
  And the run finishes CLEAN

Scenario: agents policy line
  Test: test_agents_md_hygiene_policy_line
  Given AGENTS.md
  When the CORE section is read
  Then it mentions `--squash` for subagent branch merges
  And it names the single human identity or its email
  And it states the no-personal-path rule
  And `bash scripts/agents-lint.sh AGENTS.md` exits 0 with the file at or under 60 lines

Scenario: no rewrite side effects
  Test: test_no_history_rewrite_side_effects
  Given scripts/check-drift.sh, AGENTS.md and tests/history-hygiene.test.ts
  When they are scanned
  Then none invokes git-filter-repo, force-push, filter-branch or rebase
