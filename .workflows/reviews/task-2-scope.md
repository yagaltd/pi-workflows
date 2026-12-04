# Review — task-2-scope
Task: TASK 2 scope adjudication + Layer 3/4 hygiene sweep · Contract: .workflows/plan.md + .workflows/specs/task-2.spec

## Round 1 — 2026-12-04 · reviewer (subq/subq-savant-1.4, high)
**ok: false**

1. [P1] The shipped 092 spec remained in the live `.workflows/specs` directory and its Verify line named `tests/dispatch-contract.test.ts`, a shim test TASK 2 deletes. Fix: remove the shipped spec from the live set; Git history preserves it.
2. [P1] TASK 2's plan and spec Allowed scopes disagreed: the spec included `.workflows/specs`. Fix: remove that extra boundary; the orchestrator owns specs and the worker's scope is now exactly the six implementation/test paths.

## Round 2 — 2026-12-04 · reviewer (subq/subq-savant-1.4, high)
**ok: true** — task-2-scope: round-1 P1s are closed and the delta is inside the active WIP scope.

- The live spec set contains only task-1..task-5.spec; no live Verify line names a shim test TASK 2 deletes.
- `agent-spec lifecycle .workflows/specs/task-2.spec --code . --layers lint,boundary,test,tdd-guard`: exit 0, 5/5; two WARN-only metadata suggestions.
- `bash scripts/wf.sh spec-selectors .workflows/specs/task-2.spec`, `bash scripts/docs-lint.sh`, `mise run format-check`, and `git diff --check`: exit 0.
- Expected pre-wave REDs are recorded, not hidden: `tdd-guard verify` has five unwritten selectors; `agent-spec guard` sees the uncommitted `.workflows` change set outside worker boundaries; `check-drift` section 13 sees this WIP awaiting review. The pre-commit hook reruns drift after `wip ready`.
- Plan and spec Allowed lists now match exactly; the surviving test tree is `tests/gate-subtraction.test.ts/**` and both Verify lines run it.
- Layer 3/4 sweep: one context marker, durable glossary terms, and the README section-14 row delegated to TASK 5. Docs-lint and format gates are green.
- Commit scope is seven `.workflows` paths, all inside WIP-Scope `.workflows`.

## Mechanical record for review

- Scope repair: the surviving content-fact test tree `tests/gate-subtraction.test.ts/**` is added to TASK 2's Allowed Changes in both plan and spec; one test file under it carries the five exact selectors and mirrors every Allowed boundary so tdd-guard coverage can be clean. The Verify line runs that tree.
- Layer 3: TASK 1 carries `context: updated`; the gate-failure replay taxonomy and the unmeasured reduced-chain projection are promoted to `.workflows/CONTEXT.md`.
- Layer 4: `mise run docs` and `bash scripts/check-drift.sh` are clean before the active WIP batch. The 53 code files under the hygiene pathspec are 38 tests, 5 scripts, 3 skills, 3 prompts, 1 template, 1 package manifest, 1 extension file, and 1 agent file across 17 internal gate/doc commits; `.githooks/pre-commit`, `docs/architecture.md`, and `CHANGELOG.md` are outside that pathspec. No new user-facing command, default, or install step.
- Layer 4 finding for TASK 5: README says fourteen drift sections but its table lists 13; section 14 is Path hygiene. TASK 5 owns README.md and must add that row while updating the reduced gate/command surface. No README rewrite is made now.
