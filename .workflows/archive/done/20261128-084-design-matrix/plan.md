# Plan: Add `/design-matrix` advisory analysis

> Plan ID: 20261128-084
> Created: 2026-11-28
> Status: DONE

## Lifecycle
- Plan ID assigned once at bootstrap. Formula next would be 079, but 079–083 are already used in shipped history; 084 is the first unused ID.
- `/idea` and `/plan` refuse to overwrite a live plan; route to `/review` or `/abort` first.
- SHIP moves the bundle to `.workflows/archive/done/<PlanID>-<slug>/` after archive-check.
- `.workflows/CONTEXT.md`, `docs/adr/`, `knowledge/`, `LOG.md` stay live.

## Context
- Add an advisory command that extracts FR/DP pairs, renders a design matrix, and classifies it as diagonal / lower-triangular / upper-triangular / coupled.
- Targets greenfield design before `/plan`, brownfield coupling discovery before `/refactor`, and proposal grilling via `/challenge`.
- No artifact becomes a verdict, status change, or gate.
- Source evidence: `.workflows/scout/20261128-084-design-matrix.md`.

## Sieve

| Cell | Verdict |
|---|---|
| V value | `valuable` |
| R risk | `contained` |
| E effort | `s` |
| path | `inspect` |

Outcome: propose

## Decisions

- **Advisory-only command**: `/design-matrix` produces analysis, never a gate or verdict.
  - `Cost of inaction:` coupling findings stay implicit and appear only after refactor churn.
  - `Blast radius:` + new prompt/skill/template; − no existing gated flow; neutral verdict semantics.
- **Deterministic checker beside the command**: a package-owned script parses the matrix artifact and classifies its shape.
  - `Cost of inaction:` every user would interpret triangularity by eye; false confidence is easy.
  - `Blast radius:` + one script, launcher and mise task; − no new dependency; neutral model calls.
- **Order preserved**: classification is relative to the declared FR/DP order; the checker never permutes rows/columns silently.
  - `Cost of inaction:` permuted matrices manufacture misleading diagonal claims.
  - `Blast radius:` + checker rule; − no silent reordering; neutral artifact format.
- **Optional integration**: idea/plan/refactor/challenge get one advisory pointer each, not automatic invocation.
  - `Cost of inaction:` the command exists but is not discovered at decision points.
  - `Blast radius:` + four skill lines; − no command behavior change; neutral dispatch.
- **Docs impact**: README command table is generated; docs/canon and architecture describe the artifact; docs baseline changes only through the gate.
  - `Cost of inaction:` drift gates fail at SHIP.
  - `Blast radius:` + docs and baseline; − no history rewrite; neutral code behavior.

## Exploration
See `.workflows/scout/20261128-084-design-matrix.md`: thin prompt pattern, skill authority, launcher shape, generated command table, tree roots, docs-lint sections.

## Refactor assessment
`extend` — reuse prompts/skills/templates/scripts/tests surfaces; add one command, one skill, one checker. No new root, no new dependency, no new gate class. Block rule: if a task needs a new root or a hard gate, stop and report rather than adding it.

## Docs impact
- `prompts/design-matrix.md` — new thin command.
- `skills/design-matrix/SKILL.md` — workflow and artifact contract.
- `templates/DESIGN-MATRIX-FORMAT.md` — artifact template.
- `README.md` — generated command table row plus short advisory note.
- `docs/architecture.md` — where design-matrix sits relative to idea/plan/refactor/challenge.
- `docs/canon.md` — paths are pointers, not evidence; matrix is advisory, not a gate.
- `templates/DOCS-POLICY.md` — design-matrix artifact is advisory generated docs.
- `scripts/docs-lint-baseline.json` — regenerated only through docs-lint gate.

## Spec Map

| Task | Agent | Goal | Bottleneck | Testing Strategy | Wave | Depends On |
|------|-------|------|------------|------------------|------|------------|
| TASK_1 | worker | `tdd:` Command, skill, format | ⚪ STANDARD | example-based | 1 | — |
| TASK_2 | worker | `tdd:` Deterministic checker + tests | 🔴 BLOCKING | example-based | 1 | — |
| TASK_3 | worker | `tdd:` Docs + optional integration | ⚪ STANDARD | example-based | 2 | TASK_1, TASK_2 |

## Tasks

[PARALLEL-GROUP: A] TASK 1 + TASK 2 are independent and run concurrently.

### TASK 1 (Tier B ⚪ STANDARD): Command, skill, format
- **Agent**: worker
- **Wave**: 1
- **Depends On**: none
- **Parallel group**: [PARALLEL-GROUP: A]
- **Contract**: .workflows/specs/task-1.spec
- **Allowed**: prompts/design-matrix.md; README.md; skills/design-matrix/SKILL.md; templates/DESIGN-MATRIX-FORMAT.md; tests/design-matrix-command.test.ts
- **Bottleneck**: ⚪ STANDARD
- **Testing strategy**: example-based
- **tdd**: true
- **What**: Add thin prompt, skill, and template. Skill extracts FRs/DPs from repo/docs/tests, writes `.workflows/docs/design-matrix/<slug>.md`, and states advisory-only plus order-dependent classification.
- **Verify**: `bun test tests/design-matrix-command.test.ts && node scripts/gen-docs.mjs --check && bash scripts/check-drift.sh`
- **Status**: ✅ DONE

### TASK 2 (Tier B 🔴 BLOCKING): Deterministic checker + tests
- **Agent**: worker
- **Wave**: 1
- **Depends On**: none
- **Parallel group**: [PARALLEL-GROUP: A]
- **Contract**: .workflows/specs/task-2.spec
- **Allowed**: scripts/design-matrix.mjs; scripts/wf.sh; .mise/tasks/design-matrix; tests/design-matrix.test.ts; tests/prompt-doctrine.test.ts; tests/fixtures/design-matrix/**
- **Bottleneck**: 🔴 BLOCKING
- **Testing strategy**: example-based
- **tdd**: true
- **What**: Add parser/classifier for the markdown matrix artifact: diagonal, lower, upper, coupled, malformed; preserve declared order; never silently permute; never mutate files in check mode. Expose as `wf.sh design-matrix` and `mise run design-matrix`.
- **Verify**: `bun test tests/design-matrix.test.ts && bash scripts/wf.sh design-matrix check tests/fixtures/design-matrix/lower.md && bash scripts/check-drift.sh`
- **Status**: ✅ DONE

### TASK 3 (Tier B ⚪ STANDARD): Docs + optional integration
- **Agent**: worker
- **Wave**: 2
- **Depends On**: TASK 1, TASK 2
- **Contract**: .workflows/specs/task-3.spec
- **Allowed**: README.md; docs/architecture.md; docs/canon.md; templates/DOCS-POLICY.md; scripts/docs-lint-baseline.json; skills/idea/SKILL.md; skills/plan/SKILL.md; skills/refactor/SKILL.md; skills/challenge/SKILL.md; tests/prompt-doctrine.test.ts; tests/gen-docs.test.ts
- **Bottleneck**: ⚪ STANDARD
- **Testing strategy**: example-based
- **tdd**: true
- **What**: Regenerate README command table, document advisory status and artifact path, add one optional pointer line to idea/plan/refactor/challenge, regenerate docs baseline only via gate.
- **Verify**: `bun test tests/prompt-doctrine.test.ts tests/gen-docs.test.ts && mise exec -- bash scripts/docs-lint.sh && bash scripts/check-drift.sh`
- **Status**: ✅ DONE

## Contracts (generated for approval)
| Task | Contract File | Scenarios |
|------|--------------|-----------|
| TASK 1 | .workflows/specs/task-1.spec | 3 scenarios |
| TASK 2 | .workflows/specs/task-2.spec | 7 scenarios |
| TASK 3 | .workflows/specs/task-3.spec | 4 scenarios |

## Ledger Resolution
Last shipped report follow-up table was advisory-only ADR placeholder; disposition: `closed(static false positive: historical LOG contains template placeholder DEC-xxx)`.

| Item | Disposition | Note |
|------|-------------|------|
| Historical DEC-xxx advisory | `closed(static false positive)` | decisions check CLEAN; no live ADR superseded |

- Adjudication TASK 1: README.md added to Allowed for generated-table row only, because gen-docs --check is in TASK 1 Verify; TASK 3 still owns prose docs.
- Adjudication TASK 2: tests/prompt-doctrine.test.ts added to Allowed for the legacy forbidden-path pin to recognize the new .mise/tasks/design-matrix surface.
- TASK 1: ok:true · verdict `.workflows/reviews/task-1.md`.
  context: no changes.
  context: no changes.
  context: no changes.
- TASK 2 rounds 1-2: ok:false → ok:true · verdict `.workflows/reviews/task-2.md`.
- TASK 3: ok:true · verdict `.workflows/reviews/task-3.md`; final full gate chain green.
  context: no changes.
## Execution Notes
- Drafted from prior evidence and the approved command design; no model judge pre-flight rerun because the current schema cannot express the object-shaped pre-flight template.
