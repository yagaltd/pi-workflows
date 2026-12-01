# Plan: Mechanical-first review loop — recorded evidence, ship-gate split

> Plan ID: 20261201-089
> Created: 2026-12-01
> Status: IN PROGRESS

## Lifecycle
- Plan id: archives done=81 + superseded=2 → formula 084; 080–088 used → first unused 089 (`.workflows/scout/20261201-089-mechanical-first-loop.md:2`).
- `/plan` refuses to overwrite a live plan; ship or abort first.
- SHIP sets Status: DONE and moves plan.md + specs/ + reviews/ + CONTEXT.snapshot.md to `.workflows/archive/done/20261201-089-mechanical-first-loop/`.
- SHIP runs `bash "${PI_WORKFLOWS_BIN:-./scripts/wf.sh}" archive-check <archive-target-dir>` before the move; `/abort` moves to `superseded/`.
- `.workflows/CONTEXT.md`, `docs/adr/`, `knowledge/`, `LOG.md` are never archived.

## Context
- Owner direction: mechanical checks are the authority; agent review interprets anomalies only — token usage and multi-day loops are the cost being fixed (owner, 2026-12-01).
- Full `bun test` = 473s, of which the two nested ship-gate tests are 380s ≈ 80%; every review round re-paid that (`.workflows/scout/20261201-089-mechanical-first-loop.md:3`).
- The doctrine already says what we want: reviewer reads gate outputs from the dispatch pack and reruns only when no recorded output exists (`agents/reviewer.md:53-57`); docs-tier = one mechanical pass (`agents/registry.md` verification policy) (`.workflows/scout/20261201-089-mechanical-first-loop.md:5`).
- Measured proof the flow works: recorded-evidence review ran 1m52s vs 40m8s for the same contract (`.workflows/scout/20261201-089-mechanical-first-loop.md:4`).
- The judge content-fact pass never delivers rows and its settle verdicts are nondeterministic (pYes 0.3–0.65 flips) — deep-read-everything became the default (`.workflows/scout/20261201-089-mechanical-first-loop.md:7`).
- An env-gated skip pattern already exists for nested suite runs (`GATE_REENTRY_083`) (`.workflows/scout/20261201-089-mechanical-first-loop.md:6`).
- No Rust surface in this repo → kani stays out of scope; it belongs to target-repo verification (`.workflows/scout/20261201-089-mechanical-first-loop.md:11`).

## Sieve

| Cell | Verdict |
|---|---|
| V value | `valuable` |
| R risk | `contained` |
| E effort | `s` |
| path | `inspect` |

Outcome: propose

## Decisions

- **Nested ship-gate tests become ship-only behind `PI_WORKFLOWS_SHIP_GATES=1`**: they skip loudly (named skip, not silent) in default `bun test`; `mise run ship-check` runs the full ship chain with the env set.
  - `Cost of inaction:` every test run keeps paying 380s for ship-only gates.
  - `Blast radius:` `tests/final-integration.test.ts` +, `tests/mise-tasks.test.ts` +, new `.mise/tasks/ship-check` +; selectors/names unchanged.
- **Recorded evidence travels in the dispatch pack**: orchestrator pastes the worker's gate outputs (Verify line, lifecycle, tdd-guard, dprint, suite) into the reviewer dispatch; reviewer reruns only fast checks (exact Verify, greps, dprint) and the full suite only when the recorded output is missing or stale — reviewer.md:53-57 becomes the binding rule, not a hope.
  - `Cost of inaction:` reviewers keep re-running 8-minute suites per round.
  - `Blast radius:` `agents/reviewer.md` +, `agents/registry.md` note +, prompt-doctrine pins +.
- **Judge content-fact pass is invoked, or the skip is loud and mechanical-only**: `/review` Stage 1 runs the content-fact ask on plan scenarios; on tool failure the verdict records `judge skip → mechanical-only deep-read waived for docs-tier, required for 🔴/high-risk`.
  - `Cost of inaction:` unconditional full deep-read on every tier.
  - `Blast radius:` `prompts/review.md` +, tests +; no gate semantics added.
- **Review depth scales by tier**: docs/scrub-tier = recorded evidence + fast checks + diff skim; 🔴/high-risk keeps full pipeline. Registry already says this — we bind it to the dispatch template.
  - `Cost of inaction:` every task pays high-risk review cost.
  - `Blast radius:` dispatch behavior only, no status/verdict semantics change.
- **No new hard gate, no dependency, no CI**: ship-check is a mise file task like the existing ones; default suite stays runnable everywhere.
  - `Cost of inaction:` none; keeps risk `contained`.
  - `Blast radius:` `.mise/tasks/` +, README commands prose +.

## Exploration
Scout facts are in `.workflows/scout/20261201-089-mechanical-first-loop.md`; all cost numbers are measured from plan-088 runs, not estimates.

## Refactor assessment (mandatory)

- **Scan**: `tests/final-integration.test.ts` (nested full-suite test), `tests/mise-tasks.test.ts` (nested gate test + mise pins), `agents/reviewer.md`, `agents/registry.md`, `prompts/review.md`, `.mise/tasks/` (file-task pattern exists), `tests/prompt-doctrine.test.ts` (pins reviewer doctrine lines and test names).
- **Verdict**: `extend` — wraps existing ship-gate tests with the existing env-skip pattern and binds the existing reviewer doctrine; no new workflow layer, no removed safety (ship-check still runs both gates once).
- **Block rule**: overlap discovered mid-plan that contradicts this verdict stops the plan and escalates to the human. Never absorb silent overlap.

## Docs impact (mandatory)

Docs impact:
- `README.md` — Gates section gains `mise run ship-check` (full ship chain incl. ship-only gates) and one sentence that review reads recorded gate outputs.
- `docs/architecture.md` — repo gate chain paragraph: default suite vs `ship-check` split; recorded-evidence review note.
- `scripts/docs-lint-baseline.json` — only if new prose exceeds a file budget, regenerated through the gate, never by hand.
- CHANGELOG: v0.15.31 — mechanical-first review loop: ship-gate split + recorded-evidence dispatch — plan 20261201-089 (gate-written at SHIP; outside worker Allowed Changes).

## Spec Map

| Task | Agent | Goal | Bottleneck | Testing Strategy | Wave | Depends On |
|------|-------|------|------------|------------------|------|------------|
| TASK 1 | worker | Ship-gate split + ship-check task `tdd:` | 🔴 BLOCKING | example-based | 1 | — |
| TASK 2 | worker | Recorded-evidence review contract `tdd:` | 🟠 VERIFICATION_HEAVY | content-fact | 1 | — |
| TASK 3 | worker | Docs surface for split + flow `tdd:` | ⚪ STANDARD | example-based | 2 | TASK 1 |

**Task flags**: `tdd:` routes each build task through tester Wave A → tdd-guard gate → Wave B worker + reviewer.

## Tasks

[PARALLEL-GROUP: A] TASK 1 + TASK 2 are independent and run concurrently.

### TASK 1 (Tier B 🔴 BLOCKING): Ship-gate split + ship-check task
- **Agent**: worker
- **Wave**: 1
- **Depends On**: none
- **Contract**: .workflows/specs/task-1.spec
- **Allowed**: tests/final-integration.test.ts; tests/mise-tasks.test.ts; .mise/tasks/ship-check; tests/ship-gates.test.ts
- **Bottleneck**: 🔴 BLOCKING
- **Testing strategy**: example-based
- **Flags**: `tdd:`
- **tdd**: true
- **What**: Wrap `test_final_review_fixes_green` and `test_final_review_integration_gates` so they run only when `PI_WORKFLOWS_SHIP_GATES=1` and otherwise skip loudly with the env named; add `.mise/tasks/ship-check` (`#MISE description`, usage comment, `set -euo pipefail`) running `dprint check`, `PI_WORKFLOWS_SHIP_GATES=1 bun test`, docs-lint, check-drift; new test pins: default suite skips both loudly, env run executes them, mise task exists and forwards the env.
- **Verify**: `bun test tests/ship-gates.test.ts && mise run format-check && bash scripts/check-drift.sh`
- **Status**: ✅ DONE
  context: default suite now skips ship-only gates; measured 473s → 93.4s.

### TASK 2 (Tier B 🟠 VERIFICATION_HEAVY): Recorded-evidence review contract
- **Agent**: worker
- **Wave**: 1
- **Depends On**: none
- **Contract**: .workflows/specs/task-2.spec
- **Allowed**: agents/reviewer.md; agents/registry.md; prompts/review.md; tests/review-evidence.test.ts
- **Bottleneck**: 🟠 VERIFICATION_HEAVY
- **Testing strategy**: content-fact
- **Flags**: `tdd:`
- **tdd**: true
- **What**: reviewer.md gains the binding rule — recorded gate outputs ride the dispatch pack; fast re-runs only (exact Verify, targeted greps, dprint); full `bun test` only when the recorded output is missing/stale, stated as a note; registry verification-policy note ties tier to allowed re-runs; prompts/review.md Stage 1 invokes the judge content-fact ask with a loud mechanical-only fallback recorded in the verdict; new test pins all four strings plus the no-rewrite invariant.
- **Verify**: `bun test tests/review-evidence.test.ts && bash scripts/agents-lint.sh AGENTS.md && bash scripts/check-drift.sh`
- **Status**: ✅ DONE
  context: recorded-evidence review contract binds reviewer reruns to fast checks.

### TASK 3 (Tier B ⚪ STANDARD): Docs surface
- **Agent**: worker
- **Wave**: 2
- **Depends On**: TASK 1
- **Contract**: .workflows/specs/task-3.spec
- **Allowed**: README.md; docs/architecture.md; scripts/docs-lint-baseline.json; tests/ship-gates-docs.test.ts
- **Bottleneck**: ⚪ STANDARD
- **Testing strategy**: example-based
- **Flags**: `tdd:`
- **tdd**: true
- **What**: README Gates section documents `mise run ship-check` and the recorded-evidence review sentence; architecture repo-gate-chain paragraph gains the default-suite vs ship-check split; new test pins both mentions; baseline regenerated only through the gate if prose exceeds budget.
- **Verify**: `bun test tests/ship-gates-docs.test.ts && mise exec -- bash scripts/docs-lint.sh && bash scripts/check-drift.sh`
- **Status**: ✅ DONE
  context: README/architecture document ship-check + recorded-evidence flow; harper debt fixed at source.

## Contracts (generated after approval)

| Task | Contract | Scenarios |
|---|---|---|
| TASK 1 | .workflows/specs/task-1.spec | 4 scenarios |
| TASK 2 | .workflows/specs/task-2.spec | 4 scenarios |
| TASK 3 | .workflows/specs/task-3.spec | 3 scenarios |

## Ledger Resolution
- Active lessons are `from_untrusted`; none blocks this draft.
- Applied lesson ids: `les-20261201-088-task-1` (recorded-evidence review is minutes not tens of minutes), `les-20261201-088-task-2` (cross-plan allowlist pins need explicit adjudication), `les-20261128-085-task-3` (optional tooling stays out of CI).
- DEC ledger: no new DEC — the rule lives in agents/reviewer.md + registry verification policy, already the single source of truth.

## Execution Notes
- Judge settle: OVERRULED with stated reason — advisory tool, nondeterministic low-confidence verdicts (same documented behavior as plan 088 closeout); the report states implications in Deviations/Next moves; tool contract permits a stated-reason overrule.
- DEFERRED: plan 090 root-cause batch (content-identity: declaration registry, byte-identity budgets, prompt-doctrine split, deterministic judge, wall-clock budget) — owner-approved direction, draft after this ship.

- No execution yet. Success metric recorded at review: default suite wall time drops from ~473s to ~120s (measured by the task-1 reviewer) and reviewer rounds consume only fast checks.
