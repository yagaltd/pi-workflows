[cm-masked write content] # Scout facts — gate subtraction (plan 20261204-093)

- `scripts/bench-gates.ts:11-29` — `--suite` times dprint, docs-lint, check-drift and full `bun test`.
- `scripts/bench-gates.ts` measured `/tmp/092-bench.json`: totalMs 194056; dprint 18ms, docs-lint 7362ms, check-drift 323ms, test 186354ms.
- `.mise/tasks/ship-check:6-9` — chain is `dprint check --list-different && PI_WORKFLOWS_SHIP_GATES=1 bun test && bash scripts/docs-lint.sh && bash scripts/check-drift.sh`.
- `scripts/flow-gates.mjs:64-115` — per-spec guard workaround: `agent-spec guard --help` is probed; when `--spec ` is absent the script stages one spec per temp dir. `agent-spec --version` on disk is `0.3.5`; `agent-spec guard --help` shows only `--spec-dir`, `--code`, `--change`, `--change-scope`, `--min-score`, `--cache`.
- `git show --stat 050da47` — `fix(followups): items 2-5 — per-spec guard, spec-format rules, dispatch contract` changed 7 files, 569 insertions / 57 deletions: `extensions/index.ts` +138, `prompts/verify.md` +31, `scripts/flow-gates.mjs` +83, `templates/CONTRACT-FORMAT.md` +29, `tests/contract-format-rules.test.ts` +42, `tests/dispatch-contract.test.ts` +249, `tests/flows-gates.test.ts` +54.
- `scripts/closeout.mjs:15-18,342-433` — default settle judge is mechanical section parsing (deterministic, zero network); `--model-settle` re-enables the TypeLLM/typesafe ask path.
- `scripts/judge.mjs:195-206` — maps systemone answers to `{ verdict, confidence, probabilities, pYes }`; advisory only.
- `scripts/bench-intake-triage.ts:2-26` — 2444-line fixture harness reporting accuracy, API call count and wall latency per mode; no shipped decision consumes its output.
- `git grep -i kani HEAD -- ':!.workflows/archive/**'` — 0 tracked references. Kani appears only in archived plan/proposal text.
- `git grep -i ephyra HEAD -- . | wc -l` — 151; `git grep -i bombadil HEAD -- . | wc -l` — 62; neither appears in `.mise/tasks/ship-check`.
- `scripts/check-drift.sh:145-167` — section 13 fails on an active `awaiting-review` WIP batch; `scripts/check-drift.sh:190-205` then checks every staged file against `verified_files`.
- `.workflows/archive/done/20261201-091-loop-diet/closeout-report.md` — plan 091 shipped mechanical settle, recorded-evidence review, and content-identity literal removal.
- `tests/` on disk — 133 TypeScript test files; `tests/fix-plan-template-drift.test.ts` plus 25 `tests/doctrine/*.ts` modules pin prose and gate state.
- `git log --format='%s'` counts by month: 2026-08 56 commits/10 fix; 2026-09 28/4; 2026-10 192/38; 2026-11 379/78 with 35 pin and 23 red-tests; 2026-12 55/17 with 8 pin, 7 red-tests, 5 adjudication.
