spec: task
name: portable-paths-and-scrub
tags: [hygiene, portability, paths]
verify: "bun test tests/portable-paths.test.ts && bash scripts/check-drift.sh"
max-rounds: 2
---

## Intent

Remove personal machine paths from tracked content and make the two hard-coded scripts portable, so the tree can pass the upcoming path-hygiene gate and run on any machine.

## Decisions

- `scripts/open-diagram-render.mjs` resolves `OPEN_DIAGRAM_CLI` from `process.env.OPEN_DIAGRAM_CLI`, falling back to `homedir()` + `.local/share/open-diagram/venv/bin/open-diagram`; no literal absolute home path remains.
- `tests/open-diagram-render.test.ts` asserts the resolved default suffix and env-override behavior, never a personal path literal.
- `scripts/bench-worktree-backend.sh` defaults `LAYERFS_CHECKOUT` to `$HOME/Documents/vibe/layerfs`, still overridable by env.
- The scrub also removes slashless `home/<user>` mentions, and the test asserts both the leading-slash and the bare-form patterns find zero tracked files.
- Personal home-path literals are replaced with `<HOME>` in fixtures/evals/packs, tests/intake/README.md, .workflows/LOG.md, .workflows/reviews/layerfs-bench.md, and every file under .workflows/archive/**.
- A new `tests/portable-paths.test.ts` pins: zero tracked file contains a personal home-directory path, both scripts are env/portable, and no test pins a personal path literal.

## Boundaries

### Allowed Changes
- scripts/open-diagram-render.mjs
- tests/open-diagram-render.test.ts
- scripts/bench-worktree-backend.sh
- fixtures/evals/packs/
- tests/final-integration.test.ts (allowlist entry only: declared fixtures scrub)
- tests/intake/README.md
- .workflows/LOG.md
- .workflows/reviews/layerfs-bench.md
- .workflows/archive/
- tests/portable-paths.test.ts
- .workflows/plan.md (orchestrator adjudication amendments only)
- .workflows/specs/ (orchestrator adjudication amendments only)
- .workflows/reviews/judge-20261201-088.md (judge bookkeeping)

### Forbidden
- scripts/check-drift.sh
- AGENTS.md
- README.md
- docs/
- package.json
- CHANGELOG.md
- any path outside Allowed Changes

## Completion Criteria

Scenario: renderer CLI resolves portably
  Test: test_opendiagram_cli_resolution_portable
  Given scripts/open-diagram-render.mjs exists
  When OPEN_DIAGRAM_CLI is unset
  Then the default CLI location is derived from the current user's home directory
  And setting OPEN_DIAGRAM_CLI overrides the default

Scenario: scripts carry no personal path
  Test: test_scripts_no_personal_path
  Given scripts/open-diagram-render.mjs and scripts/bench-worktree-backend.sh
  When their contents are scanned
  Then neither contains an absolute home-directory path literal
  And the backend script still allows an env-provided LAYERFS_CHECKOUT override

Scenario: tree scrub complete
  Test: test_tracked_tree_has_no_home_path
  Given the tracked file list
  When every tracked file is scanned
  Then zero tracked files contain an absolute home-directory path
  And the five eval packs still pass their structural pins (length, `## Boundaries`, tool-call budget strings)

Scenario: new test pins the contract
  Test: test_portable_paths_test_file_pins
  Given tests/portable-paths.test.ts exists
  When it runs under `bun test`
  Then it contains selectors for renderer portability, script scan, full-tree scan, and no personal-path literal in tests
