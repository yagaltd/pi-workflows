# Plan: Repeatable workflow-loop benchmark harness

> Plan ID: 20261128-085
> Created: 2026-11-28
> Status: IN PROGRESS

## Lifecycle
- Plan ID is assigned once at bootstrap: NNN = (entries in `.workflows/archive/done` + `.workflows/archive/superseded`) + 1, zero-padded to 3. Never reuse a Plan ID.
- `/idea` and `/plan` refuse to overwrite a live plan (DRAFT/APPROVED/IN PROGRESS) — route it to `/review` (ship → `archive/done/`) or `/abort` (abandon → `archive/superseded/`) first.
- SHIP (`/review`, all tasks ✅) → set Status: DONE and move the bundle (plan.md + specs/ + reviews/ + CONTEXT.snapshot.md) to `.workflows/archive/done/20261128-085-workflow-loop-benchmark/`.
- SHIP gate: run `bash "${PI_WORKFLOWS_BIN:-./scripts/wf.sh}" archive-check <archive-target-dir>` before the bundle move — a missing declared Docs impact path or a CHANGELOG without the Plan ID refuses the archive (templates/PROPOSAL-FORMAT.md).
- `/abort` → Status: SUPERSEDED, bundle to `.workflows/archive/superseded/20261128-085-workflow-loop-benchmark/` with reason.
- `.workflows/CONTEXT.md`, `docs/adr/`, `knowledge/`, `LOG.md` are never archived — durable knowledge outlives every plan.

## Context
- Goal: a repeatable harness that measures the current pi-workflows execution loop on one fixed small task — wall clock, token usage, tool calls, reviewer/fix rounds, precision against seeded defects, escaped defects, and stability across repeats — so future loop optimizations can be compared before/after (`.workflows/scout/20261128-085-workflow-loop-benchmark.md:4`, `:5`).
- Pi exposes the needed noninteractive surface: `--print/-p`, `--mode json`, `--session-dir`, `--agent-dir`, fixed `--model`/`--thinking`, plus `--no-extensions`, `--skill`, `--tools`, `--approve/-a` (`.workflows/scout/20261128-085-workflow-loop-benchmark.md:6`).
- Session JSONL carries assistant `usage` objects and timestamped tool/assistant entries, so wall time, token totals, tool-call counts, and round counts are derivable from an isolated session directory (`.workflows/scout/20261128-085-workflow-loop-benchmark.md:7`).
- Hidden correctness checks can live in the fixture directory as deterministic shell/Bun tests; the agent prompt must never see checker details (`.workflows/scout/20261128-085-workflow-loop-benchmark.md:10`).
- `scripts/bench-intake-triage.ts` already establishes recorded fixtures + replay + stable-outcome-only benchmarking; no reusable agent-loop harness exists locally — zeroshot has only Rust engine benches (`benches/performance.rs`, `benches/token_windows.rs`) (`.workflows/scout/20261128-085-workflow-loop-benchmark.md:8`, `:9`).
- Zeroshot's typed step/verifier bindings, finite-enum signals, bounded loops, and engine-enforced routing are methodology only; no zeroshot code is reused (`.workflows/scout/20261128-085-workflow-loop-benchmark.md:9`).
- Opt-in boundary: no CI gate, no model call during `bun test`, no API keys in fixtures, no network in recorded replay tests; real runs require owner-local Pi auth (`.workflows/scout/20261128-085-workflow-loop-benchmark.md:12`).
- `.workflows/tree.json` allows roots `fixtures`, `scripts`, `tests`, `docs`, `templates`, `skills`; no new root is needed (`.workflows/scout/20261128-085-workflow-loop-benchmark.md:11`).
- Plan ID 085 is the first unused id (`.workflows/scout/20261128-085-workflow-loop-benchmark.md:3`).

## Sieve

| Cell | Verdict |
|---|---|
| V value | `valuable` |
| R risk | `contained` |
| E effort | `m` |
| path | `inspect` |

Outcome: propose

## Decisions

- **Fixture owns the hidden correctness checker; the agent prompt never sees checker details**: fixture prompt and checker live in separate files under `fixtures/workflow-loop/**`; tests assert no checker identifier leaks into the prompt.
  - `Cost of inaction:` a benchmark the agent can read becomes a self-scoring exercise; precision and escaped-defect metrics would be meaningless.
  - `Blast radius:` `fixtures/workflow-loop/**` +, `tests/workflow-loop-fixture.test.ts` +, agent prompt − (blind by design), gates neutral.
- **Harness runs a fixed prompt through Pi noninteractive CLI with pinned model/thinking options and isolated session/agent dirs, parses JSONL usage/tool events, records N repeats, and reports stable outcomes only**: CLI flags are fixed by the harness, not by the caller; unstable repeats are reported, never treated as a pass.
  - `Cost of inaction:` ad-hoc manual runs cannot support before/after comparison; a single lucky run hides loop variance.
  - `Blast radius:` `scripts/bench-workflow-loop.ts` +, `scripts/wf.sh` +, `.mise/tasks/bench-workflow-loop` +, `tests/bench-workflow-loop.test.ts` +, reviewer/fix-round gates neutral.
- **Recorded fixture replay mode runs without model/network for CI; real benchmark mode requires local Pi auth and is owner-run**: replay mode is the `bun test` path; `--record` is an explicit, opt-in owner action.
  - `Cost of inaction:` keys or network in tests break hermetic CI; an always-on model call turns tests into a cost and flake source.
  - `Blast radius:` test suite + (hermetic), CI gate neutral (no new gate), owner environment + (local auth required for real runs).
- **Metrics JSON schema is fixed**: `runId`, `commit`, `model`, `thinking`, `repeat`, `wallMs`, `tokens: { input, output, total }`, `toolCalls`, `reviewerRounds`, `fixRounds`, `seededDefectsFound`, `escapedDefects`, `finalGatePass`, `stability`.
  - `Cost of inaction:` incompatible JSON files defeat cross-run comparison after optimizations.
  - `Blast radius:` fixture schema +, parser +, report +, docs +, no existing gate changed.
- **Report produces median/spread and before/after comparison from two JSON files; no pass/fail gate**: output is descriptive analytics only.
  - `Cost of inaction:` a gate would turn an experimental measurement into a blocking CI assertion; raw means hide variance.
  - `Blast radius:` report output +, `/review` gate neutral, CI neutral (no gate added).
- **Reuse zeroshot methodology only, not code**: typed step/verifier bindings, finite-enum signals, bounded loops, engine-enforced routing inspire the fixture/checker shape; no vendored zeroshot source.
  - `Cost of inaction:` copying an unrelated Rust engine harness creates a second, unmaintained benchmark path.
  - `Blast radius:` new fixture surface +, existing zeroshot repo neutral, no dependency added.
- **Baseline capture is opt-in and post-SHIP; no CI gate, no model during `bun test`, no keys/network in replay**: harness ships first; baseline is recorded by the owner afterward.
  - `Cost of inaction:` shipping with a baked-in baseline either blocks on auth or ships a stale measurement.
  - `Blast radius:` SHIP gate neutral, `mise run bench-workflow-loop` + (owner invocation only), CI neutral.

## Exploration
Scout facts are in `.workflows/scout/20261128-085-workflow-loop-benchmark.md` (see Context citations above). Key findings: reuse `scripts/bench-intake-triage.ts` replay/stable pattern; Pi CLI and JSONL supply all raw metrics; hidden checker belongs in the fixture; zeroshot contributes shape only; all required roots already exist.

## Refactor assessment (mandatory)

- **Scan**: `scripts/bench-intake-triage.ts` already covers recorded fixtures, replay mode, stable outcomes, and no-key/no-network tests; `scripts/wf.sh` (`:15`, `:50`) and `.mise/tasks/bench` provide the launcher pattern; `tests/golden-set.test.ts`, `tests/gen-docs.test.ts`, `tests/mise-tasks.test.ts`, `tests/prompt-doctrine.test.ts`, and `scripts/docs-lint-baseline.json` cover generated-surface verification; `.workflows/tree.json` permits `fixtures`, `scripts`, `tests`, `docs`, `templates`, `skills`. Local zeroshot contains only Rust engine benches — no agent-loop harness to adopt.
- **Verdict**: `extend` — this plan extends the existing recorded-fixture/replay benchmark pattern to the workflow execution loop; it does not create a second benchmark framework.
- **Block rule**: overlap discovered mid-plan that contradicts this verdict stops the plan and escalates to the human. Never absorb silent overlap.

## Docs impact (mandatory)

Docs impact:
- `README.md` — document `mise run bench-workflow-loop`, replay mode vs owner-run `--record`, `--baseline`, and two-file report usage.
- `docs/architecture.md` — describe fixture + hidden checker → pinned Pi runner → JSONL parser → metrics JSON → median/spread report, with the real/replay boundary.
- `docs/canon.md` — record the new `bench-workflow-loop` command and fixture tree in the documented command/file surface.
- `templates/DOCS-POLICY.md` — record the generated command/mise wiring expectation for benchmark commands.
- `scripts/docs-lint-baseline.json` — update the docs-lint budget for the new documented command surface.
- CHANGELOG: v0.15.26 — add workflow-loop benchmark harness with hidden-checker fixture, replay mode, and before/after report — plan 20261128-085 (gate-written at SHIP; outside worker Allowed Changes).

## Spec Map

| Task | Agent | Goal | Bottleneck | Testing Strategy | Wave | Depends On |
|------|-------|------|------------|------------------|------|------------|
| TASK 1 | worker | Benchmark fixture + hidden checker + report schema `tdd:` | 🔴 BLOCKING | example-based (fixture replay + schema assertions) | 1 | — |
| TASK 2 | worker | Harness + launcher/mise + JSONL parser `tdd:` | 🔴 BLOCKING | example-based (recorded JSONL + CLI wiring) | 1 | — |
| TASK 3 | worker | Docs + generated command/mise wiring tests `tdd:` | ⚪ STANDARD | content-fact + example-based | 2 | TASK 1, TASK 2 |

**Task flags**: `tdd:` routes each build task through tester Wave A (failing tests from the spec's exact `Test:` selectors) → tdd-guard gate → Wave B worker + reviewer, per `agents/dispatch-shapes.md` §TDD task shape. tdd-guard absent → loud SKIP and legacy single worker→reviewer shape.

## Tasks

[PARALLEL-GROUP: A] TASK 1 + TASK 2 are independent and run concurrently.

### TASK 1 (Tier B 🔴 BLOCKING): Benchmark fixture + hidden checker
- **Agent**: worker
- **Wave**: 1
- **Depends On**: none
- **Parallel group**: [PARALLEL-GROUP: A]
- **Contract**: `.workflows/specs/task-1.spec`
- **Allowed**: `fixtures/workflow-loop/**`, `tests/workflow-loop-fixture.test.ts`
- **Bottleneck**: 🔴 BLOCKING
- **Testing strategy**: example-based (fixture replay + schema assertions)
- **Flags**: `tdd:`
- **tdd**: true
- **What**: Create `fixtures/workflow-loop/**` with one fixed small-task agent prompt, seeded defects, a hidden deterministic correctness checker that computes precision and escaped defects, a recorded replay fixture with no keys and no network, and the fixed metrics JSON schema from Decisions. `tests/workflow-loop-fixture.test.ts` asserts checker precision against seeded vs escaped defects, schema completeness for all required fields, replay determinism without model/network, and that the agent prompt contains no checker details.
- **Verify**: `bun test tests/workflow-loop-fixture.test.ts && bash scripts/check-drift.sh`
- **Status**: ✅ DONE

### TASK 2 (Tier B 🔴 BLOCKING): Harness + launcher/mise + parser
- **Agent**: worker
- **Wave**: 1
- **Depends On**: none
- **Parallel group**: [PARALLEL-GROUP: A]
- **Contract**: `.workflows/specs/task-2.spec`
- **Allowed**: `scripts/bench-workflow-loop.ts`, `scripts/wf.sh`, `.mise/tasks/bench-workflow-loop`, `tests/bench-workflow-loop.test.ts`
- **Bottleneck**: 🔴 BLOCKING
- **Testing strategy**: example-based (recorded JSONL + CLI wiring)
- **Flags**: `tdd:`
- **tdd**: true
- **What**: Implement `scripts/bench-workflow-loop.ts` with replay mode (default for tests, no model/network), owner-only `--record`, pinned `--model`/`--thinking`, isolated `--session-dir`/`--agent-dir`, N repeats, JSONL usage/tool-event parsing, reviewer/fix-round extraction, stable-outcome-only acceptance, metrics JSON output, and a two-file median/spread before/after report with no pass/fail gate. Wire `scripts/wf.sh` dispatch and `.mise/tasks/bench-workflow-loop` so `bash scripts/wf.sh bench-workflow-loop --help` succeeds. `tests/bench-workflow-loop.test.ts` uses recorded JSONL only — no model call, no keys, no network.
- **Verify**: `bun test tests/bench-workflow-loop.test.ts && bash scripts/wf.sh bench-workflow-loop --help && bash scripts/check-drift.sh`
- **Status**: ✅ DONE

### TASK 3 (Tier B ⚪ STANDARD): Docs + generated wiring tests
- **Agent**: worker (cheap dispatch per registry)
- **Wave**: 2
- **Depends On**: TASK 1, TASK 2
- **Contract**: `.workflows/specs/task-3.spec`
- **Allowed**: `README.md`, `docs/architecture.md`, `docs/canon.md`, `templates/DOCS-POLICY.md`, `scripts/docs-lint-baseline.json`, `tests/prompt-doctrine.test.ts`, `tests/gen-docs.test.ts`, `tests/mise-tasks.test.ts, `tests/workflow-loop-fixture.test.ts`, `tests/final-integration.test.ts`
- **Bottleneck**: ⚪ STANDARD
- **Testing strategy**: content-fact + example-based
- **Flags**: `tdd:`
- **tdd**: true
- **What**: Update the declared Docs impact paths with the benchmark command surface, fixture/checker/runner/report architecture, and docs-lint budget; extend `tests/prompt-doctrine.test.ts`, `tests/gen-docs.test.ts`, and `tests/mise-tasks.test.ts` to prove the generated command/mise wiring matches the shipped harness. Do not add a CI gate.
- **Verify**: `bun test tests/prompt-doctrine.test.ts tests/gen-docs.test.ts tests/mise-tasks.test.ts && mise exec -- bash scripts/docs-lint.sh && bash scripts/check-drift.sh`
- **Status**: ✅ DONE

(No verify/quality tasks: `/next` verdict-gates every task automatically; `/review` is the final gate at SHIP.)

> **Owner note (human, not a plan task):** baseline capture happens after SHIP via `mise run bench-workflow-loop --record --baseline out/workflow-loop-before.json`. This command is intentionally outside the plan — no task records a baseline, and no CI gate runs it.

### TASK 4 (Tier B 🔴 BLOCKING): Final review fixes
- **Agent**: worker
- **Wave**: 3
- **Depends On**: TASK 3
- **Contract**: .workflows/specs/task-4.spec
- **Allowed**: scripts/bench-workflow-loop.ts; fixtures/workflow-loop/**; tests/workflow-loop-final-fixes.test.ts; README.md
- **Bottleneck**: 🔴 BLOCKING
- **Testing strategy**: example-based (recorded Pi-shape JSONL + stubbed Pi CLI)
- **tdd**: true
- **What**: Fix the seven final-review findings: real Pi JSONL vocabulary, record workspace staging, hidden-checker scoring during record, README replay fixture, baseline shorthand, temp credential cleanup, and fixture replay schema completeness.
- **Verify**: `bun test tests/workflow-loop-final-fixes.test.ts && bash scripts/wf.sh bench-workflow-loop --help && bash scripts/check-drift.sh`
- **Status**: ⬜ PENDING

## Contracts (generated after approval)

| Task | Contract File | Scenarios |
|------|--------------|-----------|
| TASK 1 | .workflows/specs/task-1.spec | 4 scenarios |
| TASK 2 | .workflows/specs/task-2.spec | 5 scenarios |
| TASK 3 | .workflows/specs/task-3.spec | 4 scenarios |
| TASK 4 | .workflows/specs/task-4.spec | 7 scenarios |

## Ledger Resolution
Drain before grow: no follow-up rows were supplied by the owner or the scout for this plan; there is nothing to resolve. If a last-ship follow-up table appears before approval, add one `done(<task-ref>)` / `closed(<reason>)` / `deferred(trigger: <condition>)` row per item here.

| Item | Disposition | Note |
|------|-------------|------|

- TASK 1: ok:true · verdict `.workflows/reviews/task-1.md`; stale-stamp blocker fixed by orchestrator.
  context: no changes.
- TASK 2: ok:true · verdict `.workflows/reviews/task-2.md`; stale-stamp blocker fixed by orchestrator.
  context: no changes.
- Adjudication TASK 3: tests/workflow-loop-fixture.test.ts granted for dprint formatting only; tests/final-integration.test.ts granted for stale plan-083 allowlist entry for templates/DOCS-POLICY.md.
  context: no changes.
- Adjudication TASK 3 (follow-up): same final-integration allowlist may also name declared plan-085 surfaces: .mise/tasks/bench-workflow-loop, fixtures/workflow-loop/**, scripts/bench-workflow-loop.ts, tests/bench-workflow-loop.test.ts, tests/workflow-loop-fixture.test.ts.
  context: no changes.
- Final review findings converted to TASK 4 with exact contract; wave 3 fix round.
  context: no changes.
## Execution Notes
- Scout artifact: `.workflows/scout/20261128-085-workflow-loop-benchmark.md` (facts cited in Context).
- lessons: none applied (no lesson ids supplied by scout; no active lesson contradicted).
- Wave plan: Wave 1 = TASK 1 + TASK 2 in `[PARALLEL-GROUP: A]` (disjoint Allowed Changes); Wave 2 = TASK 3; then `/review` final gate + SHIP.
- Baseline capture is deliberately deferred to the owner after SHIP; record cost, duration, and learnings per task here as tasks complete.
