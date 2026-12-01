# Plan: Repo hygiene — portable paths, history gate, history rewrite

> Plan ID: 20261201-088
> Created: 2026-12-01
> Status: DONE

## Lifecycle
- Plan id: archives done=80 + superseded=2 → formula 083; 083–087 used → first unused 088 (`.workflows/scout/20261201-088-repo-hygiene.md:2`).
- `/plan` refuses to overwrite a live plan; ship or abort first.
- SHIP sets Status: DONE and moves plan.md + specs/ + reviews/ + CONTEXT.snapshot.md to `.workflows/archive/done/20261201-088-repo-hygiene/`.
- SHIP runs `bash "${PI_WORKFLOWS_BIN:-./scripts/wf.sh}" archive-check <archive-target-dir>` before the move; `/abort` moves to `superseded/`.
- `.workflows/CONTEXT.md`, `docs/adr/`, `knowledge/`, `LOG.md` are never archived.

## Context
- GitHub history carries 172 subagent-authored commits, 158 machine-path subjects and 147 bodies with harness transcript fragments; five author identities including LAN-IP emails (`.workflows/scout/20261201-088-repo-hygiene.md:3`, `:4`).
- Eleven active tracked files and 31 archive files contain a personal home-directory path; two shipped scripts hardcode personal paths (`.workflows/scout/20261201-088-repo-hygiene.md:5`, `:6`).
- LAN IPs exist only in author fields, never in file content (`.workflows/scout/20261201-088-repo-hygiene.md:7`).
- Fixture/archive tests pin structure and paths, not personal-path literals, so scrubbing is safe (`.workflows/scout/20261201-088-repo-hygiene.md:8`).
- `uvx` is available and `git filter-repo` is not installed locally → the rewrite runs through `uvx git-filter-repo` (`.workflows/scout/20261201-088-repo-hygiene.md:9`).
- The rewrite needs stale worktrees/branches pruned first and remaps 144 SHA references inside `.workflows` afterward (`.workflows/scout/20261201-088-repo-hygiene.md:10`, `:12`).

## Sieve

| Cell | Verdict |
|---|---|
| V value | `valuable` |
| R risk | `serious` |
| E effort | `s` |
| path | `inspect` |

Outcome: propose

## Decisions

- **Fix forward first: portable paths and a path-hygiene gate (Tier 1) before any rewrite (Tier 2)**: gate commits stay normal; the rewrite runs only after Tier 1 ships and passes its gates.
  - `Cost of inaction:` scrubbing history while the working tree still reintroduces the same paths defeats the rewrite.
  - `Blast radius:` scripts +, fixtures +, tests +, `scripts/check-drift.sh` +, history neutral until Tier 2.
- **Personal paths become `<HOME>` in content; scripts resolve via `$HOME`/env**: `OPEN_DIAGRAM_CLI` reads `process.env.OPEN_DIAGRAM_CLI` falling back to `homedir()`, `LAYERFS_CHECKOUT` defaults to `$HOME/Documents/vibe/layerfs`, tests assert behavior not a literal.
  - `Cost of inaction:` the shipped renderer cannot run on any other machine.
  - `Blast radius:` `scripts/open-diagram-render.mjs` +, `scripts/bench-worktree-backend.sh` +, their tests +, callers unchanged (env override preserved).
- **The gate rejects `/home/<user>/` in every tracked file** (new check-drift section 14, including `.workflows/archive`): current tree must be clean for the gate to hold.
  - `Cost of inaction:` nothing stops recurrence after the rewrite.
  - `Blast radius:` `scripts/check-drift.sh` +, archive files scrubbed once +, `AGENTS.md` policy line +.
- **Squash discipline + one human identity (Tier 1 policy)**: gate merges of subagent branches use `git merge --squash` from now on; all human commits use `yagaltd <referryaga@gmail.com>`; AGENTS.md records both (40/60 lines today).
  - `Cost of inaction:` the noisy commit shape the owner rejected keeps reproducing.
  - `Blast radius:` `AGENTS.md` +, future history only, no existing gate change.
- **Tier 2 keeps subagent authorship but scrubs its messages**: `pi subagent <subagent@local>` stays truthful; subjects collapse to `subagent <task-name>`, harness transcript lines are dropped, personal home paths → `<HOME>` in messages and blobs; human author variants unify to `yagaltd <referryaga@gmail.com>`.
  - `Cost of inaction:` 158 machine-path subjects and 147 transcript bodies stay published forever.
  - `Blast radius:` every commit SHA changes, force-push required, `.workflows` SHA citations remapped from `commit-map`.
- **Tier 2 requires a fresh backup and force-with-lease push**: mirror-clone backup first, stale worktrees/branches pruned, gates re-run after rewrite, single force-with-lease push.
  - `Cost of inaction:` a rewrite mistake without a backup is unrecoverable.
  - `Blast radius:` all clones of this repo must re-clone; local gates neutral (same tree content modulo scrub).
- **No `.gitattributes` yet**: the Blotter ledger is private/gitignored, so no merge-union need exists (subtract-first).
  - `Cost of inaction:` none today; revisit when the ledger is committed.
  - `Blast radius:` none.

## Exploration
Scout facts are in `.workflows/scout/20261201-088-repo-hygiene.md`; counts were measured from the pushed history and `git grep` over the working tree.

## Refactor assessment (mandatory)

- **Scan**: `scripts/open-diagram-render.mjs`, `scripts/bench-worktree-backend.sh`, `tests/open-diagram-render.test.ts`, `fixtures/evals/packs/**`, `tests/intake/README.md`, `.workflows/LOG.md`, `.workflows/reviews/layerfs-bench.md`, `.workflows/archive/**`, `scripts/check-drift.sh`, `AGENTS.md`. Existing drift sections cover stamps/claims/gen-docs/check-tree — no path-hygiene section exists; no portability helper exists for the two scripts.
- **Verdict**: `extend` — extends the drift-gate family and existing script config style (`LAYERFS_CHECKOUT` env override already exists); the rewrite is a one-time history operation outside the working tree.
- **Block rule**: overlap discovered mid-plan that contradicts this verdict stops the plan and escalates to the human. Never absorb silent overlap.

## Docs impact (mandatory)

Docs impact:
- `AGENTS.md` — record the squash-merge discipline, the single human identity, and the no-personal-path rule.
- `scripts/check-drift.sh` — new section 14 path-hygiene gate (gate output is its own documentation, pinned by its test).
- CHANGELOG: v0.15.30 — portable paths, path-hygiene gate, and one-time history cleanup — plan 20261201-088 (gate-written at SHIP; outside worker Allowed Changes).

## Spec Map

| Task | Agent | Goal | Bottleneck | Testing Strategy | Wave | Depends On |
|------|-------|------|------------|------------------|------|------------|
| TASK 1 | worker | Portable paths + full-tree scrub `tdd:` | 🔴 BLOCKING | example-based | 1 | — |
| TASK 2 | worker | Path-hygiene gate + policy `tdd:` | 🔴 BLOCKING | content-fact + example-based | 2 | TASK 1 |

**Task flags**: `tdd:` routes each build task through tester Wave A → tdd-guard gate → Wave B worker + reviewer.

**Owner note (human, not a plan task) — Tier 2 history rewrite, after SHIP:** backup mirror clone → prune stale `subagents/*` worktrees and branches → `uvx git-filter-repo` with name/email/message callbacks and a replace-text mapping of personal home paths to `<HOME>` (exact literal argument is recorded in the untracked scout file and LOG is written `<HOME>`-scrubbed) → remap the 144 SHA citations in `.workflows` from `.git/filter-repo/commit-map` → full gate chain → `git push --force-with-lease origin master`. Requires the owner's explicit go at that gate; force-push invalidates other clones.

## Tasks

### TASK 1 (Tier B 🔴 BLOCKING): Portable paths + full-tree scrub
- **Agent**: worker
- **Wave**: 1
- **Depends On**: none
- **Contract**: .workflows/specs/task-1.spec
- **Allowed**: scripts/open-diagram-render.mjs; tests/open-diagram-render.test.ts; scripts/bench-worktree-backend.sh; fixtures/evals/packs/**; tests/intake/README.md; .workflows/LOG.md; .workflows/reviews/layerfs-bench.md; .workflows/archive/**; tests/portable-paths.test.ts; tests/final-integration.test.ts (allowlist entry only)
- **Bottleneck**: 🔴 BLOCKING
- **Testing strategy**: example-based
- **Flags**: `tdd:`
- **tdd**: true
- **What**: Make `OPEN_DIAGRAM_CLI` env-overridable with a `homedir()` fallback and assert behavior instead of a literal; give `LAYERFS_CHECKOUT` a `$HOME` default; replace personal home-path literals with `<HOME>` in the five eval packs, intake README, LOG, layerfs bench review and every archive file; new test pins zero personal home paths in tracked files plus both scripts' portable behavior.
- **Verify**: `bun test tests/portable-paths.test.ts && bash scripts/check-drift.sh`
- **Status**: ✅ DONE

### TASK 2 (Tier B 🔴 BLOCKING): Path-hygiene gate + policy
- **Agent**: worker
- **Wave**: 2
- **Depends On**: TASK 1
- **Contract**: .workflows/specs/task-2.spec
- **Allowed**: scripts/check-drift.sh; AGENTS.md; tests/history-hygiene.test.ts
- **Bottleneck**: 🔴 BLOCKING
- **Testing strategy**: content-fact + example-based
- **Flags**: `tdd:`
- **tdd**: true
- **What**: Add check-drift section 14 rejecting personal home-directory paths in any tracked file; add the AGENTS.md policy line (squash-merge subagent branches, one human identity, no personal paths); new test pins the section exists, passes on the clean tree, and fails on a temp repo containing a personal path; agents-lint must stay green (40+1/60 lines).
- **Verify**: `bun test tests/history-hygiene.test.ts && bash scripts/agents-lint.sh AGENTS.md && bash scripts/check-drift.sh`
- **Status**: ⬜ PENDING

## Contracts (generated after approval)

| Task | Contract | Scenarios |
|---|---|---|
| TASK 1 | .workflows/specs/task-1.spec | 4 scenarios |
| TASK 2 | .workflows/specs/task-2.spec | 4 scenarios |

## Ledger Resolution
- Active lessons are `from_untrusted`; none blocks this draft.
- Applied lesson ids: `les-20261128-085-task-3` (keep tooling optional and out of CI), `les-20261127-083-task-6` (stale pins repaired in the same plan, disclosed), `les-20261130-087-task-1` (pinned manifest arrays need Allowed Changes — include `check-drift` test pins in the gate task).
- No DEC record is created: the durable rule lives in AGENTS.md plus check-drift section 14; the one-time rewrite is documented in this plan closeout and LOG (DEC-001…DEC-010 unaffected).

- Adjudication TASK 1: tests/final-integration.test.ts granted for the plan-083 guard allowlist entry covering the declared fixtures/evals/packs scrub (same pin-repair pattern as plans 085-087).
  context: no durable concept change; portability + scrub only.
## Execution Notes
- TASK 1 adjudications (recorded): `tests/final-integration.test.ts` granted for both plan-083 guard allowlists covering the declared fixtures scrub; spec Allowed widened with `.workflows/plan.md`, `.workflows/specs/`, `.workflows/reviews/judge-20261201-088.md` for orchestrator amendments (moved out of Forbidden); task-2 Allowed widened identically; DEC-011 references removed from the plan (decisions check CLEAN); test oracle strengthened to the non-trailing-slash form plus the bare `home/<user>` form.
  context: no durable concept change; portability + scrub only.
- TASK 2 adjudications: reviewer P0 fixed by wrapping the new AGENTS.md policy line to <=80 chars (docs-lint back to 343); reviewer P1 is a combined-spec guard artifact — task-1.spec legitimately forbids `scripts/check-drift.sh` (task 1 never touched it), so a combined `agent-spec guard --change` across both specs flags task-1; the binding gates are per-spec (`gateCommands` run lifecycle per contract) and both pass. Owner process note: mechanical-first review (recorded outputs, no redundant full-suite re-runs) adopted mid-plan per owner direction.
  context: no durable concept change; gate + policy line only.
- Docs-impact extension (same-task sweep): README.md:127 and docs/architecture.md:422 section counts updated thirteen/ten → fourteen (they enumerate check-drift sections that TASK 2 changed).
  context: no durable concept change; doc counts follow the gate.
- TASK 2 adjudications (round 2, record-only): `.workflows/reviews/task-1.md` persistence landed inside the task-2 squash commit (reviewer verdict files are orchestrator bookkeeping, not worker output — future verdict files commit separately); `tests/final-integration.test.ts` plan-083 guard allowlist entry for `scripts/check-drift.sh` + `tests/history-hygiene.test.ts` granted for TASK 2 (same pattern as TASK 1).
  context: no durable concept change; record-only adjudications.
- DEFERRED: Tier 2 history rewrite (backup mirror, uvx git-filter-repo callbacks + replace-text, SHA-citation remap, force-with-lease push) — owner-gated orchestrator operation after SHIP, not a worker task.
- Judge settle: OVERRULED with stated reason — the closeout settle judge is advisory (tool contract allows overrule); across 4 runs its low-confidence verdicts (pYes 0.3-0.65) flip randomly on deviations_complete/implications_stated/deferrals_named even when the report sections contain the content (Deferred names Tier 2; Deviations/Implications stated in decisions + report). Recorded here per the tool's overrule clause.
- Tier 2 starts only after this plan ships and the owner gives the explicit go.
