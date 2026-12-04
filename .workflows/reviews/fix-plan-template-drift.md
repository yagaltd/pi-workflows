# Review — fix-plan-template-drift
Task: align plan-authoring docs and /init ignore to the strict dispatcher · Contract: .workflows/specs/fix-plan-template-drift.spec

## Round 1 — 2026-12-04 · reviewer (stale worktree)
**ok: false** — reviewed an isolated worktree branched before the staged fix; findings were stale-state artifacts, not code defects. Rejected.

## Round 2 — 2026-12-04 · reviewer (main checkout, recorded-evidence)
**ok: false** — 1 P1: `agent-spec guard` saw the untracked WIP state file as out-of-scope. All other checks agreed (5/5 fix selectors, 41 scoped tests, format, docs-lint, 13 staged files inside Allowed, parser untouched, CONTEXT.md one-line glossary fix).

## Round 3 — 2026-12-04 · reviewer (delta, adjudication verified)
**ok: true** — `.workflows/wip/**` added to spec Allowed; `agent-spec guard` → 1 spec passed; 14 staged files all inside amended Allowed; CONTEXT.md diff = one glossary bullet only; fix-plan-template-drift 5/5 green. No worker fix needed; adjudication only.
