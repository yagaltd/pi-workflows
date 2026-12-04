[cm-masked write content] # Plan: Gate subtraction

> Plan ID: 20261204-093
> Created: 2026-12-04
> Status: APPROVED

## Lifecycle
- Plan ID is assigned once at bootstrap: NNN = (entries in `.workflows/archive/done` + `.workflows/archive/superseded`) + 1, zero-padded to 3. Never reuse a Plan ID.
- `/idea` and `/plan` refuse to overwrite a live plan (DRAFT/APPROVED/IN PROGRESS) — route it to `/review` (ship → `archive/done/`) or `/abort` (abandon → `archive/superseded/`) first.
- SHIP (`/review`, all tasks ✅) → set Status: DONE and move the bundle (plan.md + specs/ + reviews/ + CONTEXT.snapshot.md) to `.workflows/archive/done/<PlanID>-<slug>/`.
- SHIP gate: run `bash "${PI_WORKFLOWS_BIN:-./scripts/wf.sh}" archive-check <archive-target-dir>` before the bundle move — a missing declared Docs impact path or a CHANGELOG without the Plan ID refuses the archive (templates/PROPOSAL-FORMAT.md).
- `/abort` → Status: SUPERSEDED, bundle to `.workflows/archive/superseded/<PlanID>-<slug>/` with reason.
- `.workflows/CONTEXT.md`, `docs/adr/`, `knowledge/`, `LOG.md` are never archived — durable knowledge outlives every plan.

## Refactor assessment

- **Scan**: `scripts/flow-gates.mjs`, `prompts/verify.md`, `extensions/index.ts` `lintPlan`/`contract-not-at-head`, `scripts/judge.mjs`, `scripts/closeout.mjs`, `scripts/bench-intake-triage.ts`, `scripts/docs-lint.sh`, `scripts/check-drift.sh`, `scripts/wip.mjs`, `tests/dispatch-contract.test.ts`, `tests/flows-gates.test.ts`, `tests/contract-format-rules.test.ts`, `tests/doctrine/*`, `tests/derived-pins.test.ts`, `tests/docs-debt.test.ts`, `scripts/docs-lint-baseline.json`, `scripts/docs-lint-raises.json`. `agent-spec lifecycle`/`guard` already cover Intent/Decisions/Boundaries/Acceptance Criteria; `bun test`, `dprint`, `docs-lint`, `check-drift` already cover formatting and repo hygiene.
- **Verdict**: `refactor-first` — the existing gate surface itself blocks the plan; subtract it in bounded waves, then keep only decision-traced checks.
- **Block rule**: overlap discovered mid-plan that contradicts the verdict stops the plan and escalates to the human.

## Docs impact
- `docs/architecture.md` — describe the reduced gate chain and the removed per-spec staging shim.
- `README.md` — update the gate/command surface to match the shipped chain.
- `CHANGELOG: v0.15.33 — gate subtraction — plan 20261204-093 complete (five tasks)`

## Context
- The gate surface grew into harness self-checks: 133 TypeScript test files, 16 `check-drift` sections, 7 `docs-lint` sections, 21 `.mise/tasks`, 24 `wf.sh` verbs.
- `mise run bench-gates -- --suite` measures 194 s total; full `bun test` is 186 s (`.workflows/scout/20261204-093-gate-subtraction.md`).
- Recent failures are mostly gate-state artifacts: stale baseline, WIP `awaiting-review`, stale reviewer worktree, pin repairs — not worker boundary violations.
- `agent-spec 0.3.5` still lacks `guard --spec`; `scripts/flow-gates.mjs` carries a temp-dir-per-spec workaround from `050da47`.
- TypeLLM/confidence is advisory only; `scripts/closeout.mjs` defaults to mechanical settle. `kani` is not implemented in tracked code.
- Constraint: keep `agent-spec lifecycle` + `guard`, `bun test`, `dprint`, minimal docs/drift, WIP proof, mechanical settle, post-merge reviewer. No new check may lack a named defect.

## Sieve

| Cell | Verdict |
|---|---|
| V value | `valuable` |
| R risk | `contained` |
| E effort | `m` |
| path | `inspect` |

Outcome: propose

`park` never appears as an Outcome — parked ideas are ledger rows (`.workflows/ideas.md`), never plan files.

## Decisions

- **Delete the per-spec guard shim**: replace `scripts/flow-gates.mjs` temp-dir staging with one `agent-spec guard --spec-dir .workflows/specs --code . --change-scope staged` + one `agent-spec lifecycle` per spec; keep `lintPlan`/`contract-not-at-head` narrowly.
  - `Cost of inaction:` 569 lines from `050da47` keep producing plan-lint drift, WIP-scope adjudications and 3-review-round fixes.
  - `Blast radius:` `scripts/flow-gates.mjs` −, `prompts/verify.md` −, `extensions/index.ts` neutral, three test files −.
- **Archive TypeLLM confidence from the default path**: keep `--model-settle` opt-in only; remove `scripts/bench-intake-triage.ts` from the decision surface.
  - `Cost of inaction:` 2444-line bench plus confidence/probability wiring remains with no measured plan-level outcome.
  - `Blast radius:` `scripts/judge.mjs` −, `scripts/closeout.mjs` neutral, `scripts/bench-intake-triage.ts` archived, `scripts/intent-guard.mjs`/`scripts/format-chooser.mjs` − if they only carry confidence.
- **Finish content-identity conversion**: numeric pins and prose-module tests become one content-fact check per named defect; retire routine baseline regeneration.
  - `Cost of inaction:` every doc edit triggers `--write-baseline`, then 12 cascading tests.
  - `Blast radius:` `tests/doctrine/*` −, `tests/derived-pins.test.ts` −, `tests/docs-debt.test.ts` −, `scripts/docs-lint-baseline.json` −, `scripts/docs-lint-raises.json` neutral.
- **Scope WIP proof to the active plan**: keep `scripts/wip.mjs` but stop `scripts/check-drift.sh` section 13 from cascading on unrelated docs edits.
  - `Cost of inaction:` one-line glossary edits break 12 tests until `wip ready`/`wip verify` are replayed.
  - `Blast radius:` `scripts/check-drift.sh` −, `scripts/wip.mjs` neutral, `tests/*` −.
- **Keep the thin spine**: `agent-spec lifecycle` + `guard`, `bun test`, `dprint`, minimal docs/drift, WIP proof, mechanical settle, post-merge reviewer.
  - `Cost of inaction:` no verification at trust boundaries.
  - `Blast radius:` all task specs +, `README.md` +, `docs/architecture.md` +, `CHANGELOG.md` +.

## Exploration
See `.workflows/scout/20261204-093-gate-subtraction.md` — commit hashes, file:line facts, measured gate timings, and churn counts. No additional exploration needed.

## Spec Map

| Task | Agent | Goal | Bottleneck | Testing Strategy | Wave | Depends On |
|------|-------|------|------------|------------------|------|------------|
| TASK_1 | scout | Classify last 5 archived plans' gate failures and capture reduced-chain baseline | ⚪ | example-based | 0 | — |
| TASK_2 | worker | Remove per-spec guard shim and its 3 test files | 🔴 | example-based | 1 | TASK_1 |
| TASK_3 | worker | Archive TypeLLM confidence surface to opt-in only | ⚪ | example-based | 2 | TASK_2 |
| TASK_4 | worker | Convert numeric pins / doctrine prose tests to content-facts | 🟠 | example-based | 2 | TASK_2 |
| TASK_5 | worker | Scope WIP proof to active plan + update docs | ⚪ | example-based | 3 | TASK_3, TASK_4 |

`**tdd**: true` is the only switch for the gate layer. The Goal cell carries no flag; the two-phase shape follows `agents/dispatch-shapes.md`. Every scenario needs a `Test:` selector. Gaming, weakening and drift checks stay uncovered (DEC-003 accepted risk).

## Tasks

TASK field bullets use canonical grammar `- **Label**: value` (colon outside bold; see CONTRACT-FORMAT, "Plan TASK bullet grammar"). The dispatcher derives each contract path as `.workflows/specs/task-<num>.spec` and prints it in the pack. The six bullets below are the parser's data fields; `**Agent**`, `**What**`, `**Testing strategy**`, `**Skills**` and `**Parallel group**` are human annotations only. A task body carries no flag, contract or bottleneck bullet; the heading's bare emoji is the policy tag.

### TASK 1 (Tier B, ⚪): Instrument and replay gate failures
- **Agent**: scout
- **What**: Produce `.workflows/reviews/gate-subtraction-replay.md` classifying the last 5 archived plans' failures as worker-defect / gate-false-positive / bookkeeping, with current and reduced-chain timings.
- **Wave**: 0
- **Depends On**: none
- **Allowed**: .workflows/reviews/gate-subtraction-replay.md
- **tdd**: false
- **Verify**: test -f .workflows/reviews/gate-subtraction-replay.md
- **Status**: ✅ DONE

### TASK 2 (Tier B, 🔴): Remove the per-spec guard shim
- **Agent**: worker
- **What**: Replace `scripts/flow-gates.mjs` temp-dir staging with one guard call + one lifecycle per spec; delete the three test files added by `050da47`; keep `lintPlan` and `contract-not-at-head` narrowly.
- **Wave**: 1
- **Depends On**: TASK 1
- **Allowed**: scripts/flow-gates.mjs, prompts/verify.md, tests/dispatch-contract.test.ts, tests/flows-gates.test.ts, tests/contract-format-rules.test.ts, tests/gate-subtraction.test.ts/**
- **tdd**: true
- **Verify**: bun test tests/gate-subtraction.test.ts && mise run format-check
- **Status**: ⬜ PENDING

### TASK 3 (Tier B, ⚪): Archive TypeLLM confidence surface
- **Agent**: worker
- **What**: Keep `--model-settle` opt-in; remove confidence/probability wiring from the default path; archive `scripts/bench-intake-triage.ts` and connected bench tasks.
- **Wave**: 2
- **Depends On**: TASK 2
- **Allowed**: scripts/judge.mjs, scripts/closeout.mjs, scripts/bench-intake-triage.ts, scripts/intent-guard.mjs, scripts/format-chooser.mjs, .mise/tasks/bench-intake-triage, tests/judge.test.ts
- **tdd**: true
- **Verify**: bun test tests/judge.test.ts tests/closeout.test.ts && mise run format-check
- **Status**: ⬜ PENDING

### TASK 4 (Tier B, 🟠): Finish content-identity conversion
- **Agent**: worker
- **What**: Replace numeric pins / doctrine prose-module tests with one content-fact check per named defect; retire routine baseline regeneration.
- **Wave**: 2
- **Depends On**: TASK 2
- **Allowed**: tests/doctrine/**, tests/derived-pins.test.ts, tests/docs-debt.test.ts, tests/prompt-doctrine.test.ts, scripts/docs-lint.sh, scripts/docs-lint-baseline.json, scripts/docs-lint-raises.json, tests/declared-surfaces.test.ts
- **tdd**: true
- **Verify**: mise exec -- bun test && bash scripts/docs-lint.sh && bash scripts/check-drift.sh
- **Status**: ⬜ PENDING

### TASK 5 (Tier B, ⚪): Scope WIP proof and update docs
- **Agent**: worker
- **What**: Keep WIP proof but stop section 13 cascades; update `docs/architecture.md`, `README.md` and `CHANGELOG.md` for the reduced chain.
- **Wave**: 3
- **Depends On**: TASK 3, TASK 4
- **Allowed**: scripts/check-drift.sh, scripts/wip.mjs, tests/check-drift.test.ts, docs/architecture.md, README.md, CHANGELOG.md
- **tdd**: true
- **Verify**: mise run ship-check && bash scripts/wf.sh archive-check .workflows/archive/done/20261204-093-gate-subtraction
- **Status**: ⬜ PENDING

(No verify/quality tasks: `/next` verdict-gates every task automatically; `/review` is the final gate at SHIP.)

## Contracts (generated after approval)
| Task | Contract File | Scenarios |
|------|--------------|-----------|
| TASK 1 | .workflows/specs/task-1.spec | 4 scenarios |
| TASK 2 | .workflows/specs/task-2.spec | 5 scenarios |
| TASK 3 | .workflows/specs/task-3.spec | 5 scenarios |
| TASK 4 | .workflows/specs/task-4.spec | 6 scenarios |
| TASK 5 | .workflows/specs/task-5.spec | 5 scenarios |

## Ledger Resolution
Drain before grow: every row of the last ship report's follow-up table is resolved here — token grammar: `done(<task-ref>)` / `closed(<reason>)` / `deferred(trigger: <condition>)`.

| Item | Disposition | Note |
|------|-------------|------|
| pre-commit hook dprint TMPDIR | done(20261204-092/fix-plan-template-drift) | shipped in `d9df68f` |
| plan template / parser drift | done(20261204-092/fix-plan-template-drift) | shipped in `d9df68f` |
| TypeLLM confidence impact | closed(no plan-level A/B exists) | this plan archives it |
| over-engineered gate surface | done(20261204-093/TASK_2-5) | this plan subtracts it |

## Execution Notes
TASK 1 ✅ DONE — worker 1m37s / $0.0350, reviewer 1m19s / $0.0179; replay artifact 101 lines; 14 classified failure rows; reduced-chain speed savings unmeasured.
- context: updated — gate-failure classification terms and the reduced-chain projection limit promoted to .workflows/CONTEXT.md.
- TASK 2 scope adjudication — one surviving test file under tests/gate-subtraction.test.ts/** carries the five exact Test: selectors and mirrors each Allowed boundary; Verify runs that test tree; the three shim test files remain deletions.
- Round 1 P1 fixes — the shipped 092 spec was removed from the live spec set (Git history preserves it), and .workflows/specs was removed from TASK 2's spec boundary.
- Layer 3/4 sweep — docs-lint, check-drift and README command wiring are clean; the 53 stale code files are 38 tests plus 15 internal gate/doc files from 17 commits. README's drift table lacks the Path hygiene row for section 14; TASK 5 owns that declared Docs impact. See .workflows/reviews/task-2-scope.md.
lessons: les-20261201-091-task-1 (lean flow doctrine), les-20261201-091-task-2 (baseline regen + docs debt), les-20261201-091-task-3 (derived numeric pins), les-20261201-089-task-1 (ship-gate split), les-20261201-089-task-2 (recorded-evidence review)
