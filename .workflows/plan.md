# Plan: Blotter friction ledger adoption

> Plan ID: 20261130-087
> Created: 2026-11-30
> Status: IN PROGRESS
> adr: DEC-010 blotter friction ledger is advisory capture

## Lifecycle
- Plan id: archive done=79 + superseded=2 → formula 082; 080–086 are used, so 087 is the first unused id (`.workflows/scout/20261130-087-blotter-friction-ledger.md:2`).
- `/plan` refuses to overwrite a live plan; ship or abort this one first.
- SHIP sets Status: DONE and moves plan.md + specs/ + reviews/ + CONTEXT.snapshot.md to `.workflows/archive/done/20261130-087-blotter-friction-ledger/`.
- SHIP runs `bash "${PI_WORKFLOWS_BIN:-./scripts/wf.sh}" archive-check <archive-target-dir>` before the move.
- `/abort` moves the bundle to `.workflows/archive/superseded/20261130-087-blotter-friction-ledger/` with a reason.
- `.workflows/CONTEXT.md`, `docs/adr/`, `knowledge/`, `LOG.md` are never archived.

## Context
- `blotter` 1.1.0 is installed and its contract emits from `blotter schema` (contract 6), so the pen block can cite the executable contract instead of restating flags (`.workflows/scout/20261130-087-blotter-friction-ledger.md:3`, `:4`).
- Blotter's own distribution is a short instruction block in `AGENTS.md` plus an optional skill; the block is the adoption mechanism, the CLI alone is not (`.workflows/scout/20261130-087-blotter-friction-ledger.md:5`).
- `AGENTS.md` is 34 lines against a 60-line budget enforced by `scripts/agents-lint.sh`, so the block must stay tight (`.workflows/scout/20261130-087-blotter-friction-ledger.md:7`).
- The optional-external-tool doctrine already exists for bombadil (DEC-008) and Ephyra (DEC-009); Blotter extends the same pattern as advisory capture, not a checker (`.workflows/scout/20261130-087-blotter-friction-ledger.md:8`).
- `.workflows/tree.json` `ignore` is the placement mechanism; gitignore alone did not clear `out/` in plan 086, so the ledger path needs a manifest entry too (`.workflows/scout/20261130-087-blotter-friction-ledger.md:11`).
- Bookkeeping stays LOG-only for plan/spec/review state; `.blotter.jsonl` is a root-level friction ledger and does not overlap that boundary (`.workflows/scout/20261130-087-blotter-friction-ledger.md:10`).

## Sieve

| Cell | Verdict |
|---|---|
| V value | `valuable` |
| R risk | `contained` |
| E effort | `s` |
| path | `inspect` |

Outcome: propose

## Decisions

- **The pen block lives in `AGENTS.md` and stays within the 60-line budget**: one short `## Blotter` section naming `blotter add`, `blotter dogear`, `blotter schema`, no secrets, and read-only review commands.
  - `Cost of inaction:` an installed CLI nobody is told to use never gets used.
  - `Blast radius:` `AGENTS.md` +, `scripts/agents-lint.sh` gate +, other skills neutral.
- **The ledger is private: `.blotter.jsonl` at repo root, gitignored and tree-ignored**: Blotter's own default path, no `.gitattributes`, no committed friction log yet.
  - `Cost of inaction:` a committed friction log grows merge conflicts and can carry internal detail into a public remote.
  - `Blast radius:` `.gitignore` +, `.workflows/tree.json` +, git history neutral.
- **Blotter is advisory capture, never a gate**: `/review` may read `digest`/`triage` as advisory input; `promote` requires explicit approval; no CI, SHIP, or verdict dependency.
  - `Cost of inaction:` a capture tool becomes a silent blocking surface with no review.
  - `Blast radius:` reviewer/quality flow neutral as gates, docs +, tests +.
- **No `package.json` entry for Blotter**: unlike Ephyra (DEC-009), prose surfaces carry it; a third npm version pin for a Cargo binary adds no install behavior.
  - `Cost of inaction:` three pseudo-dependencies with no install semantics erode trust in `optionalPeerDependencies`.
  - `Blast radius:` `package.json` unchanged (−), README/architecture/canon +.
- **Subagents may append cuts during tasks; plan/spec/review state stays LOG-only**: the two ledgers do not overlap.
  - `Cost of inaction:` ambiguity would make every ledger write a containment question.
  - `Blast radius:` `AGENTS.md` +, `agents/registry.md` neutral.
- **Tests are content/hermetic assertions**: no `blotter` invocation writes a ledger during `bun test`.
  - `Cost of inaction:` tests would mutate the repo or depend on an absent binary.
  - `Blast radius:` new test files +, CI neutral.

## Exploration
Scout facts are in `.workflows/scout/20261130-087-blotter-friction-ledger.md`. Upstream behavior was read from the Blotter README, `docs/agent-workflows.md`, and `docs/contract.md`.

## Refactor assessment (mandatory)

- **Scan**: `AGENTS.md` charter, `.gitignore`, `.workflows/tree.json`, `docs/architecture.md` Optional External Checkers, `docs/canon.md` rule 13, `README.md:20`, DEC ledger (DEC-008/009) and the optional-tool test family (`tests/ephyra-*`, `tests/prompt-doctrine.test.ts`) already cover the adjacent pattern. No existing flow captures in-task friction.
- **Verdict**: `extend` — extends the optional-external-tool doctrine with an advisory capture ledger and its pen block.
- **Block rule**: overlap discovered mid-plan that contradicts this verdict stops the plan and escalates to the human. Never absorb silent overlap.

## Docs impact (mandatory)

Docs impact:
- `README.md` — add Blotter to the optional-tools sentence as an advisory friction ledger.
- `docs/architecture.md` — add a subsection beside Optional External Checkers for advisory capture: pen block, private ledger, no gate.
- `docs/canon.md` — add rule 14 for the Blotter surface and its advisory boundary.
- `.workflows/decisions/DEC-010.md` — record the advisory-capture rule.
- `.workflows/decisions/INDEX.md` — regenerate the decision index.
- `scripts/docs-lint-baseline.json` — update only through the gate if new prose raises a file above baseline.
- CHANGELOG: v0.15.28 — adopt Blotter as an advisory friction ledger with a pen block — plan 20261130-087 (gate-written at SHIP; outside worker Allowed Changes).

## Spec Map

| Task | Agent | Goal | Bottleneck | Testing Strategy | Wave | Depends On |
|------|-------|------|------------|------------------|------|------------|
| TASK 1 | worker | Pen block + ledger ignores `tdd:` | ⚪ STANDARD | content-fact + example-based | 1 | — |
| TASK 2 | worker | Docs + DEC-010 `tdd:` | ⚪ STANDARD | content-fact | 1 | — |

[PARALLEL-GROUP: A] TASK 1 + TASK 2 are independent and run concurrently (disjoint Allowed Changes).

**Task flags**: `tdd:` routes each build task through tester Wave A → tdd-guard gate → Wave B worker + reviewer, per `agents/dispatch-shapes.md`.

## Tasks

### TASK 1 (Tier B ⚪ STANDARD): Pen block + ledger ignores
- **Agent**: worker
- **Wave**: 1
- **Depends On**: none
- **Parallel group**: [PARALLEL-GROUP: A]
- **Contract**: .workflows/specs/task-1.spec
- **Allowed**: AGENTS.md; .gitignore; .workflows/tree.json; tests/blotter-pen.test.ts; tests/tree-check.test.ts
- **Bottleneck**: ⚪ STANDARD
- **Testing strategy**: content-fact + example-based
- **Flags**: `tdd:`
- **tdd**: true
- **What**: Add a short `## Blotter` section to `AGENTS.md` (pen block: `blotter add`, `blotter dogear`, `blotter schema`, no secrets, read-only review) within the 60-line budget; add `.blotter.jsonl` to `.gitignore` and to `.workflows/tree.json` `ignore`. Tests pin the block content, budget, ignores, and absence of CI/script invocation.
- **Verify**: `bun test tests/blotter-pen.test.ts tests/tree-check.test.ts && bash scripts/agents-lint.sh AGENTS.md && bash scripts/check-drift.sh`
- **Status**: ⬜ PENDING

### TASK 2 (Tier B ⚪ STANDARD): Docs + DEC-010
- **Agent**: worker
- **Wave**: 1
- **Depends On**: none
- **Parallel group**: [PARALLEL-GROUP: A]
- **Contract**: .workflows/specs/task-2.spec
- **Allowed**: README.md; docs/architecture.md; docs/canon.md; scripts/docs-lint-baseline.json; .workflows/decisions/DEC-010.md; .workflows/decisions/INDEX.md; tests/blotter-docs.test.ts
- **Bottleneck**: ⚪ STANDARD
- **Testing strategy**: content-fact
- **Flags**: `tdd:`
- **tdd**: true
- **What**: Document Blotter beside the existing optional-tool surfaces (README sentence, architecture subsection, canon rule 14); record DEC-010 with `node scripts/decisions.mjs record` and regenerate INDEX; baseline changes only through the gate.
- **Verify**: `bun test tests/blotter-docs.test.ts && mise exec -- bash scripts/docs-lint.sh && bash scripts/check-drift.sh`
- **Status**: ⬜ PENDING

## Contracts (generated after approval)

| Task | Contract | Scenarios |
|---|---|---|
| TASK 1 | .workflows/specs/task-1.spec | 4 scenarios |
| TASK 2 | .workflows/specs/task-2.spec | 4 scenarios |

## Ledger Resolution
- Active lessons: `from_untrusted` only; none blocks this draft.
- Applied lesson ids: `les-20261130-086-task-1` (optional external tool follows the bombadil pattern), `les-20261127-083-task-6` (stale pins repaired in the same plan, never silently widened), `les-20261128-085-task-3` (optional tooling stays documented and out of CI).
- DEC-008 (bombadil) and DEC-009 (Ephyra) are checkers; DEC-010 (Blotter) is capture — additive, no supersession.

- Adjudication TASK 1: tests/tree-check.test.ts added to Allowed + Verify — tree.json ignore change breaks its pinned manifest array.
  context: no durable concept change; pen block follows the adoption pattern.
- Judge Tier-1 content-fact table: SKIP (loud) — the plan-087 judge artifact is an artifact-form ask, not scenario rows; reviewers deep-read directly, per plan 084/085 precedent.
  context: no durable concept change; advisory capture follows the optional-tool pattern.
## Execution Notes
- No execution yet.
