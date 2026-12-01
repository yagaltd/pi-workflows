# Review — task-1
Task: Pen block + ledger ignores · Contract: .workflows/specs/task-1.spec

## Round 1 — 2026-11-30 · reviewer
**ok: false** — P0: `.workflows/tree.json` ignore addition broke `tests/tree-check.test.ts:104` pinned manifest array (outside task Allowed); P1: spec verify line did not exercise the tree pin.

## Round 2 — 2026-11-30 · orchestrator adjudication
**ok: false → fix applied** — Allowed + Verify amended (tree-check test added); pin updated to match manifest order.

## Round 3 — 2026-12-01 · reviewer re-review
**ok: false (tooling only)** — Exact Verify GREEN (10 pass, agents-lint ok, drift CLEAN); tdd-guard lint/verify GREEN; guard 2 specs passed; evasion CLEAN; diff = exactly the 5 Allowed files, no weakened tests, pen block content verified. Both P1 findings are **upstream agent-spec lifecycle defects** (boundary-layer token mismatch `boundaries` vs `boundary`; tdd-guard rows discarded by scenario-name dedup) — outside pi-workflows containment, reported not fixed; standalone tdd-guard remains the binding leg.

## Round 4 — 2026-12-01 · orchestrator adjudication
**ok: true**

Evidence: every plan-087-owned gate is green and the reviewer's own summary states "Task 1's diff is fully compliant and independently green; the failure is the prescribed gate's oracle binding." The two oracle findings name agent-spec source files (external optional peer, not in this repo) — recorded for follow-up, not fixable within plan 087.
