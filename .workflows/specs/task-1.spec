spec: task
name: ephyra-optional-checker
tags: [ephyra, optional-tool, doctrine]
verify: "bun test tests/ephyra-optional-checker.test.ts && bash scripts/check-drift.sh"
max-rounds: 2
---

## Intent

Declare Ephyra as an optional external property checker using the bombadil pattern and wire the reviewer/plan/add-feature doctrine. No install, hard gate, or new script.

## Decisions

- [JS-only metadata] `package.json` `optionalPeerDependencies` declares `ephyra` as `>=0.0.1` informational metadata.
- `.ephyra/` is ignored.
- Reviewer reports Ephyra as optional and absent Ephyra is a loud SKIP, never PASS.
- `/plan` assigns Ephyra to Rust/domain logic and stateful property tests; web UI stays bombadil.
- `/add-feature` documents bounded `ephyra check` / `ephyra test` guidance only when installed.
- No Ephyra invocation in CI, SHIP, or `bun test`; no auto-install command.

## Boundaries

### Allowed Changes
- package.json
- .gitignore
- agents/reviewer.md
- skills/plan/SKILL.md
- skills/add-feature/SKILL.md
- tests/ephyra-optional-checker.test.ts

### Forbidden
- .workflows/plan.md
- .workflows/specs/**
- README.md
- docs/**
- scripts/**
- .github/**
- CHANGELOG.md
- any path outside Allowed Changes

## Completion Criteria

Scenario: optional declaration
  Test: test_ephyra_optional_peer_declaration
  Given package.json is present
  When the optional external tool declaration is read
  Then `optionalPeerDependencies.ephyra` equals `>=0.0.1`
  And no Ephyra entry appears in required `peerDependencies`

Scenario: absent tool is a loud skip
  Test: test_ephyra_reviewer_loud_skip
  Given the reviewer role is present and Ephyra is not installed
  When the property-test gate list is read
  Then it names Ephyra as an optional external checker
  And states an absent Ephyra is a loud SKIP, never a PASS

Scenario: scope boundary
  Test: test_ephyra_plan_scope_boundary
  Given the plan skill testing-strategy table is present
  When the code-type rows are read
  Then Rust/domain logic and stateful property tests may select Ephyra when installed
  And web UI property tests remain assigned to bombadil

Scenario: bounded add-feature guidance
  Test: test_ephyra_add_feature_optional_check
  Given the add-feature skill is present
  When optional verification guidance is read
  Then it documents `ephyra check` or `ephyra test` only when Ephyra is installed
  And it contains no `cargo install` or npm install instruction for Ephyra

Scenario: hermetic artifact boundary
  Test: test_ephyra_artifacts_and_ci_boundary
  Given .gitignore, skills, and workflow directories are present
  When optional-checker boundaries are read
  Then the Ephyra artifact directory pattern is ignored
  And no Ephyra CLI invocation appears in CI workflow config, automation scripts, or unrelated tests
  And the task-2 documentation acceptance test is exempt
