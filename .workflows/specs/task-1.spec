spec: task
name: blotter-pen-block
tags: [blotter, agents-md, adoption]
verify: "bun test tests/blotter-pen.test.ts tests/tree-check.test.ts && bash scripts/agents-lint.sh AGENTS.md && bash scripts/check-drift.sh"
max-rounds: 2
---

## Intent

Give agents the pen: a short AGENTS.md block that tells them how to record friction and findings, plus ignores so the private ledger never becomes a tree or git artifact.

## Decisions

- `AGENTS.md` gains a `## Blotter` section of at most 8 added lines citing `blotter add`, `blotter dogear`, `blotter schema`, no secrets, and read-only review commands.
- The section sits under `## PROJECT`, after the existing bullets, without altering the CORE or POINTERS sections.
- `.gitignore` gains `.blotter.jsonl`; `.workflows/tree.json` `ignore` gains `.blotter.jsonl`.
- No CI, script, or mise task invokes blotter; no install instruction appears.

## Boundaries

### Allowed Changes
- AGENTS.md
- .gitignore
- .workflows/tree.json
- tests/blotter-pen.test.ts
- tests/tree-check.test.ts

### Forbidden
- .workflows/plan.md
- .workflows/specs/**
- README.md
- docs/**
- package.json
- scripts/**
- CHANGELOG.md
- any path outside Allowed Changes

## Completion Criteria

Scenario: pen block content
  Test: test_blottor_pen_block_content
  Given AGENTS.md is present
  When the Blotter section is read
  Then it contains a `## Blotter` heading
  And it names `blotter add` with a tag and impact
  And it names `blotter dogear` for findings
  And it points at `blotter schema` for the contract
  And it forbids secrets or environment dumps
  And it states review commands are read-only

Scenario: charter budget holds
  Test: test_agents_md_budget_still_valid
  Given AGENTS.md exists
  When `bash scripts/agents-lint.sh AGENTS.md` runs
  Then it exits 0
  And the file stays at or under 60 lines

Scenario: ledger stays private and out of the tree
  Test: test_blottor_ledger_ignored
  Given `.gitignore` and `.workflows/tree.json` exist
  When the ignore surfaces are read
  Then `.gitignore` contains `.blotter.jsonl`
  And `.workflows/tree.json` `ignore` contains `.blotter.jsonl`
  And no negation of that path exists

Scenario: no install, invocation, or gate
  Test: test_blottor_no_ci_or_install
  Given scripts, mise tasks, CI config, and package.json exist
  When automation surfaces are scanned
  Then no file invokes `blotter` as a command
  And package.json carries no blotter dependency entry
  And the AGENTS.md section contains no install command
