# Plan: Content-identity root cause batch — kill count-identity pins

> Plan ID: 20261201-090
> Created: 2026-12-01
> Aborted: 2026-12-01 — owner: mechanical checks must live as task-scoped tests inside each .spec with the agent choosing the most suitable subset; restructure first, resume content-identity work under the leaner flow
> Status: SUPERSEDED

## Lifecycle
- Plan id: archives done=82 + superseded=2 → formula 085; 080–089 used → first unused 090 (`.workflows/scout/20261201-090-content-identity.md:2`).
- `/plan` refuses to overwrite a live plan; ship or abort first.
- SHIP sets Status: DONE and moves plan.md + specs/ + reviews/ + CONTEXT.snapshot.md to `.workflows/archive/done/20261201-090-content-identity/`.
- SHIP runs `bash "${PI_WORKFLOWS_BIN:-./scripts/wf.sh}" archive-check <archive-target-dir>` before the move; `/abort` moves to `superseded/`.
- `.workflows/CONTEXT.md`, `docs/adr/`, `knowledge/`, `LOG.md` are never archived.

## Context
- Owner-approved direction recorded as the 089 closeout DEFERRED marker: replace count-identity pins with content-identity assertions (`.workflows/scout/20261201-090-content-identity.md:3`).
- Numeric pins live in three files as duplicate detection while docs-lint already enforces actual ≤ committed baseline (`.workflows/scout/20261201-090-content-identity.md:4`).
- The 6-block/95-entry allowlist in final-integration forced an adjudication in every plan since 085 (`.workflows/scout/20261201-090-content-identity.md:5`); the declaration sources (plan `**Allowed**` lines + spec `### Allowed Changes`) already exist (`.workflows/scout/20261201-090-content-identity.md:6`).
- Judge settle is a network call with nondeterministic flips — two stated-reason overrules are on record (`.workflows/scout/20261201-090-content-identity.md:7`, `:8`).
- Timing precedent exists (bench scripts with JSON schema pins) but per-gate wall time is unrecorded; suite baseline is now ~102s (`.workflows/scout/20261201-090-content-identity.md:9`, `:10`).
- The Tier-2 rewrite proved literal base-SHA pins are rewrite-fragile; derive them at runtime (`.workflows/scout/20261201-090-content-identity.md:12`).
- prompt-doctrine split must be content-identical moves only (`.workflows/scout/20261201-090-content-identity.md:11`).

## Sieve

| Cell | Verdict |
|---|---|
| V value | `valuable` |
| R risk | `contained` |
| E effort | `m` |
| path | `inspect` |

Outcome: propose

## Decisions

- **Gates timing is recorded, not guessed**: new `scripts/bench-gates.ts` times dprint, docs-lint, check-drift (and optionally the suite) into a JSON file with a pinned schema; `mise run bench-gates` forwards it; replay/tests need no network.
  - `Cost of inaction:` the 473s→102s win and future regressions stay invisible.
  - `Blast radius:` new script + `.mise/tasks/bench-gates` + test; no gate semantics.
- **Settle judge defaults to mechanical**: `closeout.mjs judge` derives findings from report sections (Deferred/Deviations/Implications presence) deterministically; the typesafe model ask moves behind `--model-settle` (advisory, opt-in).
  - `Cost of inaction:` nondeterministic pYes flips keep forcing stated-reason overrules.
  - `Blast radius:` `scripts/closeout.mjs` + its tests; report format unchanged; `judge ask` for content tables elsewhere untouched.
- **Numeric pins become derived, detection stays**: hardcoded `total:`/`≤170`/per-file ceilings are replaced by reading the committed baseline/content at runtime plus a byte-identity regeneration check; docs-lint remains the actual≤baseline enforcer; literal base-SHA pins (TASK4_BASE_083) become runtime `git rev-list` lookups.
  - `Cost of inaction:` every docs/prompt change re-opens hand-archaeology in three files.
  - `Blast radius:` the three test files only; a rise still fails (baseline diff + docs-lint), so detection power is preserved, not weakened.
- **Allowlist becomes a declaration registry**: new `scripts/declared-surfaces.ts` computes the allowed set from archived/live plans' `**Allowed**` lines and spec `### Allowed Changes` plus SHIP_OWNED; final-integration's guards consult it; hardcoded per-plan blocks are deleted.
  - `Cost of inaction:` every future plan needs another adjudication round (proven in 085-089).
  - `Blast radius:` containment heart — the registry must be strictly derived (no hand list) and a negative test must prove undeclared paths still fail.
- **prompt-doctrine splits by move-only**: 3,200 lines split into era modules under `tests/doctrine/` with a re-export barrel; zero content edits during the move; any content conflict stops the task and escalates.
  - `Cost of inaction:` one 3,200-line file keeps slowing every run and every edit conflict.
  - `Blast radius:` test imports only; selectors and pin text byte-identical.
- **No new hard gate, no dependency, no CI**: everything ships as tests + optional mise tasks; TDD shape for all five.
  - `Cost of inaction:` none; keeps risk `contained`.
  - `Blast radius:` none beyond declared files.

## Exploration
Scout facts are in `.workflows/scout/20261201-090-content-identity.md`; counts (6 blocks, 95 entries, 3,200 lines, ~102s suite) are measured, not estimated.

## Refactor assessment (mandatory)

- **Scan**: `scripts/bench-*.ts` (pattern), `scripts/closeout.mjs` + `tests/closeout*.test.ts`, `tests/final-integration.test.ts`, `tests/prompt-doctrine.test.ts`, `tests/mise-tasks.test.ts`, `.mise/tasks/` file-task pattern, `scripts/docs-lint.sh` (enforcer, unchanged).
- **Verdict**: `extend` — replaces duplicate numeric pins with derived reads, adds one bench script, and moves prompt-doctrine content; the enforcement chain (docs-lint, drift, tdd-guard) is unchanged.
- **Block rule**: overlap discovered mid-plan that contradicts this verdict stops the plan and escalates to the human. Never absorb silent overlap.

## Docs impact (mandatory)

Docs impact:
- `README.md` — Gates section gains `mise run bench-gates` one-liner; settle mechanical-default noted where closeout is described.
- `docs/architecture.md` — repo gate chain paragraph: derived pins + declaration registry sentence.
- `scripts/docs-lint-baseline.json` — only if new prose exceeds a file budget, regenerated through the gate, never by hand.
- CHANGELOG: v0.15.32 — content-identity batch: gate timing, deterministic settle, derived pins, declaration registry, prompt-doctrine split — plan 20261201-090 (gate-written at SHIP; outside worker Allowed Changes).

## Spec Map

| Task | Agent | Goal | Bottleneck | Testing Strategy | Wave | Depends On |
|------|-------|------|------------|------------------|------|------------|
| TASK 1 | worker | Gates timing harness `tdd:` | ⚪ STANDARD | example-based | 1 | — |
| TASK 2 | worker | Deterministic settle default `tdd:` | 🔴 BLOCKING | content-fact | 1 | — |
| TASK 3 | worker | Derived numeric pins `tdd:` | 🔴 BLOCKING | example-based | 2 | TASK 2 |
| TASK 4 | worker | Declaration registry `tdd:` | 🔴 BLOCKING | example-based | 3 | TASK 3 |
| TASK 5 | worker | prompt-doctrine move-only split `tdd:` | 🟡 RISKY | content-fact | 3 | TASK 3 |

**Task flags**: `tdd:` routes each build task through tester Wave A → tdd-guard gate → Wave B worker + reviewer.

## Tasks

[PARALLEL-GROUP: A] TASK 1 + TASK 2 are independent and run concurrently.

### TASK 1 (Tier B ⚪ STANDARD): Gates timing harness
- **Agent**: worker
- **Wave**: 1
- **Depends On**: none
- **Contract**: .workflows/specs/task-1.spec
- **Allowed**: scripts/bench-gates.ts; .mise/tasks/bench-gates; tests/bench-gates.test.ts
- **Bottleneck**: ⚪ STANDARD
- **Testing strategy**: example-based
- **Flags**: `tdd:`
- **tdd**: true
- **What**: Bun script times dprint, docs-lint, check-drift (suite behind `--suite`) with wall-clock ms per gate + total into JSON (schema-pinned: runAt, gates[{name,ms,exit}], totalMs); `mise run bench-gates` file task; test uses a stubbed/fast subset and asserts schema, no model/network calls.
- **Verify**: `bun test tests/bench-gates.test.ts && mise run format-check && bash scripts/check-drift.sh`
- **Status**: ✅ DONE
  context: gate wall-times now recorded as schema-pinned JSON; no gate semantics added.

### TASK 2 (Tier B 🔴 BLOCKING): Deterministic settle default
- **Agent**: worker
- **Wave**: 1
- **Depends On**: none
- **Contract**: .workflows/specs/task-2.spec
- **Allowed**: scripts/closeout.mjs; tests/closeout-settle.test.ts; tests/closeout.test.ts (legacy judge test adaptation only)
- **Bottleneck**: 🔴 BLOCKING
- **Testing strategy**: content-fact
- **Flags**: `tdd:`
- **tdd**: true
- **What**: `closeout.mjs judge` settles mechanically from report sections (missing DEFERRED/Deviations/Implications markers → named findings) with zero network; `--model-settle` re-enables the typesafe ask as advisory; two consecutive runs over the same report must return byte-identical verdict JSON; exit codes unchanged (0 findings / 1 findings / 2 usage).
- **Verify**: `bun test tests/closeout-settle.test.ts && bash scripts/check-drift.sh`
- **Status**: ✅ DONE
  context: settle default is deterministic and offline; model path preserved behind an opt-in flag.

### TASK 3 (Tier B 🔴 BLOCKING): Derived numeric pins
- **Agent**: worker
- **Wave**: 2
- **Depends On**: TASK 2
- **Contract**: .workflows/specs/task-3.spec
- **Allowed**: tests/final-integration.test.ts; tests/prompt-doctrine.test.ts; tests/mise-tasks.test.ts; tests/derived-pins.test.ts
- **Bottleneck**: 🔴 BLOCKING
- **Testing strategy**: example-based
- **Flags**: `tdd:`
- **tdd**: true
- **What**: replace hardcoded budget/line-count/ceiling constants with values read from the committed baseline and file contents at runtime; add a byte-identity check (regenerated baseline == committed baseline); convert literal base-SHA pins to runtime `git rev-list` lookups; new test pins: no bare numeric budget constants remain in the three files, a seeded rise still fails, byte-identity holds.
- **Verify**: `bun test tests/derived-pins.test.ts tests/final-integration.test.ts tests/mise-tasks.test.ts && bash scripts/check-drift.sh`
- **Status**: ⬜ PENDING

### TASK 4 (Tier B 🔴 BLOCKING): Declaration registry
- **Agent**: worker
- **Wave**: 3
- **Depends On**: TASK 3
- **Contract**: .workflows/specs/task-4.spec
- **Allowed**: scripts/declared-surfaces.ts; tests/final-integration.test.ts; tests/declared-surfaces.test.ts
- **Bottleneck**: 🔴 BLOCKING
- **Testing strategy**: example-based
- **Flags**: `tdd:`
- **tdd**: true
- **What**: registry parses archived + live plans' `**Allowed**` lines and specs' `### Allowed Changes`, unions with SHIP_OWNED, exposes `isDeclared(path)`; final-integration's two guards replace the 6 hardcoded blocks with registry calls; negative test proves an undeclared path still fails; performance: parse once per run (cache), <100ms.
- **Verify**: `bun test tests/declared-surfaces.test.ts tests/final-integration.test.ts && bash scripts/check-drift.sh`
- **Status**: ⬜ PENDING

### TASK 5 (Tier B 🟡 RISKY): prompt-doctrine move-only split
- **Agent**: worker
- **Wave**: 3
- **Depends On**: TASK 3
- **Contract**: .workflows/specs/task-5.spec
- **Allowed**: tests/prompt-doctrine.test.ts; tests/doctrine/**; tests/doctrine-split.test.ts
- **Bottleneck**: 🟡 RISKY
- **Testing strategy**: content-fact
- **Flags**: `tdd:`
- **tdd**: true
- **What**: split the 3,200-line file into era modules under `tests/doctrine/` (move-only: every test body byte-identical, barrel re-exports keep the original file as a thin entry); new test pins: total test count unchanged, selector names unchanged, per-module line sums equal original; any content conflict → stop and report, never edit pin text.
- **Verify**: `bun test tests/doctrine-split.test.ts && bun test tests/prompt-doctrine.test.ts && bash scripts/check-drift.sh`
- **Status**: ⬜ PENDING

## Contracts (generated after approval)

| Task | Contract | Scenarios |
|---|---|---|
| TASK 1 | .workflows/specs/task-1.spec | 3 scenarios |
| TASK 2 | .workflows/specs/task-2.spec | 4 scenarios |
| TASK 3 | .workflows/specs/task-3.spec | 4 scenarios |
| TASK 4 | .workflows/specs/task-4.spec | 4 scenarios |
| TASK 5 | .workflows/specs/task-5.spec | 4 scenarios |

## Ledger Resolution
- Active lessons are `from_untrusted`; none blocks this draft.
- Applied lesson ids: `les-20261201-089-task-1` (ship-gate split: measure before optimizing), `les-20261201-089-task-3` (prose debt fixed at source beats baseline regeneration), `les-20261201-088-task-2` (cross-plan pins need explicit adjudication — this plan removes that class).
- DEC ledger: no new DEC — the doctrine line lives in the existing subtract-first/root-cause rules; the 089 closeout DEFERRED marker already records the owner direction.

- Adjudication TASK 2: tests/closeout.test.ts granted — its legacy `judge` call asserts the old always-ask default; adapted to pass the new --model-settle flag (intent preserved: judge reads report text only).
  context: no durable concept change; settle default made mechanical.
## Execution Notes
- No execution yet. Success metrics recorded at review: per-plan adjudication rounds for path allowlists → 0 after TASK 4; hardcoded numeric budget constants in the three test files → 0 after TASK 3; settle verdict byte-stable across runs after TASK 2; gate wall-times visible via bench-gates from TASK 1 onward.
