# Gate-subtraction replay

- Plan: 20261204-093 (gate subtraction), TASK 1
- Inputs: archived plan bundles, `.workflows/reviews/*.md`, `.workflows/LOG.md`, commit subjects, `/tmp/092-bench.json`, `scripts/bench-gates.ts`
- Selection rule: the five most recent **completed** plan bundles under `.workflows/archive/done/` (091, 089, 088, 087, 086). The superseded bundle `20261201-090-content-identity` sits between 091 and 089 by date; it was owner-aborted (`20261201 ABORT ... owner: mechanical checks become per-task .spec tests` in `.workflows/LOG.md`), produced no gate failures, and therefore contributes no replay rows.

## Classification rules

| Label | Meaning in this replay |
|---|---|
| `worker-defect` | A real defect in produced work: broken code/pin/doc, out-of-Allowed landing, weakened or deleted assertion, or a process step the worker skipped. The gate's failure was **true** and must remain caught. |
| `gate-false-positive` | The gate failed on state that was not the work's defect: stale worktree, foreign checkout changes, tooling/oracle defects, or a record that misdescribed a correct diff. |
| `bookkeeping` | Gate-state or record artifacts: missing adjudication record, stale baseline, WIP state, pin repair, absent judge table. |

A failure may carry a primary label plus a secondary note; every row carries at least one label.

## Replay table

Paths below are relative to `.workflows/archive/done/<bundle>/`.

| Row | Plan | Task / round | Observed failure | Classification | Evidence |
|---|---|---|---|---|---|
| R091-1 | 091 loop-diet | task-1 R1 | 2 P1: dispatch-shapes still called the batched worker→reviewer the "default dispatch"; add-feature quoted a removed heading | `worker-defect` | `20261201-091-loop-diet/reviews/task-1.md:5` |
| R091-2 | 091 loop-diet | task-4 R3 | Reviewer's pack said the commit was 4 files; it was 3. Diff was within Allowed, gates green; only the evidence record was wrong | `gate-false-positive` | `20261201-091-loop-diet/reviews/task-4.md:11` |
| R091-3 | 091 loop-diet | task-5 R2 | Worker stopped on the move-only law at the T14 `import.meta.dir` conflict and timed out twice; adjudications granted | `worker-defect` | `20261201-091-loop-diet/reviews/task-5.md:8` |
| R091-4 | 091 loop-diet | integration R1 | 2 P1: retroactive add-feature adjudication was not recorded; registry layering not documented | `bookkeeping` (adjudication record) + `worker-defect` (layering doc) | `20261201-091-loop-diet/reviews/plan-final-20261201-091.md:25` |
| R089-1 | 089 mechanical-first loop | task-3 R1 | Task-2 landed harper counts +4 while its Verify omitted docs-lint (dispatch error); prose-only fix granted | `worker-defect` (harper debt) + `bookkeeping` (Verify omission) | `20261201-089-mechanical-first-loop/reviews/task-3.md:5` |
| R088-1 | 088 repo-hygiene | task-1 R1 | P0: task-2.spec carried a seeded personal-path literal; oracle required a trailing slash so bare tokens evaded it | `worker-defect` | `20261201-088-repo-hygiene/reviews/task-1.md:5` |
| R088-2 | 088 repo-hygiene | task-1 R1 | P1: boundary violations reported for orchestrator bookkeeping files | `bookkeeping` | `20261201-088-repo-hygiene/reviews/task-1.md:5` |
| R088-3 | 088 repo-hygiene | task-1 R2 | Slashless `home/<user>` mentions in LOG + one archive spec; adjudication claim absent from plan Execution Notes | `bookkeeping` | `20261201-088-repo-hygiene/reviews/task-1.md:8` |
| R088-4 | 088 repo-hygiene | task-2 R1 | P0: new AGENTS.md line breached MD013 (344 > 343); P1: combined two-spec guard flagged task-1.spec's Forbidden for a file only task-2 touches | `worker-defect` (P0) + `gate-false-positive` (cross-spec guard) | `20261201-088-repo-hygiene/reviews/task-2.md:5` |
| R088-5 | 088 repo-hygiene | task-2 R2 | Two record-only adjudications: `task-1.md` persistence and the plan-083 guard allowlist entry | `bookkeeping` | `20261201-088-repo-hygiene/reviews/task-2.md:8` |
| R087-1 | 087 blotter | task-1 R1 | P0: `.workflows/tree.json` ignore addition broke the `tests/tree-check.test.ts:104` pinned manifest (outside Allowed); P1: spec Verify did not exercise the tree pin | `worker-defect` (P0) + `bookkeeping` (contract gap) | `20261130-087-blotter-friction-ledger/reviews/task-1.md:5` |
| R087-2 | 087 blotter | task-1 R3 | `ok: false (tooling only)` — upstream agent-spec lifecycle defects (boundary token mismatch; tdd-guard rows dropped by scenario-name dedup); every plan-owned gate green | `gate-false-positive` | `20261130-087-blotter-friction-ledger/reviews/task-1.md:11` |
| R087-3 | 087 blotter | task-2 R1 | P1 guard red on a worktree predating the committed fix-round; P1 judge Tier-1 table absent; P2 full-suite red on foreign `extensions/index.ts` | `gate-false-positive` (stale worktree, foreign change) + `bookkeeping` (judge table) | `20261130-087-blotter-friction-ledger/reviews/task-2.md:5` |
| R086-1 | 086 ephyra | task-2 R1 | Merged suite red because task-1's hermetic test rejected the task-2 docs acceptance file for containing the tool name; task-2 diff itself green | `gate-false-positive` | `20261130-086-ephyra-optional-checker/reviews/task-2.md:5` |

Observed failures per plan: 091 = 4 rows, 089 = 1 row, 088 = 5 rows, 087 = 3 rows, 086 = 1 row. Every row above carries a label.

## Known true positives the thin spine must still catch

These are real catches, not noise. Each is classified as a real defect class; none may be subtracted.

| Item | What the gate caught | Classification | Evidence |
|---|---|---|---|
| pre-commit TMPDIR bug | `TMPDIR` outside the repo put the index-byte scratch where dprint's config walk-up found nothing, so every staged commit failed unless run with `TMPDIR=$PWD`. Fixed in `6563c57` (hook seeds the scratch with the repo dprint config; config-walk stub red test first). | `worker-defect` | `git show 6563c57` (`.githooks/pre-commit` +11, `tests/init-extract.test.ts` +78); ledger row `.workflows/plan.md:150` |
| T3 deleted raise | Task-3's bare-constant rule deleted plan-084's justified raise record (`DM084_BASELINE_OVERRIDES`); the monotone budget silently lost a legitimate exception. Restored as a content ledger (`scripts/docs-lint-raises.json`) read by `readBaseline`. | `worker-defect` | `20261201-091-loop-diet/reviews/plan-final-20261201-091.md:14`; adjudication `20261201-091-loop-diet/plan.md:182` |
| Unrecorded grant | `skills/add-feature/SKILL.md` was changed outside Allowed and the grant was only adjudicated retroactively; the reviewer correctly flagged the missing record. Recorded at integration round 1. | `worker-defect` (out-of-Allowed landing without a recorded grant; the symptom is bookkeeping) | `20261201-091-loop-diet/plan.md:184`; reviewer note `20261201-091-loop-diet/reviews/plan-final-20261201-091.md:6` |
| Plan-lint drift | `050da47` tightened `dispatch_next` (`lintPlan`, `contract-not-at-head`) without reconciling the plan template, tag vocabulary, prompts or `/init` guidance; there was no conformance test feeding the documented template through `parsePlan`/`lintPlan`. Fixed in `d9df68f` with `tests/fix-plan-template-drift.test.ts` (5/5). | `worker-defect` | `git show --stat d9df68f`; `.workflows/plan.md:50`; `.workflows/reviews/fix-plan-template-drift.md` |

Related bookkeeping defect found while replaying: the plan-093 ledger credits the TMPDIR fix to `d9df68f` (`.workflows/plan.md:150`) but the fix commit is `6563c57`. The ledger pointer is wrong; the catch class is still real.

## Timings

### Current chain (measured)

Source: `/tmp/092-bench.json`, `runAt: 2026-12-04T08:51:32.366Z`, produced by `mise run bench-gates -- --suite` (`scripts/bench-gates.ts`). All four gates exited 0.

| Gate | ms | Share of total |
|---|---:|---:|
| dprint | 17.621 | 0.009% |
| docs-lint | 7362.095 | 3.794% |
| check-drift | 322.504 | 0.166% |
| full suite (`bun test`) | 186354.004 | 96.031% |
| **total** | **194056.300** | 100% |

The full suite dominates: 186.35 s of 194.06 s. The mechanical gates together are 7.70 s.

### Reduced-chain projection (not a measurement)

Reduced chain per the plan decisions: `agent-spec lifecycle` + `guard`, `bun test`, `dprint`, minimal docs/drift, WIP proof, mechanical settle, post-merge reviewer.

- Every gate timed in `/tmp/092-bench.json` is **retained** in the reduced chain: dprint (`scripts/bench-gates.ts:44`), docs-lint (`:45`), check-drift (`:46`), full suite (`:48` with `--suite`).
- The subtracted per-spec guard shim (`scripts/flow-gates.mjs:64-115`, `.workflows/scout/20261204-093-gate-subtraction.md:6`) has **no timed line item** in `bench-gates.ts`; its cost cannot be derived from the recorded bench.
- WIP proof, mechanical settle, post-merge reviewer, and `agent-spec lifecycle`/`guard` are **not timed** by `bench-gates.ts` at all.

Projected floor: **≈194.06 s**, i.e. the same as the current chain, because the only timed components are all retained and the subtracted shim is untimed. No measured runtime is claimed for the reduced chain, and no millisecond saving is asserted. Any real saving from subtraction is unmeasured by this bench; it would need a new bench line item for the shim before and after.

## Validation rule

A replay row is valid only when its classification cell starts with exactly one of `worker-defect`, `gate-false-positive`, or `bookkeeping` (a primary label, optionally followed by a parenthesized reason or a `+` secondary label). A row with an empty, `pending`, or unknown classification **fails** the check.

Mechanical form: every row between the Replay table header and the next `##` heading must match (labels may be backticked; fenced examples below are not replay rows and are excluded):

```
^\| R[0-9]{3}-[0-9]+ \|.*\| `?(worker-defect|gate-false-positive|bookkeeping)`?([^|]*) \|.*\|$
```

Worked negative example (must fail):

```text
| R093-1 | 093 | task-1 | reviewer timed out | | no evidence |
```

Reason: the classification cell is empty.

## Limits

- Failure rows are reconstructed from verdict records (`ok: false` rounds, adjudications) plus commit subjects; they are not re-executed. Re-running every historical gate is out of scope for this artifact.
- Judge closeout JSONs are advisory artifact-form asks and are not failure rows.
- The 090 superseded bundle is excluded by the completed-bundle selection rule stated at the top.
