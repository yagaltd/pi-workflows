## 2026-12-02 — v0.15.32: Loop diet + content-identity — plan 20261201-091 complete (five tasks)

- plan 20261201-091: lean dispatch doctrine — tester wave only for RED/RISKY tiers (workers write spec-named selectors red-first on ⚪ tasks), reviewers dispatched post-merge in separate calls and never re-running recorded outputs, `/review` scoped to integration-level, three-rule check law (decision-traced, no repo-gate duplication, reviewer necessity read).
- content-identity batch: 149 hardcoded budget/line/ceiling literals replaced by runtime reads from the committed baseline + file contents (byte-identity + seeded-rise guards keep detection); the per-plan allowlist blocks retired for a derived declaration registry (cold parse ~18ms); justified raises live in `scripts/docs-lint-raises.json` (budget + plan + justification); `tests/prompt-doctrine.test.ts` split move-only into 25 era modules (657 assertions byte-identical); `mise run bench-gates` timings + README/architecture docs land.

## 2026-12-01 — v0.15.31: Mechanical-first review loop — plan 20261201-089 complete (three tasks)

- plan 20261201-089: ship-only gates skip loudly in the default suite (473s → ~102s measured) and run once via `mise run ship-check`; reviewer dispatches carry recorded gate outputs and rerun only fast checks; `/review` Stage 1 invokes the judge content-fact pass with a loud mechanical-only fallback when the tool fails.
- Auto-gate spec-authoring exemption (batched, foreign session): `.workflows/specs/*.spec` writes are inert like `plan.md` — Phase 5 adjudicates them via `agent-spec lifecycle` + `spec-selectors`, and the unmatched-file probe previously deadlocked the spec fan-out (no task claims spec paths, so every probe rejected once any spec existed).
- `wip start` rejects unexpected positionals (`repeat --scope once per path`): a bare path after `--scope` used to be silently dropped, shipping a near-empty WIP-Scope (batched, foreign session; regression test in wip.test.ts).

## 2026-12-01 — v0.15.30: Path-hygiene gate + portable paths — plan 20261201-088 complete (two tasks)

- plan 20261201-088: scripts resolve personal paths via `$HOME`/env (`OPEN_DIAGRAM_CLI` override, `LAYERFS_CHECKOUT` default) and every tracked file is scrubbed of absolute and slashless home-path literals.
- `check-drift` section 14 rejects personal home paths (both forms) with file:line evidence; `AGENTS.md` pins the squash-merge, single-identity, no-personal-path rules.

## 2026-12-01 — v0.15.29: Blotter friction ledger — plan 20261130-087 complete (two tasks)

- plan 20261130-087: a `## Blotter` pen block in `AGENTS.md` lets agents record friction (`blotter add`), findings (`blotter dogear`) and consult `blotter schema` during work.
- The ledger `.blotter.jsonl` stays private (gitignored + tree-ignored) and advisory: README/architecture/canon and DEC-010 pin read-only review, no CI/SHIP/verdict gate, and `promote` only with explicit approval.

## 2026-11-30 — v0.15.28: Auto-gate timeout honesty — ETIMEDOUT no longer misreported as "not found on PATH"

- `runGate` default budget 10s → 60s (`GATE_TIMEOUT_MS`): measured `agent-spec guard` at 7–11s and `lifecycle` ≈10s per staged spec on a loaded box, so the old budget timed out real runs and every gated write fell through to a false PATH advisory.
- The toolchain advisory now names all three null causes (not on PATH / exceeded budget / unreadable output) instead of only PATH.
- Regression tests pin timeout → null behavior and the ≥60s budget.

## 2026-11-30 — v0.15.27: Ephyra optional external checker — plan 20261130-086 complete (two tasks)

- plan 20261130-086: Ephyra is declared as an optional external property checker using the bombadil pattern, with loud SKIP when absent and no install step.
- `/plan` and `/add-feature` scope Ephyra to Rust/domain logic and stateful property tests; web UI remains bombadil.
- README, architecture, canon, and DEC-009 record the no-dependency/no-CI/no-gate boundary.

## 2026-11-29 — v0.15.26: Workflow loop benchmark — plan 20261128-085 complete (four tasks)

- plan 20261128-085: `mise run bench-workflow-loop` adds an opt-in benchmark with hermetic replay, recorded Pi-session parsing, and before/after median/spread reporting.
- A hidden-checker fixture scores seeded defects and gate outcome; record mode stages an isolated workspace and pins model/thinking without becoming a CI gate.
- Documentation and generated wiring tests pin replay vs owner-run record usage; no model call or network is required in the test suite.

## 2026-11-28 — v0.15.25: Advisory design matrix — plan 20261128-084 complete (three tasks)

- plan 20261128-084: `/design-matrix` produces an advisory FR × DP coupling map at `.workflows/docs/design-matrix/<slug>.md`.
- Deterministic `design-matrix check` classifies diagonal / lower-triangular / upper-triangular / coupled without reordering rows or columns.
- `/init`-style command integration stays optional in idea/plan/refactor/challenge; no status, verdict, gate, or plan mutation.

## 2026-11-27 — v0.15.24: Deterministic format checking — plan 20261127-083 complete (five tasks)

- plan 20261127-083: `mise run format-check` adds a read-only dprint gate for TS/JS/MJS/JSON; Markdown stays under docs-lint.
- `/init` detects formatter profiles from on-disk markers and config, offers them only at the owner gate, and skips loudly when a tool is absent.
- Pre-commit checks staged source bytes, honors dprint excludes, and never rewrites files; profile lint rejects write-style formatter commands.

## 2026-11-26 — v0.15.23: /init CI coordination — mise `ci` task + CI wiring

- `/init` step 7 now generates a flat `ci = "mise run check && mise run verify"` task alongside `check`/`verify`, with the flat-inline contract pinned: flow-gates and `/review` Layer 0 parse only root `mise.toml` `[tasks]` — `.mise/tasks/` file tasks are invisible to the gates.
- New gated CI wiring: greenfield offers a minimal `mise install && mise run ci` job; brownfield `--adopt` offers consolidation onto `mise run ci` under the version-file boundaries (never delete, never unilateral, never forced); the handoff reports the CI outcome.
- Citation repair after step 7: charter and `profile.json` commands are confirmed against the generated tasks or stripped back to Phase-1 raw commands when the step degrades; the optional `docs-if-touched` conditional docs-gate pattern is documented.

## 2026-11-25 — v0.15.22: Judge pre-flight content binding — plan 20261125-082 complete (four tasks)

- plan 20261125-082: judge pre-flight questions bind contract text through `--context`; path-only questions fail the new `judge-context` lint.
- Oversized or unsafe context fails closed before the network with an audit marker; yes/no finding questions keep numeric confidence and the 0.6 floor.
- `/init` generates a `wf:judge-context` wrapper; package scripts remain package-owned and resolve context from the consumer repository.

## 2026-11-24 — v0.15.21: Rust structural gate wiring — plan 20261124-081 complete (four tasks)

- plan 20261124-081: Rust projects now wire deslop-please as a structural gate and rust-crate-architecture as the crate-boundary/layer skill in greenfield and brownfield init.
- Generated Rust checks bootstrap Cargo.lock, run cargo metadata/tree/clippy, add optional cargo-deny, then deslop-please with loud SKIP and install hints when optional tools are absent.
- Brownfield adopt drafts carry a draft-only architectureGate marker and the four-skill Rust family; non-Rust projects stay byte-identical.

## 2026-11-23 — v0.15.20: adaptive output format — plan 20261123-075 complete (seven tasks)

- plan 20261123-075: adaptive output format — deterministic text-first policy with earned diagrams
- Canonical prose and display-only status tokens always stand; tables and open-diagram views are earned by the policy thresholds, never image-only.
- Launcher + mise entrypoints for `output-policy` and `open-diagram-render`; README, architecture, docs-lint budget, golden replay, and archive-gate entry updated.

## 2026-11-23 — v0.15.19: persona wiring + WIP freshness fix

- **`/init --adopt` persona bridge**: generated `.pi/APPEND_SYSTEM.md` now embeds
  the canonical main-agent persona with idempotent markers; unrelated existing
  content is preserved.
- **Consumer upgrade wiring**: `/init` merges `.gitignore` so
  `.pi/APPEND_SYSTEM.md` and `.workflows/wip/` survive broad ignore rules.
  Root `mise.toml`, repo `check`/`verify`, and the persona source stay untouched.
- **WIP freshness**: verdict validation tolerates coarse filesystem mtime
  within one second while continuing to reject genuinely stale verdicts;
  the intermittent ready-verdict test is fixed deterministically.

## 2026-11-23 — v0.15.18: WIP batch gate — plan 20261122-080 complete (seven tasks)

- **WIP state**: `.workflows/wip/<batch>.json` is the source of truth for an
  active unshipped batch; commit trailers are linkage only.
- **Emit and consume**: `/fix` and `/refactor` emit WIP state at STOP;
  `/review` requires a fresh, task-bound `ok:true` verdict and scope proof
  before SHIP, stages only verified files, then ships after commit.
- **Gates**: check-drift §13 and pre-commit block unreviewed WIP,
  stale verdicts, and out-of-scope staged files; `mise run ci` inherits it.
- **Dispatcher**: `dispatchNext` returns `wip-active` before selecting a new
  task and stays read-only.
- **Command surface**: `mise run wip` wraps `scripts/wf.sh`; `/init`
  generates namespaced `wf:wip` tasks without editing repo root config.

## 2026-11-19 — v0.15.17: the evasion-resistant oracle — plan 079 complete (four tasks)

- **Tier-0 evasion scanner** (`scripts/evasion-scan.ts`): invisible-character
  byte scan (U+200B–200D, FEFF, 2060, 2061–2064, variation selectors, tag/plane-14+),
  confusable homoglyph detection (curated cyrillic map + NFKC-fold rule for
  fullwidth/math), env-bypass scan (pin→read-site pairs, case-variant reads
  caught), case-normalization diff (exact vs NFKC+casefold). CLI: JSON findings
  + human lines, exit 1 on any finding / 0 clean. Deterministic, no key — a
  zero-width separator is a byte fact, and scripts close byte facts.
- **Judge evasion-detection pack** (§9d): every review batch gains
  {invisible_chars, env_bypass, normalization_equivalent, oracle_binding_stated};
  scanner evidence rides the batch input; absent scanner → the judge ABSTAINS
  (loud); partial/invalid assessments surface with reasons.
- **Oracle-binding disclosure** (reviewer Tier 2, folded within the ≤170 pin):
  every agreement states what the oracle bound to; the standing audit question —
  "would this oracle catch a zero-width separator / env bypass / case swap?";
  an unaudited agreement is a finding. Doctrine line pinned verbatim:
  **"An oracle is only worth what its binding."**
- **Oracle variation modes** (harness): exact / normalized / semantic — the
  correlation trap demonstrated: the zero-width fixture is exact-ACCEPT /
  normalized-REJECT / semantic-REJECT → UNEARNED (exact-only acceptance).
  Converging agreement across varied oracles is earned; across identical
  oracles it is not.
- Evasion fixtures: all four classes detected, clean inputs silent.
- 721 tests — 721 pass / 0 fail on the merged tree; drift + docs-lint CLEAN.

## 2026-11-19 — v0.15.16: the judge seam everywhere — plan 078 complete (four tasks)

- **Sieve on the seam (T1)**: the 073 proposal-entry sieve gains its code surface
  ON the JudgeBackend seam — `SIEVE_SCHEMA` (four forced cells + standalone),
  `sieveOutcome` (byte-identical doctrine outcome rules incl. severe-precedence),
  `sieveProposal` (same key chain, floor 0.6, loud below-floor routing),
  `renderSieveVerdict` (doctrine table grammar). Finding of record: 073 was
  doctrine-only — the orchestrator answered by hand; nothing was deleted.
- **/init --adopt brownfield extractor (T2)**: `scripts/init-extract.ts` — one
  batched classify call drafts {profileCommands (nullable — null = not detectable,
  never invented), treeDomains, stackDetection+reviewSkills, charterPointers} +
  boolean gate-questions (testCommandPresent, noKeyMaterialInCharter +
  deterministic KEY_SHAPE backstop) → writes DRAFT files only → runs
  profile-lint + agents-lint + check-tree per path, lint failure exit 1 (blocks
  loudly); judge-skip exit 1 with reason → hand-derivation path. Draft-by-judge,
  verify-by-gate. Fixture repos: clean-ts + messy-ts, 2/2 accuracy.
- **/plan-time DAG extraction (T3)**: `extractPlanDag` (native position-bias:
  probabilities.permutations=4) — unknown-task/duplicate/cycle/schema-invalid =
  FINDINGS, edges stay visible; owner CONFIRM framing; `validatePlanDag`/
  `parsePlanDeps` (TASK 1≡TASK_1 normalization, N-M ranges) validate confirmed
  edges AFTER against the written plan.
- **/audit batch verdicts (T4)**: `auditBatchVerdicts` + `renderAuditDigest` —
  boolean confirmed + enum P0-P3 + integer evidenceCount ≥1 + fileRefs, one batch
  per 128K window; pre-verified rows digest to the owner; uncertain rows route to
  the agent; prompts/audit.md Phase 3 wires the advisory pre-distill verification.
- **Harness**: +4 modes (sieve 6/6, initextract 2/2, plandag 2/2, auditbatch 5/5);
  076/077 regression modes 100%.
- 671 tests — 662 pass / 9 skip / 0 fail; drift + docs-lint CLEAN, budgets NOT
  raised; all doctrine pins (T9-T14, sieve-gate) green verbatim.

## 2026-11-18 — v0.15.15: the judge-extraction suite — plan 077 complete (six tasks)

- **T1 native-surface transport**: nullable output types (architectural abstention
  → uncertain + Tier 2 — the confident-wrong class fixed at the API level), ONE
  array-of-objects verdict question per batch (minItems 1 / maxItems 200, per-id
  coverage check), native `return_probabilities` + `permutations` (the hand-rolled
  2-call permutation runs DELETED — decompose runs exactly once, pinned), 128K
  context (chunking only beyond), images pass-through (≤8 data URIs ×10MB, loud
  skip before any network call), per-question `thinking`+`thinking_budget`,
  `usage` token accounting surfaced.
- **T2 claim-verified reporting**: `verifyClaims` — TRUE/FALSE/UNVERIFIABLE per
  claim; wrong or missing session-turn pointer = FALSE by deterministic
  pre-check (no judge call burned); FALSE → worker, UNVERIFIABLE → reviewer;
  `renderClaimDigest` = the compact verified digest the orchestrator receives.
- **T3/T4 mining**: `mineLog` (LOG → promotion candidates with mandatory
  line-addressed provenance; below-floor and provenance-less rows DEFERRED — the
  sieve never sees them) + `doctrineCandidate` (incident → structured
  rule/trigger/gateBinding candidate; no-rule incident = native abstention).
  Candidates feed the sieve — never auto-promoted.
- **T5/T6 extraction**: `extractTaskBrief` (augment-only; harness proves
  contract-marker parity brief-vs-full-doc 100%) + `draftSpecScenarios`
  (status "draft" always, nothing ever written to specs/ automatically).
- **Harness**: 8 modes, all fixture-scored, skips counted never scored.
- 592 pass / 9 skip / 0 fail (+58 tests); drift + docs-lint CLEAN, lint budgets
  not raised.

## 2026-11-18 — v0.15.14: batched-DAG review judging — the default mode (plan 20261117-076 Phase 3)

- **Batch**: one call carries ALL scenarios + real file contents within the
  context window; deterministic whole-scenario chunking (a failed chunk marks ITS
  scenarios uncertain-loud, others proceed; a skip is never a pass).
- **DAG decompose**: the review decomposes into dependency-ordered sub-judgments,
  position-bias controlled (reversed + rotate-1, never the input order), executed
  in the DAG's own topological order — later verdicts receive earlier ones as
  context. Unusable decomposition → LOUD deterministic fallback (independent
  sub-judgments, `degraded` named).
- **Calibration**: "penalize confident guesses — ambiguous or partial evidence is
  uncertain" rides the verdict schema; the Phase-2 ambiguous fixture now returns
  uncertain (1/1, was confident-wrong).
- **TypeLLM-only; Jev dropped** (owner decision: one backend, precision-chosen) —
  the JudgeBackend seam stays pluggable.
- **Harness modes** (`--mode per-scenario|batched|batched-dag|all`): precision tie
  (7/8 live both), batched wins cost — **~1/8 the calls**; default = batched
  (precision-then-cost rule). Known residual: one ambiguous fixture still
  confident-wrong live in all modes — routes safely to Tier 2; the native-surface
  upgrade (plan 077 Row 0: nullable abstention + return_probabilities) is the
  designed next lever.
- 26 new tests (batch 13, DAG 7, calibration 3, harness 4); contract schemas,
  parse contract, render table untouched.

## 2026-11-18 — v0.15.13: the accretion cure — reviewer tier-map + judge verdicts (plan 20261117-076 Phase 2)

- **reviewer.md 214→160 lines (−25%)**: the serial 5-command pipeline and 12-field
  report template are gone; three tiers remain — Tier 0 gate citations (one line,
  never re-derived), Tier 1 the judge verdict table (input, never a verdict),
  Tier 2 deep-read (uncertain rows, contradictions, intent, deviations). Census:
  11 check families + 7 accretion rows deleted as script-covered, 4 moved to judge
  scenarios, 5 intent checks stay. Accretion budget ≤170 lines pinned.
- **reviewVerdicts over the JudgeBackend seam**: per-scenario pass/fail/uncertain
  + confidence + evidence-quote; <0.6 → uncertain; backend skip → that row
  uncertain (loud); all-skip → JUDGE SKIPPED, everything to Tier 2. Seam
  generalized (TriageVerdict gains `value` — the verdict vocabulary rides the
  schema, not the seam; zero Phase-1 churn).
- **Wiring**: review runs Tier-1 verdicts before judgment, uncertain-only deep
  read — the judge never closes a review alone; the reviewer subagent ALWAYS runs
  (verdict-gating doctrine untouched, advisory exit 0).
- **Harness verdict mode**: 8 fixtures + review-time CLI (`--scenarios --diff`);
  live measurement 75% → 87.5% across repeats; miss class = over-confident pass
  on ambiguity (safe-directed; uncertainty calibration is the Phase-3 lever).
- Zero pinned-string amendments (T7/T13/050/067/068 verbatim); parse contract
  byte-compatible; docs-lint budgets improved (residual 1104→1097).

## 2026-11-18 — v0.15.12: the judge tier begins — TypeLLM intake triage at ship (plan 20261117-076 Phase 1)

- **JudgeBackend seam + TypeLLM transport** (extensions/index.ts §9): schema-driven
  `POST /v1/generate` (`typellm-latest`), key env-side (`TYPELLM_API_KEY` →
  `~/.config/pi-majordome/typellm.key`), **loud-skip** everywhere — no key, HTTP
  error, non-JSON, schema-invalid, or missing result yields a surfaced SKIP that
  routes to the default path; a skip is never a pass. Backend-pluggable: Phase 2's
  backend (TypeLLM judging vs the Jev decision model) is decided by the measured
  numbers.
- **Intake triage at ship**: worker findings classify queued/batched/closed/done
  (the 071 vocabulary, machine-consistent), confidence floor 0.6, verdict +
  confidence + evidence rendered for the human; triage verdicts ride the ship
  output.
- **Measurement harness** (`scripts/bench-intake-triage.ts`): EVAL-SLICE pattern,
  12 fixtures, recorded-fixture mode without a key. Phase-2 gate numbers: live
  eval 10/12 = 83.3% (misses: two borderline confident-wrong pairs at 0.95);
  Phase 2 plans on these numbers.
- Doctrine line in skills/review (Stage-2 findings handling, cites plan 076).
- Recovered research + diagnosis from the crashed 2026-11-17 session preserved as
  scout notes (`.workflows/scout/20261118-*`).

## 2026-11-17 — v0.15.11: the last row closes — tdd-guard discovery widening (build-direct)

- **tdd-guard 0.1.8**: the deferred discovery-widening row closes via its
  enabler shipped in 0.1.6 (word-anchored selector match). Discovery now
  finds rust files at any depth and falls back to the working directory as
  scan root when the probed roots are absent — non-cargo rust-shaped
  projects classify SKIPPED-RUST instead of loud-failing 0-files. Verify
  never resolves rust selectors from file content (the listing is the rust
  inventory of record) — comment-mention false positives die with the
  substring leg. Orchestrator build-direct under the sieve's own outcome
  rules (valuable + xs): no spec ceremony, full TDD.
- Ledger: EMPTY — zero rows, zero triggers, nothing in prose. Second time,
  and this time with nothing deferred behind it.

## 2026-11-17 — v0.15.10: drain the batches — language coverage, parser idioms, plan-check docs (plan 20261117-074)

- **tdd-guard 0.1.6**: python repos classify SKIPPED-PY (loud line, exit 0,
  mutmut named as the enforcement tool) instead of loud-failing; selector
  content matching is word-anchored (`test_my_pin` no longer false-positives
  on `test_my_pin_extended`); package-lock root version synced and pinned by
  test.
- **tdd-guard 0.1.7**: the parser unwraps curried wrapper idioms
  (`test.skipIf(cond)(name, fn)`) — pi-workflows' requireLiveState pattern
  produced 11 phantom assertionless violations on its real suite; now 0,
  with the negative pin holding (empty bodies inside the idiom stay flagged
  by name). The cli derives `--version` from package.json at startup — the
  hardcoded-string drift class (three occurrences) is dead.
- **agent-spec docs**: `docs/plan-check.md` documents the command, all four
  validated sections, and real error shapes — verified line-by-line against
  src/main.rs by review, pinned by a docs test.
- **Registry**: the work-loss incident rule — worker diffs are uncommitted
  until committed post-verdict; no cleanup with uncommitted worker work;
  `Already up to date` from an expected merge is a stop signal; session
  replay is the recovery method of record (the T1 worktree destruction was
  recovered this way; incident + method in
  `.workflows/reviews/fix-round-074.md`).

## 2026-11-17 — v0.15.9: the sieve gate — forced-choice triage at proposal entry (plan 20261117-073)

- **The sieve gate** (pattern credit: pi-majordome's sieve, adopted as
  doctrine, no judge model): every proposal entry (/idea, /plan, /add,
  /prototype) answers four forced questions from the ask alone — V value, R
  risk (blast radius), E effort, path — then applies pure outcome rules:
  nice-to-have/useful + standalone → park (a ledger row, never a plan);
  severe → park + decompose flag; valuable/must-have + xs → build-direct
  (lightweight tier, no spec ceremony); else → propose. Obligation flows
  (/fix, /debug, /docs, /verify, /review) are exempt. The gate block is
  byte-identical in all four entries (pinned via a shared constant).
- **Decision rows** gain two required fields: `Cost of inaction:` and
  `Blast radius:` (each touched flow/gate/repo tagged +, −, or neutral).
- **agent-spec 0.3.5**: plan-check validates the Sieve section grammar
  (header-driven, enum-checked, errors name cell + line) — and `Outcome:
  park` in a plan file is an error: parked ideas are ledger rows, never
  plans.
- **tdd-guard 0.1.5**: lint classifies rust repos (SKIPPED-RUST, exit 0,
  loud line) instead of loud-failing; fixtures excluded from discovery
  (test-shaped data, not tests); `tsc_and_build_clean` binds the gates
  selector for real. Completes the rust story: verify resolves via the
  cargo listing (0.1.4), lint classifies (0.1.5), neither silently passes.
- **Knowledge promotion**: a repo fact
  enters durable doctrine after 3 independent confirmations; contradiction
  reverts it.

## 2026-11-17 — v0.15.8: docs currency — the pi-emphasis companion, budgets track truth (plan 20261117-072)

- **README names the reply-style companion**: pi-emphasis — display-only
  status pills for reports (scoreboard openings, per
  `templates/STATUS-VOCABULARY.md`), installed stock, optional, NOT a package
  dependency: without it, pill tokens render as plain text and nothing
  breaks. Currency pass brings the README current with the intake doctrine
  (068), the ledger (067/068), and the boundaries-path lint (069).
- **Budgets track truth**: the docs-lint baseline regenerated — 4 numbers
  LOWERED, 0 raised (FOLLOW-UP-TABLE 33→24, review SKILL 16→14, both
  markdownlint/harper totals down). Diagnosis corrected on the record: the
  stale numbers were content-stale (068/069 improvements never priced in),
  not tool drift — mise pins verified current.
- **Pin generalization**: the 071 additions-only baseline pin is replaced by
  the real invariant — budgets hold-or-fall vs the declared pre-regen
  reference, never rise. Round-1 review caught the new pin being
  git-state-coupled (green pre-commit, structurally red after) — fixed by
  anchoring the truth-leg to the base revision; the reviewer's
  committed-state reproduction method is recorded in
  `.workflows/reviews/fix-round-072.md`.
- **DOCS-POLICY**: the clean-files cross-ref lands (chat-reply decoration
  never enters tracked files; rule of record: the vocabulary file) + the
  budgets-track-truth rule (lowered budgets committed same-task; raises need
  the plan's explicit justification).

## 2026-11-17 — v0.15.7: reply-style vocabulary — status pills for reports, single source, files stay clean (plan 20261117-071)

- **`templates/STATUS-VOCABULARY.md`** (new, single source): maps every
  pi-workflows status to its pill word with the required action lead-in —
  `done(<ref>)`→Done, gate pass→Passed, queued P0–P2→Decision (+ the
  unblocking **Do:**), `deferred(trigger:)`→Pending (+ trigger restated),
  `closed(<why>)`→Keep, gate skip→Skipped (+ **Run:**), P2→At risk (+
  **Guard:**), broken gate→Failed (+ **Next:**), unverified→Unverified (+
  **Check:**), work-kind opener→Implement/Investigate/Preview/Brainstorm/
  Qualify. Requires the pi-emphasis extension (display-only; installed
  stock, unforked).
- **Scoreboard rule**: ship reports open with a one-line pill summary
  (`[[Shipped]] [[Done N]] [[Decision N]] [[Skipped N]]` style) — registered
  beside the ship-table mandate in the orchestrator doctrine.
- **Files-stay-clean rule**: pills and Nerd Font glyphs are chat-reply
  decoration only; tracked repo files stay clean markdown. The vocabulary
  file never re-teaches pill writing — the extension's injected guidance
  owns that; this table only maps domain tokens onto it.
- Baseline: one addition for the new file; every pre-existing number
  byte-identical (the ratchet held).

## 2026-11-17 — v0.15.6: the ledger closes empty — bare-filename boundaries, honest rust binding (plans 20261117-070 + 069 fix round)

- **agent-spec 0.3.4**: an Allowed-Changes entry that names a file now
  protects that file, whatever its extension — `README.md`, `CHANGELOG.md`,
  `package.json`, `Cargo.toml`, `Cargo.lock` stop being dropped as prose, and
  extension-bearing entries anchor to the EXACT file (no directory-prefix
  regression; `./` prefixes still work). Prose stays prose, fail-closed stays
  fail-closed. Guard's evidence run also ignores target-repo `**/fixtures/**`
  instead of sweeping unrelated fixture failures into its output.
- **tdd-guard 0.1.4**: rust selectors now match via `::`-anchored suffix —
  src-colocated `#[cfg(test)]` tests list with full module paths and 0.1.3's
  exact match missed every one (proved live: 6 code pins `found:false → true`
  against the real agent-spec repo; prefix selectors still cannot overmatch).
- **On the record**: the 069 closure of the rust-binding row was premature —
  closure proof accepted a fixture that only covered integration tests. The
  reopening, root cause, and the new closure proof (real repo, not fixture)
  are in `.workflows/reviews/fix-round-069.md`. The ledger is now EMPTY:
  zero queued, zero deferred, zero triggers — first time since the ledger
  existed.

## 2026-11-17 — v0.15.5: the queue drains — lint per-file continue, verify rust binding, shared discovery (plan 20261117-069)

- **agent-spec 0.3.3**: multi-file lint no longer aborts at the first parse
  error — per-file continue, every bad file named at exit. The P2 that
  silently under-reported (it corrupted plan 067's durable "11 findings") is
  dead; the full enumeration now processes 48/49 and names the one
  unparseable file. The roadmap guard exclusion is documented as a decision
  (gate scope = top-level active specs), not left implicit.
- **tdd-guard 0.1.3**: verify resolves Rust selectors via the runner's own
  listing (`cargo test --quiet -- --list`) — Rust tests were invisible to JS
  parsing and three independent reviews hit it. Discovery is now ONE
  implementation shared by lint/verify/mutate (segment-precise, probing,
  allowEmpty, loud zero-files); hardcoded `--tests tests` defaults gone.
  README documents the behavior; vitest excludes `.git/**`.
- **Process, on the record**: the intake doctrine enforced itself twice — a
  worker queued in-scope cosmetics and the reviewer caught it (068), and 069's
  fix round resolved an invalid-@cc gate activation by subtraction (the repo
  has no CONTRACTS workflow; markers dropped, prose kept). Both task specs
  were amended to `./` bare-filename prefixes under recorded adjudication —
  the `looks_like_path_boundary` matcher gap (queued P2, now fully specified
  by two independent repros) is the ledger's remaining row. Plan 067's triage
  defect (a row dropped without disposition) is corrected on the record in
  `.workflows/reviews/fix-round-069.md`.

## 2026-11-17 — v0.15.4: intake doctrine — triage, in-scope-must-fix, progress-gated rounds (plan 20261117-068)

- **The follow-up table learned triage.** Rows reach the durable queue only via
  one of: queued (Risk P0–P2) / batched (P3 items bundle per repo-theme,
  members named) / closed (deleted, why kept in the fix-round trail) / done.
  P3/S never queues individually. Plan 067's 12 rows came from transcribing
  worker tables verbatim; this rule is why that never recurs.
- **In-scope findings are fixed in the loop.** A defect inside the worker's own
  Allowed Changes gets fixed, not queued; queueing one is now a reviewer
  finding. The doctrine enforced itself before it even shipped: 068's own
  reviewer caught its worker doing exactly that, and the fix round resolved it.
- **Specs pre-authorize adjacent work.** Contract guidance now says to draw
  Allowed generously (the adjacent fixes the worker will inevitably see), and
  content-fact scenarios must cite grep-able pins — doc-only specs with
  unbindable selectors are an authoring defect.
- **Rounds extend on progress, not on hope.** The reviewer may grant exactly
  one extra round when findings demonstrably shrink; exhaustion routes loudly
  to orchestrator adjudication (spec amendment / boundary extension /
  closure). The default stays `max-rounds: 2` — data: 80/109 tasks pass R1.
- **agent-spec: the frozen-spec decision** (its repo, `docs/frozen-specs.md`):
  boundaries-path applies to new and revised specs; 11 historical specs carry
  `frozen:` markers pinned by a test. The worker also corrected plan 067's
  truncated "11 findings" — the true set is 16 findings across 11 files; the
  combined lint run aborts at the first parse error (new P2, queued).

## 2026-11-17 — v0.15.3: the drain plan — ledger doctrine, docs floor, lint fixes (plan 20261117-067)

- **Ledger doctrine ships.** `templates/FOLLOW-UP-TABLE.md` — dead since plan
  047 — is now the mandatory end of every ship report, amended once with an
  `Origin` column and the three-exit-state rule (done / closed(reason) /
  deferred(trigger)); plans carry `## Ledger Resolution` with the token grammar
  `done(<task-ref>)` / `closed(<reason>)` / `deferred(trigger: <condition>)`,
  which `agent-spec plan-check` validates mechanically; the reviewer verifies
  the next plan resolves every row of the last table (drain-before-grow).
- **Terminal-before-report.** Registry doctrine: before any completion or ship
  post, enumerate every spawned run — each terminal, its result consumed via
  `subagent_result`, first-hand words only. The early-report leak is doctrine
  now, with a pin.
- **Docs floor**: markdownlint 1011→335 (19 files at zero, dropped from the
  baseline), harper 1121→1060, lychee 2→0; README + docs/architecture.md +
  docs/canon.md brought current. One [P1] caught at review — closing fences
  with info strings rendered 145 README lines as one code block — fixed, and
  the baseline re-cut to honest counts (README 44, not the manufactured 40).
- **Cross-repo**: tdd-guard 0.1.2 — the `.git` substring filter ran on absolute
  paths, so every subagent-worktree lint run found 0 test files and passed
  vacuously; now segment-precise, discovery probes `tests/`→`test/`→src, and
  zero-file runs fail loudly (`--allow-empty` escapes). agent-spec 0.3.2 — new
  boundaries-path lint rule (criterion paths must resolve inside Allowed
  Changes; the plan-064 class dies at lint time) and plan-check validates
  Ledger Resolution rows. Both cross-repo tasks hit their own boundary
  machinery (lock file, gitignore) and the trail is in
  `.workflows/reviews/fix-round-067.md`.

## 2026-11-17 — v0.15.2: real gates for vanilla JS, the whole web family in review (plan 20261117-066)

- **`/init` learns vanilla JS.** The gate-generation paragraph had bun/TS, rust and python
  examples but nothing for a project without a `tsconfig`: it now detects the project's own
  linter (`eslint` | `biome`) for `check` and runner (`vitest` | `node --test` | `bun test`)
  for `verify`, with a worked example — and states that `check` stays **absent** rather than
  invented when no linter is detectable.
- **Review names the web family by intent.** `modern-web-guidance` first for any client-side
  diff, `web-perf` for CWV-sensitive work (LCP/INP/CLS), and the impeccable set where it
  applies: `audit` for a UI audit, `harden` for resilience, `distill`/`normalize`/`polish`
  when density, consistency or finish change.
- **fix: doctrine named a skill that does not exist.** `unsafe-checker` was cited as part of
  the Rust trio; the installed trio is `rust-review` / `rust-best-practices` / `rust-port`.
  Same class as the retired `tdd-gate` — doctrine pointing at something unavailable.
- **Pinned so names cannot rot**: every skill cited in reviewer doctrine must resolve against
  a hardcoded installed-set of record, and `unsafe-checker` must appear nowhere. Suite 421
  tests · drift CLEAN · docs-lint CLEAN with no raised budget (every new line ≤80 cols).

## 2026-11-17 — v0.15.1: `/restart` digests the repo you stand in (plan 20261117-065)

- **fix: the restart digest resolved the wrong repo.** `scripts/resume-digest.sh` found its root by
  walking up from the script's own directory, so the installed package copy reported the *package
  clone*: a project with a plan id in `.workflows/plan.md` got `note: no live plan`. Resolution is
  now cwd-first — `--root <dir>` → cwd's git root when it has `.workflows/` → script-dir walk-up
  only when that checkout *is* the cwd → a loud `FAIL` (exit 1, printed before any section) when
  none resolves. The seven sections are unchanged once the root is right.
- **`/restart` states the resolution rule**: the repo's own `scripts/resume-digest.sh` first, the
  installed package copy second (findable via `pi list` / the skill path), always against the
  current directory's repo — so a project bootstrapped by `/init`, which has no `scripts/` of its
  own, gets a working restart instead of exit 127.
- 5 pins in `tests/resume-digest.test.ts` (4 red on base), each invoking the script by absolute
  path from a foreign cwd. Suite 416 tests · drift CLEAN · docs-lint CLEAN with no baseline write
  (the ratchet forced the prompt prose to be rewrapped rather than the budget raised).

## 2026-11-17 — v0.15.0: hygiene reset, gate truth, and `/restart` (plan 20261117-064)

- **`/resume` → `/restart`**: the command was silently dead — pi resolves built-ins before package prompts, so the session picker owned the name. Renamed, README regenerated, and pinned: no prompt filename may shadow a pi built-in (26-name set of record, `tests/prompt-doctrine.test.ts`).
- **Dispatcher: Tier B tasks could not dispatch at all.** `agents/registry.md`'s tier overlay gave A and C an explicit `@model:`/`thinking` but left B "unchanged", so `parseRegistryPolicy` had no row and every Tier B task returned `blocked: no-policy`. B now reads `@model:standard` + thinking high (medium is rejected by the standard model).
- **Archive hygiene**: plans 055–063 shipped without bundles. 061's stale live plan was retired to the archive, the other eight reconstructed from CHANGELOG + LOG + verdicts (plan text declared lost, never invented), and **DEC-006** records the gap. `.gitignore` never whitelisted `.workflows/decisions/` — the whole ADR ledger was untracked and would vanish on a fresh clone; it is now tracked.
- **`check-drift.sh` gains §11 archive coverage** (every `(plan <id>)` in the first ten CHANGELOG entries has a bundle) **and §12 durable knowledge** (every whitelisted `.workflows` path is git-tracked and the ledger parses). `check-archive.sh` now fails a prose-only `## Docs impact`. The `adr` scaffold emits ledger records (`templates/DECISION.md`), with `profile-lint` accepting a `{{next:N}}`-only target.
- **DEC-003 amended to tools that exist**: `tdd-gate` was never installable (npm 404, no GitHub project), yet it was the mandatory Layer 2 gate — three emitters produced commands that could never run. The chain is now `agent-spec lifecycle <spec> --code . --layers lint,boundary,test,tdd-guard` plus `tdd-guard lint` / `verify --spec`, with the accepted risk recorded (gaming/weakening/drift uncovered). Every `tdd-gate` emitter, doctrine line and template is gone.
- **Docs gate made real**: markdownlint-cli2, lychee and harper-cli pinned; seven sections each record `ran`/`advisory`/`failed`/`skipped`; findings are ratcheted against `scripts/docs-lint-baseline.json` (new file or increased count fails, residual printed, `--write-baseline` reproducible); an installed-but-broken tool is `failed: unusable`; npmjs's anti-bot 403 is a documented rule, not a retry (five consecutive clean runs).
- **Intake honesty (DEC-007)**: `agent-spec requirements import` does not exist — the live instruction is gone from `/idea` and `/brainstorm`, which now stop at the human approval gate; `tests/intake/README.md` is a format record, not a passing check.
- **Contracts + evals**: CONTRACTS grew 4 → 12 entries with a bidirectional sync gate (broken on purpose to prove it fails); the `@cc` parser can now read `extensions/index.ts` (a mid-comment directive and a `**` glob had hidden it); three golden evals no longer expect the dead tool (12 cases · 12 pass); `decisions.mjs` reports a malformed ADR instead of `id=null` CLEAN; **DEC-008** records bombadil as an accepted gap.
- **Docs reframed to reality**: architecture's five-section docs-lint, the live import section, the `tdd-gate` layer line, and a 404 pi link (`mariozechner/pi-coding-agent` → `badlogic/pi-mono`).
- Suite 411 tests · drift CLEAN · docs-lint CLEAN · eval-golden 12/12 · `just ci` exit 0. Verdicts: `reviews/task-2..7.md` all ok:true (two fix rounds on flaky or self-contradictory criteria).

## 2026-11-05 — v0.14.20: domain-skill wiring (plan 20261104-063)

- **agents/reviewer.md**: the Domain-skills rule is now stack/area-general — consult the installed family matching the diff (Rust trio; **modern-web-guidance** + impeccable/audit for web/UI; **cloudflare workers + security audit** for CF code; **harden** for resilience), consulted-note duty kept (was Rust-only since v0.14.15).
- **/init**: the charter cites the DETECTED stack's installed family (greenfield pre-detection skips cleanly — the check lives right after the stack becomes known, not before).
- **/plan**: contracts carry an optional `- **Skills**:` line — workers are told the relevant domain skills explicitly.
- **/idea**: domain-skill consideration; capability gaps become ledger research items; `find-skills` stays owner-invoked (supply-chain consent); API services prefer MCP servers over skills.
- 4 T13 pins. Suite 389 pass / 0 fail. Verdict reviews/plan-063.md ok:true. Supersede advisory repeat-firing recorded as known false-positive class (DEC-002 no-action stands).
## 2026-11-05 — v0.14.19: dispatcher colon-placement tolerance + plan bullet grammar pin (plan 20261104-062)

- `dispatch_next` now parses task bullets with the colon either side of the bold (`- **Label:** value` and `- **Label**: value`) via a `parseTaskBullets` seam — hand-authored brownfield plans (the visual-agent-frontend trial) no longer yield empty allowed/verify. Canonical-form regression golden-locked; bare-text bullets stay unparsed.
- **templates/CONTRACT-FORMAT.md** gains its first plan.md-side pin: the TASK bullet grammar `- **Label**: value` (canonical), tolerated forms noted; plan SKILL references it; 4 T12 doctrine pins + 3 parser unit tests.
- DEC-002 advisory resolved no-action (tolerance ≠ contract shape change). Suite 385 pass / 0 fail. Verdict reviews/plan-062.md ok:true.
## 2026-11-05 — v0.14.18: /init Phase 5 docs consolidation (plan 20261104-061)

- New Phase 5 **step 8 "Docs consolidation"**: brownfield root-level design notes get classified into four destinations — `.workflows/decisions/ADR-NNNN` (date/status/context/decision/consequences), archive, `docs/`, or the .workflows queue — rendered as a table, **🛑 owner-gated before any move**, references updated repo-wide, deletion forbidden, WARN self-probe for leftovers. Model policy → 9, Hand off → 10.
- Born from the agent-mailbox /init trial (design notes left "untouched" forever) and the agent-subscription incomplete scaffold (pre-BLOCKING-probe run).
- Supersede advisory (adr-contract-file/DEC-xxx) raised at the gate: consolidated decisions that obsolete existing ADRs must mark them SUPERSEDED — exercised in the agent-mailbox live trial.
- 4 T11 pins; renumber-safe (T3/T6/T9 pin phrasings updated). Suite 380 pass / 0 fail. Verdict reviews/plan-061.md ok:true.
## 2026-11-04 — v0.14.17: executable charter, generated docs, placement manifest (plan 20261104-060)

Adopting craft-anything's enforcement principle — **make the rule a type or a command** (source: ~/Documents/vibe/craft-anything/log/repo-inspection.md §9–10, owner-supplied inspection artifact):

- **Executable charter**: /init Phase 5 now generates a `[tasks]` section in mise.toml — `check` + `verify` with real per-stack commands (bun: tsc --noEmit/bun test; rust: clippy -D warnings/cargo test) — and persists the approved tree as `.workflows/tree.json`. /review Stage 1 gains "Layer 0": runs `mise run check && mise run verify` when defined (SKIP LOUDLY otherwise); flow-gates' test-quality gate appends them the same way.
- **Generated docs**: `scripts/gen-docs.mjs` regenerates the README commands table from prompts/*.md frontmatter (marker-delimited, idempotent, `--check` exit 1 on drift) — byte diff replaces model judgment.
- **Placement manifest**: `scripts/check-tree.mjs` verifies repo files against `.workflows/tree.json` (WARN tier first ship, `--strict` available); wired into docs-lint as gates 6–7.
- 15 new tests (T10 + gen-docs + tree-check). Suite 376 pass / 0 fail. Verdict reviews/plan-060.md ok:true.
## 2026-11-04 — v0.14.16: remove Ultimate surfaces (trial verdict)

- **Removed** the `.ultimate/` package (piw, piwboard, editchat, settings.json) shipped in v0.14.14: owner tried Ultimate as a pi-workflows frontend and **was not satisfied** — trial closed, surfaces withdrawn.
- Kept: `.workflows/ideas.md` (v0.14.12), `scripts/plan-diagram.mjs` + `scripts/ship-diagram.mjs` (v0.14.13 — agent-agnostic), all doctrine and pins. The Ultimate clone (`~/Documents/vibe/ultimate`) and its local patches remain machine-level, untouched.
- Lesson recorded: Ultimate's UX did not clear the bar for a daily frontend; the ACP/graft/maki exploration continues at the research layer (microOS proposal-005) rather than as pi-workflows runtime surfaces.
## 2026-11-04 — v0.14.15: reviewer Rust-family wiring + /init hardening (plan 20261104-059)

- **agents/reviewer.md** gains the Domain-skills rule: for Rust diffs consult the installed Rust skill family (rust-review, rust-best-practices — the BeautifulRust synthesis, unsafe-checker) before the verdict, noting which were consulted.
- **/init** hardened: the charter probe (AGENTS.md exists) is now **BLOCKING** — init cannot proceed without the charter, remediation mandatory; step 7 degrades gracefully when `mise` is missing (SKIP LOUDLY: report + offer install, Phase 5 never aborts); Rust-project charters cite the Rust skill family in review pointers.
- Pinned by 4 T9 tests. Suite 356 pass / 0 fail. Verdict reviews/plan-059.md ok:true (Tier A inline).
## 2026-11-04 — v0.14.14: Ultimate surfaces (plan 20261104-058)

- pi-workflows now ships a committed `.ultimate/` package for [Ultimate](https://github.com/HazAT/ultimate) (pi in a web UI): **editchat** — hover ✎ on any stored message, edit with live LCS diff preview, send as correction (durable submit) or fork-at-entry carrying the edit; **piwboard** — dragology board (vendored, MIT) rendering `scripts/plan-diagram.mjs` output, drag/edit nodes, send the structured board-state diff to the agent; **piw** — orchestration action scaffold.
- Project extensions load after the one-time owner consent in Ultimate's Extensions panel (ProjectTrustStore — by design; never bypassed).
- Trial patches in the Ultimate clone: chat width 60rem, taller tool cards. Upstream PRs follow-up. Suite 352 pass / 0 fail; verdict reviews/plan-058.md ok:true.
## 2026-11-04 — v0.14.13: mechanical diagram generators (plan 20261104-057)

- **scripts/plan-diagram.mjs**: .workflows/plan.md + specs/*.spec → SeeCode flowchart JSON (deterministic, ≤9-node/≤12-edge budget split, sub-labels from Intent clauses; canonical `N. **name**` and `### TASK N` plan styles) — diagrams/pi-workflows.json is now generator output, never hand-authored.
- **scripts/ship-diagram.mjs**: git diff --name-status → A/M/R/D classification + markdown ship report (files by kind, CHANGELOG features, verdict criticality — deterministic only) + SeeCode bar JSON. CLI: --from <tag|ref> --to <ref> [--diff-file].
- Diagram tooling: upstream diagram-design (cathrynlavery) installed as the editorial skill; SeeCode retained as the mechanical renderer engine (the JSON-spec model is the fork's invention — upstream is agent-authored HTML).
- Version tags introduced: v0.14.10–v0.14.13 (ship-diagram anchors). 16 new tests; suite 352 pass / 0 fail; verdict reviews/plan-057.md ok:true (Tier A inline).
## 2026-11-04 — v0.14.12: idea ledger + TypeLLM triage (plan 20261104-056)

- **Triage step** in /plan and /idea: when `.workflows/ideas.md` has untriaged lines, ONE typellm_judge call extracts (1-2-sentence summary), classifies (now / explore / nice-to-have / reject / ask-owner), refines (when-gated value/effort levels), and scores batch `stacking_risk` — the plan cites the verdict table and a Stuffed flag goes back to the owner before contracts are written. NO-JUDGE = visible skip, work proceeds.
- `.workflows/ideas.md` ledger lands tracked (append-only, agent single-writer, triage appends `→ <category>` in place), seeded with 4 live ideas; whitelisted in .gitignore like LOG.md.
- Pinned by 5 T8 tests; judge.mjs untouched (single-client doctrine holds). Suite 336 pass / 0 fail. Verdict reviews/plan-056.md ok:true (Tier A inline).
## 2026-11-03 — v0.14.11: reviewer doctrine hardening (plan 20261103-055)

- **agents/reviewer.md** closes the verified charter gap: reviewers now read AGENTS.md at the verified root (the charter — Refactor first, Subtract first, Root causes — is the review lens, not optional context), carry both anti-over-engineering charter lines verbatim, and run a **subtract-first audit** on every review: "could this diff be smaller? Was existing structure extended instead of new surface added? An additive-only review that never asked is an incomplete review."
- Pinned by 4 new T7 tests (prompt-doctrine.test.ts); additive-only, all prior pins green. Suite 331 pass / 0 fail. Verdict reviews/plan-055.md ok:true (Tier A inline).
## 2026-11-03 — v0.14.10: mise dev-environment step in /init + toolchain self-pin (plan 20261102-053)

- **`/init` Phase 5 step 7 "Dev environment (mise)"** (NEW; Model policy renumbered → 8, handoff → 9 reporting both outcomes): detects the stack from build markers (package.json/Cargo.toml/pyproject.toml/go.mod/Gemfile/*.csproj) and existing version files (.nvmrc/.python-version/.tool-versions/mise.toml); GREENFIELD: generates a project-scoped `mise.toml` with pinned tools at a 🛑 human gate, then `mise install` + runtime version verify; BROWNFIELD: reports that mise already reads the legacy version files natively and offers consolidation (opt-in, never forced). Three boundaries pinned: NEVER delete existing version files, NEVER upgrade runtimes just to enable mise, NEVER silently replace another tool manager. mise absent → suggest mise.run, skip loudly, init continues.
- **Toolchain self-pin**: `mise.toml` at repo root pins bun 1.3.11 + node 25.8.0 (`mise install` reproduces the toolchain anywhere) — the toolchain-drift class (April-binary disease) is now impossible in this repo.
- Doctrine pinned by 7 new T6 pins + renumbered Model-policy pins (24 prompt-doctrine tests total); suite 327 ran / 0 fail. Verdict reviews/plan-053.md ok:true.
## 2026-11-03 — v0.14.9: Jev-powered orchestration evals — kaizen measurement (plan 20261102-052)

- **`scripts/eval-orchestration.mjs`** (new, `just eval`): batched TypeSafe Jev typed judgment (judge.mjs `ask()`, 8 dimensions / 14 questions per pack ≤64 cap) over 5 representative dispatch-pack fixtures — including two deliberately defective packs the judge must catch (judge-sanity by construction). Per-dimension scores stored per git commit in `.workflows/evals/orchestration/history.jsonl` (whitelisted, committed data).
- **Kaizen triggers** (autonomous measurement, human approves triggered plans): daily-kaizen = single-dimension isolated breach → immediate small fix; kaizen-event = 2-consecutive breach / multi-dimension / >10% overall drop → corrective plan (eval evidence slots into the plan's evidence block). Advisory always: exit 0 on measurement outcomes, loud `JUDGE SKIPPED` degrade, never in the ci recipe.
- **agents/execution-doctrine.md**: "Eval kaizen triggers" section — the two modes, threshold rules, autonomy boundary.
- First committed baseline: overall 0.95, all dimensions ≥ floor, trigger stable. Pattern adapted from evalkit (git-native evals, scores per version) with TypeSafe typed judgment replacing free-text scoring; rubric phrasing anchored on evalkit judges. Verdict reviews/plan-052.md ok:true.
## 2026-11-03 — v0.14.8: catalog-driven model policy + /init Model policy step (plan 20261102-051)

- **Model resolution is catalog-first**: live pi catalog (native-preferred: same family reachable natively beats aggregator ids — id-resolution stability, no proxy ToS surprises) → `models/registry.json` → legacy constants (deepseek, loud WARN, unchanged).
- **tests/models-scan.test.ts**: pure `resolveModelPolicy(piCatalog, openrouterModels)` — fixture-in/policy-out, native-first family collapse (glm-5.3 ↔ z-ai/glm-5.3), strong = highest-context reasoning-capable, standard/scout pair to strong's provider, vision falls to legacy path when absent, OR meta-routers/`~` aliases/negative pricing excluded. 24 tests / 604 expects.
- **fixtures/pi-catalog.json**: 82-entry capability snapshot of pi's model catalog (credential-free by design — catalog = capability, keys = secrets; never scanned).
- **skills/init/SKILL.md Phase 5 step 7 "Model policy"**: queries the live catalog, presents the tier shortlist at a 🛑 human gate, writes the owner's pick to models/registry.json (provenance `pi-catalog`); handoff reports the outcome. /init SUGGESTS — the human picks.
- Full-run policy from the real snapshot: strong=openai/gpt-daybreak-blue-latest (1.05M ctx), standard=gpt-5-nano, scout=gpt-4.1-nano, vision=strong id — all `pi-catalog` provenance. Suite 290 pass / 0 fail.
## 2026-11-02 — v0.14.7: prompt doctrine — budgets, done-when, cite-or-open-questions (plan 20261102-050; stolen from DSH/Bise harnesses)

- **Call budgets**: worker + reviewer role files carry a budget line (≤60 tool calls default; judge/API caps per contract; spent → report and stop, naming the line item); registry makes budget assignment an orchestrator duty.
- **Done-when**: worker packs carry an acceptance checklist derived from the contract's verify + completion criteria; the final report asserts each line (execution-doctrine report rule).
- **Cite-or-open-questions**: doc/claim-producing tasks — every factual claim cites file:line/URL or lands in Open questions (worker + reviewer + verify.md cite-check); uncited, unflagged claims are defects.
- templates/CONTRACT-FORMAT.md: optional `## Budget` section (prose, not an agent-spec parser key).
- Doctrine pinned by tests/prompt-doctrine.test.ts (8 pins); all edits purely additive (+107/−0 across 7 files). Verdict reviews/plan-050.md ok:true.
## 2026-11-02 — v0.14.6: backlog complete — reviewer token gating + pii-scan polish (owner-directed "do them all")

- **#5 C-lite (owner-approved design)**: `scripts/proof-ledger.mjs` reviewer records are token-gated — `record --runner reviewer` fail-closed (exit 2) without a matching session token (`.workflows/proofs/.reviewer-token`, 0600, created by `proof-ledger init`); `verify` annotates `reviewer (token-verified)` vs legacy `self-attested, pre-token` (forward-only). Residual documented: accidental-mislabeling protection, not adversarial-process-proof (single-user). Verdict reviews/task-reviewer-token.md ok:true.
- **#9 pii-scan micro-polish**: 4 LOW fixes TDD — --gitleaks path consistency, CLI parser fail-fast (flag-like tokens, empty --files), judge answer-drift as first-class state (loud line, excluded from flagged/clean, no ruler rows — re-run heals), gitleaks triage keyed by full path. Verdict reviews/task-pii-polish.md ok:true.
- **#4 docs sweep**: recon clean — zero edits needed (docs current at source). **#6** init charter probe, **#7** judge-based secrets gate, **#8** README contributing: shipped in v0.14.5.
- Backlog 11/11 processed. Suite: 267 pass / 0 fail / 11 pre-existing skips.
## 2026-11-02 — v0.14.5: backlog wave — judge-based secrets gate, init probe, env pins (owner-directed "do them all")

- **#7 secrets gate (judge-based, owner decision)**: `scripts/pii-scan.mjs` gains `buildCredentialQuestions` — 24 judgments/file ≤64 cap (10 credential field-name shapes c01–c10, PEM indicator c11, per-file rollup c12); redaction-signal findings — names sanitized to `[redacted:N]` surface as `suspicious-redacted-name` in the report AND ruler rows (same idempotent key scheme, ruled only on judge answer); `skills/review/SKILL.md` wording: judge-based gate, gitleaks retired (owner call 20261102), findings → Watch, advisory exit-0. Verdict reviews/task-secrets-gate.md ok:true (guardrail probe: sentinel count 0, no-weakening clean).
- **#6 init charter probe**: `skills/init/SKILL.md` step 6 verifies AGENTS.md exists post-scaffold — loud failure + remediation hint, blocks handoff. Verdict ok:true (Tier A).
- **#9-quick env pins**: `env: process.env` on all 4 remaining spawnSync sites (scripts/flow-gates.mjs ×3, scripts/eval-golden.mjs ×1) — closes the Bun startup-env bug class repo-wide. Verdict ok:true (Tier A; golden 12/12).
- **#8 README**: Contributing section (bun test green + check-drift CLEAN before PR). Verdict ok:true (Tier A).
- **#4 docs sweep**: recon clean — zero edits needed, docs current at source; one ambiguity reported (fix SKILL:263, conditioned at Layer 2). Record reviews/task-docs-sweep.md ok:true.
- Remaining open: #5 (--runner trust gap — owner decision), #9 pii-scan micro-LOWs (token-swallowing, judge-drift signal, basename keying).
- Suite: 254 pass / 0 fail / 11 pre-existing skips.
## 2026-11-02 — v0.14.4: auto-gate env pin — first fully-green suite (owner-directed repair)

- `extensions/index.ts`: `env: process.env` pinned on all three spawnSync sites (runGate, runCapture, runScript) — under Bun 1.3.11 spawnSync resolved against the process-STARTUP env/PATH snapshot, silently ignoring runtime PATH shims and gate-mode env vars; the auto-gate ran the real agent-spec binary instead of PATH shims (root cause of the 14 long-standing suite failures).
- Suite: 249 tests / 238 pass / 0 fail / 11 pre-existing skips — first fully-green suite since the toolchain drift. Verdict reviews/fix-round-gate-env.md ok:true (root cause reproduced live).
- Toolchain: agent-spec rebuilt from local main b2462a5 (lib split + NodeTestVerifier + --adversarial/--layers); backlog #1/#2/#3 closed; latent spawnSync pattern in scripts/flow-gates.mjs + eval-golden.mjs queued (row 9).
## 2026-11-02 — v0.14.3: JEV-batched PII advisory pass — values-never-extract guardrail (plan 20261102-049)

- `scripts/pii-scan.mjs` (new): per changed data/doc file, one judge call (judge.mjs ask) whose state is inventory/schema only — values never extracted; name positions (CSV header cells, MD headings, JSON/YAML/TOML key names) pass a deterministic sanitizer (redact ≥8-char mixed runs → `[redacted:N]`, then 24-char bound).
- Speculative question fan-out ≤64 per file (judge.mjs QUESTION_CAP); no-key → loud JUDGE SKIPPED, exit 0; gitleaks-absent degradation note; `--gitleaks <report>` restores disagreement-first triage; idempotent ruler at `.workflows/pii/reviewed_v1.jsonl` (gitignored, local-only).
- `skills/review/SKILL.md`: Stage 2 advisory pass line (findings → Watch; JUDGE SKIPPED = documented gap).
- Guardrail test pins all four leak positions (value, header-cell, heading-text, key-name) — 10 tests / 240 asserts; whole-plan review BUG-1 (over-broad guardrail) fixed at root cause.
- Owner decision 20261102: the judge replaces gitleaks as the secrets gate (backlog row 7); hardening follow-up queued.

- **Evidence-verdict port** (origin: kwant missions/foundry): proof-ledger rows gain `runner` (worker|reviewer|orchestrator) + `replayable`; pure `exampleVerdict` (unreplayable checks never count as passed) and `evidenceVerdict` (pass requires ≥1 independent replayable-confirmed check; owner-only → not_independent).
- **Evidence gate**: flow-gates `evidence` gate — flows carry `taskId`, runGate passes it; cross-plan borrowing rejected (planId scoping). Per-spec contract gate is version-tolerant: probes `--spec` support, aggregate `--spec-dir` fallback with loud degradation on 0.2.7.
- **Recorded-exit replay check restored**: verifyLast requires exit match + hash match; drift → replayable-drifted.
- **--kind fail-closed**: record validates replayable|not_replayable; unknown → usage error exit 2, no row.

## 2026-11-02 — v0.14.2: evidence-verdict gate — borrowed evidence, computed (plan 20261031-048)

## 2026-10-31 — v0.14.1: follow-up queue — state-free suite, guard scoping, standards (plan 20261031-047)

- **Suite state-hardening**: 20 test files decoupled from gitignored `.workflows/` live state via a `requireLiveState` helper (fixtures + loud named skips) — fresh clones and worker worktrees run green (214 pass / 11 skip / 0 fail); lived-in checkouts stay 225/0.
- **Guard per-spec scoping**: `agent-spec guard --spec <file>` at the contract gate + verify prompt — mid-plan multi-spec false-fails gone; reports isolate per spec.
- **CONTRACTS:1 prose relocated** to docs/architecture.md Durable rules — `cc-check format` exit 0.
- **Standards**: repo-truth cross-check rule (CONTRACT-FORMAT), repo-faithful reviewer-brief line (review SKILL), FOLLOW-UP-TABLE reporting standard (7 pinned columns, P0–P3 + S/M/L).
- **tdd-gate disposition**: accepted skip recorded (optional peer dep; loud degradation is the tested default).

## 2026-10-30 — v0.14.0: just-surface — one command entrypoint (plan 20261030-046)

- **repo-root `justfile`** (new): eight public recipes (`ci`, `ci-lite`,
  `drift`, `docs`, `agents`, `test`, `flow`, `docs-if-touched`) wrap
  scripts/ — one command surface for drift checks, gates, and flow runs;
  bare `just` prints the list.
- **CI via `just ci-lite`**: `.github/workflows/ci.yml` installs `just`
  (taiki-e/install-action@v2) and runs `ci-lite` — check-drift, docs-lint,
  agents-lint — in one shell job. CI runners have no bun and the test
  suite reads gitignored `.workflows/` state, so `ci-lite` is the state-free
  subset: the full `just ci` suite stays the local/pre-push gate, and the
  suite's state dependency is hardened in a follow-up plan.
- **pre-push rewired**: `scripts/install-git-hooks.sh` wires pre-push to
  `just ci` (the full local gate); when `just` is absent it falls back
  loudly to `scripts/docs-lint.sh` — a named fallback, never a silent pass.
- **doc-gate guidance**: skills/flows/SKILL.md — task packs touching a doc
  surface (docs/, prompts/, skills/, agents/, README.md, CHANGELOG.md) set
  `verify` to include `just docs`; AGENTS.md POINTERS names the justfile as
  the project command entrypoint.
- **Origin note**: the agent-ci route (running Actions locally under
  Docker) was rejected on Docker cost; one shell job calling `just ci`
  gives local↔CI parity without a container runtime.
- **Post-ship owner call**: the GitHub Actions workflow was removed — gates are
  local + pre-push only (`just ci`; `ci-lite` remains available as a recipe).

## 2026-10-29 — v0.13.1: readme-rebuild — shop window only (plan 20261026-045)

- **README 924 → 146 lines**: 7-section spine (what/install/quick-start/
  commands/loop/gates/pointers) + compressed machinery sections the wiring
  tests pin. No architecture narration, no version-titled sections.
- **`docs/architecture.md`** (new, 490 lines): the extracted How-It-Works,
  updated to the v0.13.0 state (dispatcher tool, verdict automation, profile,
  agents-lint, scaffolds, metric gates, /resume) — every claim names its gate.
- **DOCS-POLICY bound**: README ≤ 200 lines; narration → docs/; history →
  CHANGELOG. The missing bound that let the bloat grow.

## 2026-10-29 — v0.13.0: metric gates — mechanical quality thresholds (plan 20261026-044)

- **`scripts/metric-gates.sh [--with-mutation]`**: complexity (CRAP < 10),
  duplication (< 0.8), mutation kill — thresholds in `.workflows/profile.json`
  (`metrics` block), paths from the tree. Tools absent ⇒ skip (graceful);
  violations ⇒ FAIL. Mutation tiered behind the flag — never in the per-commit
  drift gate. Install: crapper/dryer/mutator (origin: ub-mode companion tools,
  adopted under our gate names).
- **check-drift section 10**: cheap tier runs repo-wide; sections 1–9 byte-stable.

## 2026-10-29 — v0.12.9: scaffolds — profile-declared generators (plan 20261026-043)

- **`scripts/scaffold.sh <kind> <name>`**: renders profile-declared templates
  (`{{name}}` sanitized, `{{date}}`, `{{next:N}}` sequence) — refuses unknown
  kinds, existing targets, invalid names. No hooks, no git ops.
- **`adr` kind self-adopted**: `scaffold adr <slug>` →
  `.workflows/decisions/DEC-00N-<slug>.md` from `templates/ADR.md`.
- **profile-lint validates kinds**: template exists, target carries `{{name}}`.

## 2026-10-29 — v0.12.8: resume digest — mechanical restart (plan 20261026-042)

- **`scripts/resume-digest.sh`**: read-only 7-section restart digest — plan
  status, dispatcher context, LOG tail, budget, dirty paths, gates snapshot
  (from `.workflows/profile.json`), recent commits. First profile consumer;
  missing profile degrades to defaults + a note line.
- **`/resume`**: 9-line thin trigger — run the digest, act per house rules.
- **agents-lint no-arg default** (`AGENTS.md`) — profile gates[] stay arg-free;
  README `/resume` row; `/init` handoff names the restart command.

## 2026-10-29 — v0.12.7: project profile — machine-readable project facts (plan 20261026-041)

- **`.workflows/profile.json`** (tracked): commands · pointers · tree domains ·
  gates · scaffold kinds · meta stamps — the project's facts in machine form.
- **`profile-lint.sh`**: schema, path existence, command resolvability, gate
  names, stamp budget — check-drift section 9 enforces it repo-wide.
- **`/init` generates it**: greenfield fills from the interview; brownfield
  `--adopt` derives from build manifests, owner-corrected; a lint failure
  blocks the handoff. Consumers (resume, scaffolds, context packs) migrate
  in later plans.

## 2026-10-29 — v0.12.6: agents-doctrine — AGENTS.md core + pointers + lint (plan 20261026-040)

- **`templates/AGENTS.md` restructured**: CORE (binding behavior — containment,
  commit discipline, refactor-first, TDD, subtract-before-add, root causes,
  docs discipline) + POINTERS (greppable one-liners, `<placeholder>` for init)
  + PROJECT. Budget ≤ 60 lines.
- **`agents-lint.sh`**: pointers resolve, CORE present, budget, no plan-ID
  history refs, no nested AGENTS.md pointers, no unfilled placeholders —
  wired into check-drift and into `/init`'s handoff (a lint failure blocks it).
- **Repo self-migration**: this repo's AGENTS.md carries the new structure.

## 2026-10-29 — v0.12.5: cc-contract criterion + seam-only discipline (plan 20261026-039)

- **Placement criterion** in the contract template: a Decision that states a
  code-local invariant adds a worker criterion — place
  `@cc [label:<seam>,adr:DEC-xxx]` at the implementation point.
- **Seam-only discipline** in the docs canon: @cc at new seams at write time +
  by drift; never per-file or folder-tree sweeps (plan-012 rejection recorded).

## 2026-10-26 — v0.12.4: review-mirror — /review SKILL extraction (plan 20261026-038)

- **`/review` SKILL extraction**: the 195-line prompt is now a 7-line thin entry;
  the full flow (Stage 0 risk-scoping → Stage 1 mechanical → Stage 2 adversarial +
  quality → Stage 3 SHIP with the archive gate) lives in `skills/review/SKILL.md`.
- **Wiring-test re-points**: 5 tests read the SKILL (the surface where the content
  lives) — plan-037 precedent, amendment A on record.

## 2026-10-26 — v0.12.3: plan-thinner — /plan SKILL as sole flow authority (plan 20261026-037)

- The /plan flow lives in `skills/plan/SKILL.md` only: the judge pre-flight steps
  and the PROPOSAL-FORMAT pointer moved from the prompt into the SKILL's Phase 5
  and drafting sections. `prompts/plan.md` is a 7-line thin entry
  (pointer + load-the-SKILL). No behavior change — steps, order, gates identical.

## 2026-10-26 — v0.12.2: next-thinner — dispatcher as an extension tool (plan 20261026-036)

- **`dispatch_next` tool**: registered, model-callable — the extension reads plan,
  registry, and reviews itself and returns the binding task/pack/gateCommands.
  The manual registry-map build and the inline `bun -e` script are gone from the prompts.
- **Verdict automation**: a FINAL verdict write auto-records proof-ledger + run-journal
  (deduped per task:round) — the record steps left the prompts.
- **Wave-settle compaction in-extension**: the wave's last verdict triggers the judge
  and injects the fixed-size table (64-cap split; `JUDGE SKIPPED` ⇒ per-child fallback).
- **Thin prompts**: `/next` 103→45 lines, `/auto-next` 89→45; selection/registry/record
  prose removed; exceptions only.
- **Stub retirement**: `/scout` and `/integrate` removal stubs deleted; `/plan` skill
  routes recon to `/explore`; README rows cleaned.

# Changelog

## 2026-10-26 — v0.12.1: intent tier (plan 20261026-033)

- **Tier question**: `classify` asks kind + tier (problem | solution | procedure) in one judge call — parallel System One questions, no extra request. Trail and stdout carry tier + tierConfidence.
- **tierRoute**: problem → idea, solution → plan, procedure → add. Hook suggestions carry `tier=`; an `answer` route (unrelated to the live plan) appends the entry-command suggestion.
- **/add three-bin intake**: problem → /idea (divergent → /brainstorm); solution → /plan; procedure → mini-recon + contract. The /plan interview opens with the tier question when intake is ambiguous.
- **Origin**: why/what/how tiers of thinking (stuwe.dev) — working name: intent tier.
- **Gates at SHIP**: bun test full green, guard 3/3, golden 12/12, settle judge live.

# Changelog

## 2026-10-26 — v0.12.0: format chooser (plan 20261026-032)

- **Chooser**: `scripts/format-chooser.mjs choose --for <boundary> --content-file <file>` — two advisory questions, one judge call: artifact form (none/table/mermaid/html, none = correct default) and diagram family (semantic-pattern groups → diagram-design 45-type guide). Closed boundary set: closeout · plan-approval · challenge · brainstorm-graduation. Fail-open to prose; verdicts audited; overrule needs a stated reason.
- **Wiring**: review Stage 3 (close-out), plan Phase 4 (approval ask), challenge Phase 5, brainstorm graduation.
- **Markmap retired**: the /brainstorm ledger stays markdown; concept views generate at graduation via the chooser + diagram-design. No markmap tooling rules remain.
- **DEC-005**: prose rung 1 default; artifacts are generated views, never gates; chooser verdicts audited.
- **Queue**: E (anews pack) cancelled by owner; queue empty — a valid state.
- **Gates at SHIP**: bun test full green, guard 2/2, golden 12/12 (new advisory-degrade case), settle judge live.

# Changelog

## 2026-10-26 — v0.11.2: lessons in /plan + /challenge (plan 20261026-031)

- **/plan Phase 1** reads the lessons ledger (`lessons.mjs list`) before decomposition; the draft cites applied lesson ids in Execution Notes; active lessons are not re-litigated without a recorded revisit-reason.
- **/challenge Phase 1** adds the contradiction check: a plan contradicting an active lesson without a revisit-reason is a finding.
- **Provenance trust filter**: from_untrusted informs; verified blocks; failed warns.
- **Queue hygiene**: D dropped; E (anews pack) remains the explicit-owner-decision row.
- **Gates at SHIP**: bun test 200/200, guard 2/2, golden 11/11, settle judge live.

# Changelog

## 2026-10-26 — v0.11.1: intent-guard suggestion hook (plan 20261026-030)

- **classify is systemone-native**: one `kind` choice question; confidence and probabilities ride the choice answer. The number-schema confidence question is gone (the typesafe backend rejects number schemas — live calls would have skipped).
- **Suggest-only hook**: `before_agent_start` fires on user prompts (not `/commands`) under a live plan with tasks; amend/answer/ask routes inject a routing line, proceed and judge-unavailable stay silent. Never blocks, never rewrites the prompt, fails open.
- **Trail**: every hook verdict appends to `.workflows/intent/trail.jsonl` with probabilities.
- **Queue hygiene**: shipped C row dropped; D (lessons consumption) is next.
- **Gates at SHIP**: bun test 200/200, guard 3/3, golden eval 11/11 (0 flips), drift + docs-lint CLEAN, settle judge live.

# Changelog

## 2026-10-26 — v0.11.0: judge → typesafe + decision brief (plan 20261025-029)

- **Judge backend**: `scripts/judge.mjs` now speaks typesafe System One (`/v1/systemone`, `jev-latest`). yes/no schemas → noul, option schemas → choice; verdict rows carry `confidence` and `probabilities`. Key chain: `TYPESAFE_API_KEY` env → `~/.pi/agent/auth.json` `.typesafe.key`. typellm endpoint and env are gone. `ask()` signature unchanged — all importers untouched.
- **Audit**: systemone endpoint, model, and token usage recorded per run.
- **Decision brief**: `.workflows/queue.json` (rows: option, what, effort, risk, unblocks, recommend); `closeout.mjs` renders the `### Next moves` table from it — never from model memory. Fifth settle question `decision_brief_present` checks the columns. Queue seeded with C (intent-guard hook), D (lessons consumption), E (anews pack).
- **DEC-004**: judge backend is typesafe System One; DEC-001 (single client) unchanged.
- **Gates at SHIP**: bun test 193/193, guard 3/3, golden eval 11/11 (0 flips), drift + docs-lint CLEAN.

# Changelog

## 2026-10-25 — v0.10.2: close-out + settle judge (plan 20261025-028)

- **Close-out**: `scripts/closeout.mjs report --plan <file> [--diagram]` — fixed sections Shipped · Deviations · Discoveries · Deferred · Watch, gathered from plan Execution Notes markers (`DEVIATION:` / `DISCOVERY:` / `DEFERRED:`, implications mandatory), run journal, proofs, lessons, golden count. Optional mermaid plan-vs-actual.
- **Settle judge**: `closeout.mjs judge` — one advisory verify-question call (deviations complete · implications stated · deferrals named · watch present) through `scripts/judge.mjs ask`; skipped judge prints loud; exit 0 always.
- **Wiring**: `/review` Stage 3 — generate, judge, render in the chat; owner acks before the next task.
- **Gates at SHIP**: bun test 184/184, guard 2/2, golden eval 11/11 (0 flips), drift + docs-lint CLEAN.

# Changelog

## 2026-10-25 — v0.10.1: decision index + revisit triggers (plan 20261025-027)

- **Decision records**: `.workflows/decisions/DEC-NNN-<slug>.md` — rule, scope, decided-by plan, revisit-when condition; one binding sentence each, no context essays (the plan link is the context).
- **INDEX.md generated**: `scripts/decisions.mjs index` regenerates; `check` fails on index drift, malformed records, unresolved `adr: DEC-NNN` references in the live plan, or superseded records pointing at missing successors.
- **Wiring**: SHIP Stage 3 runs the check; the plan skill documents recording standing decisions; supersede links the successor with a reason.
- **Seeded**: DEC-001 single judge client · DEC-002 flows compile onto resolveNext · DEC-003 tdd-gate as the test-quality gate.
- **Gates at SHIP**: bun test 183/183, guard 2/2, golden eval 11/11 (0 flips), drift + docs-lint CLEAN.

# Changelog

## 2026-10-25 — v0.10.0: lessons ledger (plan 20261025-026)

- **Ledger**: `.workflows/lessons/lessons.jsonl` — append-only lesson + transition records (`scripts/lessons.mjs`).
- **Distill**: at SHIP, `/review` Stage 3 distills the archived bundle into per-task lessons; idempotent per (planId, taskId); `provenance` computed from `proofs.jsonl` (`verified` / `from_untrusted`), never claimed.
- **Transitions**: `set --id --to --reason` — refused without a recorded reason; original lessons stay in the file, current status = last transition.
- **Query**: `list --status/--tag/--text` over current-status lessons.
- **Docs**: README Lessons ledger section; review Stage 3 distill line.
- **Gates at SHIP**: bun test 179/179, guard 2/2, golden eval 11/11 (0 flips), drift + docs-lint CLEAN.

# Changelog

## 2026-10-25 — v0.9.3: proof ledger (plan 20261025-025)

- **Proofs**: `.workflows/proofs/proofs.jsonl` — per-task `{command, exit, outputHash, specHash?}` via `scripts/proof-ledger.mjs record`; a failing verifier still records (exit code is data).
- **Drift check**: `verify --plan --task` re-runs the last recorded command and compares exit + output hash; mismatch exits 1 with both hashes.
- **Unified evidence**: `collect --plan` merges the run journal, review verdicts (`ok:true` presence), and proof counts into `.workflows/proofs/evidence-<plan>.json`; dispatched tasks with neither `done` nor a proof are flagged `missing-evidence`. Judge audit + intent trail referenced by path.
- **Wiring**: `/next` + `/auto-next` record proofs after verdict persistence; SHIP reads the evidence file.
- **Gates at SHIP**: bun test 172/172, guard 3/3, golden eval 11/11 (0 flips), drift + docs-lint CLEAN.

# Changelog

## 2026-10-25 — v0.9.2: budget + journal (plan 20261025-024)

- **Run journal**: `.workflows/journal.jsonl` — append-only `{ts, planId, taskId, event, cost, note}` with events `dispatched | done | failed | blocked | budget-exhausted`; owned by `scripts/run-journal.mjs` (`record` / `check` / `resume`).
- **Budget**: `.workflows/budget.json` (`{max_tasks, max_cost_usd}`, optional) — `/auto-next` runs `check` before each dispatcher re-run; exhaustion records `budget-exhausted`, prints done-vs-remaining + resume command, and stops (a stop, not a failure). Raising the budget is the owner's edit.
- **Resume**: mechanical — `resume --plan <id>` reports done / failed / open dispatches with budget headroom from the journal alone.
- **Wiring**: `/auto-next` Budget + journal protocol block; `/next` record protocol. Engine (`resolveNext`) unchanged.
- **Gates at SHIP**: bun test 164/164, guard 2/2, golden eval 11/11 (0 flips), drift + docs-lint CLEAN.

# Changelog

## 2026-10-25 — v0.9.1: decision steps + intent guard (plan 20261025-023)

- **Flow decision steps**: `kind: "decision"` — one calibrated call through `scripts/judge.mjs ask` (the single judge client); typed answers recorded in the run report and flow state; `assert` on `equals` / `in` / `min_confidence`; unavailable judge = loud `skipped`, unmet assert = `fail`.
- **Intent guard**: `scripts/intent-guard.mjs --query "..."` classifies a query against the live plan (proceed / amend / answer / ask / ask-human); fail-open; thresholds are config (`--threshold`, default 0.85); every verdict appends to `.workflows/intent/trail.jsonl`.
- **Docs**: flows skill + README paragraphs (gates named); example `.workflows/flows/decision-demo.json`.
- **Deferred (D5)**: extension hook (`before_agent_start`) until routing is trusted.
- **Gates at SHIP**: bun test 156/156, guard 3/3, golden eval 11/11 (0 flips), drift + docs-lint CLEAN.

# Changelog

## 2026-10-25 — v0.9.0: flows IR — declarative flows on resolveNext (plan 20261025-022)

- **Format**: `.workflows/flows/<slug>.json` — steps (`task` | `gate` | `transform`), waves, `depends_on`; validated before run with typed blocked codes (`cycle`, `missing-ref`, `bad-dep-wave`, `empty-wave`, `dup-id`, `self-edge`, `unknown-kind`, `schema-invalid`).
- **Runner (control plane)**: `scripts/flow-run.mjs` compiles flows onto the real `resolveNext` (via the bun probe), writes per-task dispatch packs for `/next`, executes gate steps at wave boundaries; `--dry-run` prints gates without running them.
- **Gates**: flow gate names resolve to the repo's existing command sets — `contract` (agent-spec guard), `test-quality` (tdd-gate gaming), `review` (check-drift + docs-lint); absent toolchain = loud `skipped`, never a pass.
- **Docs**: `skills/flows/SKILL.md`; README Flows section (names the validating gate); examples `two-phase-tdd` and `docs-ship`.
- **Gates at SHIP**: bun test 152/152, guard 4/4, golden eval 11/11 (0 flips), drift + docs-lint CLEAN.

# Changelog

## 2026-10-25 — v0.8.5: eval doctrine — golden set + flip-watching (plan 20261025-021)

- **Runner**: `scripts/eval-golden.mjs` (zero deps, deterministic — no live model calls) + `scripts/eval-dispatch-probe.ts`: dispatcher cases execute the real `resolveNext` through a bun probe; gate / degradation / archive / docs kinds replay recorded outputs.
- **Run-twice rule**: every case runs twice; only stable outcomes count — disagreement is `flaky`, never a verdict.
- **Flip-watching, fail-closed**: SHIP Layer 5 (prompts/review.md Stage 1) diffs against `.workflows/evals/baseline.jsonl`; stable pass→fail blocks SHIP unless owner-annotated (`--accept-flip <id>`); fail→pass is recorded as fixed; missing baseline warns, writes, proceeds once.
- **Golden set v1**: 11 cases from shipped evidence — 4 dispatcher (wave order, deps-unsatisfied, stale-status, missing-spec), 3 gate replays (lifecycle, gaming, drift), 2 degradation (JUDGE SKIPPED marker, advisory mode), 2 archive/docs (plan-id + changelog mention, stamp expiry).
- **Docs**: README gains the Eval Doctrine section (names the SHIP gate); drift + archive gates stay clean.

## 2026-10-25 — v0.8.4: casual intake — typed candidate requirements (plan 20261025-019)

- **Intake emitter**: `/idea` and `/brainstorm` gain one intake step — candidate
  requirement blocks emitted to `.workflows/intake/<date>-<slug>.md` in the fork's
  marked-block format (`<!-- agent-spec:requirement id title tags source -->`).
- **Check-first, human-gated**: verify = `agent-spec requirements import --from <file>
  --check --out <rendered-dir>` (drift-gate semantics: byte-exact render round-trip).
  The real import runs ONLY on explicit human approval of specific blocks; rejected
  blocks stay annotated `rejected: <reason>` in the intake file.
- **Governance unchanged**: post-import transitions remain the fork's explicit human
  commands; pi-workflows dogfoods `--out .workflows/requirements/`.

## 2026-10-25 — v0.8.3: docs governance — doc-drift gate + proposal template + archive gate (plan 20261025-018)

- **Doc-drift gate**: docs-lint gains stamp enforcement (generated docs declare
  `generated_by`/`generated_at`/`stale_after`; expired = finding) and claim-to-gate
  scanning (imperative claims in AGENTS.md + docs/** must name their gate).
  First live run caught 3 real canon findings — fixed in this release.
- **Proposal template**: `templates/PROPOSAL-FORMAT.md` — mandatory Refactor
  assessment (verdict enum: clean-slate | extend | refactor-first; mid-plan overlap
  blocks to human) + Docs impact declaration.
- **Archive gate**: `scripts/check-archive.sh` — SHIP refuses when declared docs are
  missing or CHANGELOG lacks the plan ID; wired into the SHIP step.
- **Optional pre-push hook**: `scripts/install-git-hooks.sh`.

## 2026-10-25 — v0.8.2: judge layer — contract pre-flight + verdict compaction (plan 20261025-017)

- **Judge client**: `scripts/judge.mjs` — TypeLLM `/v1/generate` client (fetch, zero deps):
  JSON-schema question sets, 64-question cap enforced locally, JSONL audit per run,
  `TYPEDLLM_API_KEY`/`TYPEDLLM_BASE_URL` env config, 30 s timeout.
- **NO-JUDGE degradation as the tested default**: missing key or unreachable endpoint ⇒
  exit 0 + `JUDGE SKIPPED (<reason>)` + skipped audit entry — the gate order (key check
  before input validation) is regression-tested.
- **Contract pre-flight (item 4)**: after Phase 5 contract generation, one judge call per
  contract flags `criterion_testable`, `boundary_complete`, `ambiguity`,
  `missing_scenarios`, `second_path_violation` — findings feed drafter fix rounds before
  the approval ask. Flag-only: the judge never passes a contract; agent-spec lint stays
  mechanical authority; the human approval gate is unchanged.
- **Wave-settle compaction (item 7)**: one judge call per wave settle (≤64 questions,
  split on overflow) prints a fixed-size verdict table into leader context; failed tasks
  get triage questions; `JUDGE SKIPPED` ⇒ per-child summaries.
- **Doctrine**: judges flag and route, never pass or fail; low-confidence verdicts
  escalate; `JUDGE SKIPPED` is a documented gap, not a pass.

## 2026-10-25 — v0.8.1: toolchain upgrade — verifier port, guard scoping, lint parser fix (plan 20261025-016)

- **agent-spec 1.5.0 (fork)**: lifecycle now binds Node/`.test.ts` scenarios (bun-preferred
  runner, selector binding, Skip-with-reason when no runner) — the Skip-only accepted
  limitation on TS repos is closed; `guard --spec <file>` single-spec mode added
  (per-task scoping replaces whole-spec-dir scans).
- **tdd-guard 0.1.1**: acorn parse failures fall back to `@babel/parser` errorRecovery
  (pi-workflows corpus: 0 blocks → 97 blocks, 0 findings — non-vacuous); per-class
  regression fixtures for the 4 false-positive classes.
- **pi-workflows**: canonical verify invocations carry `--tests <dir>`; install upgraded.

## 2026-10-25 — v0.8.0: dispatch + gate mechanics (plan 20261025-015)

- **Dispatcher**: `resolveNext()` — deterministic task selection from `.workflows/plan.md`
  (statuses, Wave, Depends On, `tdd:` flag, tiers); blocked codes for stale status,
  unsatisfied deps, missing spec; fixture-asserted in `bun test`. `/next` and `/auto-next`
  are thin triggers — the model handles exceptions only.
- **Cache-affinity ordering**: within-wave dispatch sorts by (model, thinking, role);
  pack layout is prefix-stable (shared GUARD/provenance/env first, per-task divergence last);
  same-model launches ramp. Correct by construction; measured via the new ledger column.
- **Ledger cache fields**: `dispatch-ledger.mjs` records `cacheReadTokens`/`cacheCreationTokens`
  (null-safe, snake/camel tolerant); `report` gains a `cache%` column (`n/a` without data).
- **Auto-gate hook**: write-time enforcement — edit/write of Allowed-Changes files inside a
  live plan runs Layer 1 (agent-spec checks: contract, lifecycle, guard) then Layer 2
  (test-quality checks: tdd-gate gaming/drift); violation blocks the write with the failing
  layer + command + findings. Skip-only verifier results are an accepted limitation
  (proceed + note); toolchain absent ⇒ deduped advisory, write proceeds; docs-only `.md`
  writes are exempt; inert without a live plan.
  Gate naming: the auto-gate hook runs Layer 1 (agent-spec checks: contract,
  lifecycle, guard) then Layer 2 (test-quality checks: tdd-gate gaming/drift)
  at write time.

## 2026-10-24 — v0.7.0: tdd-gate as the build-task test-quality gate (plan 20260924-013)

From plan 20260924-013 (5 tasks, all verdict-gated; contract files reformatted to the
agent-spec 1.4 task format — front matter required, no H1):

- **Layer 2 (test-quality) verdict**: `tdd-gate` is the gate for build tasks; `tdd-guard`
  demoted to brownfield `/fix` + `/refactor` (deterministic pre-filter, never a gate).
- **Tester role** (`agents/tester.md`, registered): writes only failing tests with exact
  `Test:` names — RED-for-new-selectors is the success signal.
- **Two-phase `tdd task` shape** (agents/dispatch-shapes.md): tester Wave A → orchestrator
  `tdd-gate coverage --spec ... --tests <dir>` gate → merge → Wave B worker + reviewer
  (Layer 2 = `tdd-gate gaming --diff` + `drift --spec`; blame rides fix rounds).
- **plan**: `tdd:` task flag routes flagged build tasks to the tester shape; spec-drafter
  `Test:`-selector rule restated.
- **Extension**: supersede advisory names `owner:` sign-off targets from `@cc` metadata
  (generic human-gate line when absent); Jev probability-routing seam removed
  (`supersedeAdvisoryLine` export + threshold logic deleted); static advisory only.
- **pi-typesafe de-stacked**: quality-reviewer Check #5 → contract-relevance check;
  README optional-deps entry marked removed.
- **Known toolchain limits (backlog item 11)**: agent-spec fork lacks a Node/`.test.ts`
  lifecycle verifier (lifecycle = accepted skip on bun repos); guard needs per-spec-dir
  scoping; tdd-guard v0.1.0 lint parser false positives (delta rule applied: base 25 → 22).

# Changelog

## 2026-09-20 — v0.6.1: Phase-5 selector lint (Layer A) + spec-sanity trust test NO-GO

From plan 20260920-011 (proposal: spec-sanity pre-pass, approved with
recommendations; two layers, the Jev layer explicitly trust-gated before wiring):

- **Layer A (shipped)**: `scripts/check-spec-selectors.sh` — parse-only syntax
  lint for `.spec` `Test:` selectors (`bash -n` + grep-flag sanity; file:line
  findings; never executes selector text — it describes post-work state).
  Fixture-tested (good + bad with 3 defect classes); wired into plan Phase 5
  after `agent-spec parse`, findings fix-or-justify before the approval gate.
- **Layer B (NO-GO — the trust gate worked)**: Jev spec-sanity pre-pass
  trust-tested on 19 fragments (T5 pre-amendment negatives, live-verified
  failing, + 17 shipped-spec positives): `selectors_runnable` scored 21.1%
  agreement and **false-passed both negatives** — the T5 defect class is
  repo-dependent (window-vs-content-position, count-vs-occurrences), invisible
  from spec text alone; Jev's hedging was correct behavior to under-supplied
  state. Not wired; T3 dropped per the plan's NO-GO path. Useful signal kept
  on file: `boundaries_specific` 89.5%/0 false-flags (blocked only by
  parenthetical-annotation ambiguity — writing-rule candidate); prose-selector
  detection works. Redesign candidates: state enrichment via mechanical
  harvests (Layer-A script is the seam), boundary-annotation writing rule,
  false-case corpus before retry.
- **Also**: spike-artifact recovery chain proven (worktree pruned pre-copy →
  reconstructed from session JSONL + corpus; negatives rebuilt verbatim and
  live-verified rc=1); merge.py display bug caught by confusion-table
  cross-check (table authoritative over summary).

## 2026-09-19 — v0.6.0: code-contracts durable rules layer (@cc + CONTRACTS + advisory Jev)

From the approved proposal `.workflows/20260919-code-contracts-durable-rules.md`
(scope (b)) — durable rules get a home that outlives every plan, as an ADD
layer (`.spec` executable gates stay the only task-done authority). The
standalone Jev-gates proposal is superseded; Jev usage flows through this
layer, advisory-first:

- **cc-check tooling (pinned 0.2.0)**: `cc-check format` joins the reviewer
  Layer 3 pipeline (pass/fail/skipped, skip-when-absent); `cc-check list`
  rides dispatch packs — mechanically exact, replacing the hand-written
  ADR-slices summary (now fallback-only).
- **Dogfood**: repo-root `CONTRACTS` (4 doctrine rules: role-substitution,
  reviewer-no-judgment, verdict-gating, watchdog-remind-once) + `@cc`
  contracts on extension seams (role-body, hygiene-drift-counting).
- **Worker rule**: public seams created/changed in Allowed Changes carry
  `@cc` invariants (doc-comment grammar, `label:`/optional `adr:`
  attributes); durable invariants only — per-task ephemera stays in `.spec`.
- **Contract format**: optional `## Applicable contracts` section
  (machine-generated IDs, references-never-restates; Boundaries stays the
  only boundary authority) + plan-skill Phase 5 wiring.
- **Jev trust test (prototype, GO advisory-only)**: 43/43 replay questions,
  100% agreement, 0 FP/FN, both discriminating cases caught (supersedes
  0.92 / contradicts 0.99); honest caveats on record (corpus skew,
  post-hoc-summary circularity, calibration uninformative) — thresholds
  carried UNTESTED (noul 0.85 / choice 0.90), gating forbidden until
  real-diff advisory evidence.
- **Advisory Jev step** in quality-reviewer (batched typesafe_evaluate,
  skip-when-absent, never gates) + **supersede watchdog** in the extension
  (mechanical trigger: adr:-attributed file touched / Decisions changed
  with no new ADR → one advisory line; pure-mechanical, Jev probability
  stays orchestrator-side). Both are **optional**: they need the
  pi-typesafe extension enabled in the orchestrating session
  (`/typesafe enable`; headless `PI_TYPESAFE_ENABLED=1` +
  `TYPESAFE_API_KEY`) — without it the step skips and the watchdog emits
  its static line; pi-workflows itself has no hard Jev dependency.
- **Also**: registry standard/scout slots alias-pinned to
  `openrouter/~deepseek/deepseek-flash-latest`; thinking-map precedence
  fixed (live-observed > vendor data); whole-plan quality gate caught 3
  cross-merge seam breaks (invalid @cc example form; nonexistent
  directory concept in skip condition; shell-interpolated filenames →
  spawnSync arg arrays).

## 2026-09-15 — dispatch hygiene: ADR slices, rulings registry, spec parse-lint, model-shape spikes

From the plan-040 post-mortem (six of eight review rounds were
orchestrator-contract defects; the architecture pivot retired 2,200 lines
after a text-only approval gate):

- **dispatch-shapes.md**: ADR slices ride context packs (2-3 line summaries
  for ADR-governed seams — the T7 content/-candidate failure); USER RULINGS
  quoted verbatim in packs (paraphrase drift = wrong-shaped waves).
- **plan SKILL.md**: rulings registry discipline (CONTEXT.md `## Rulings`,
  verbatim human decisions; specs + packs quote, never re-summarize);
  spec parse-lint as a mechanical Phase 5 check (agent-spec parse before
  any dispatch — the eight-unparseable-specs tax); model-shape spike rule
  (data/UX-model cores get a human-looked-at W1 spike before parallel
  waves — approval gates read text, humans approve what they can SEE).

## 2026-09-08 — subagent economics: context packs, verify lines, fix-round salvage, stall detection

From the session-ledger economics review (74% of plan-034 child wall-clock was
two stalls — a 141.8-min hang + 31.6-min take-over; the Sept-1 plan averaged
~52 min/task with 10-dispatch fix chains). Implemented in role files:

- **dispatch-shapes.md**: context pack slot (files/seam/env/dead ends) +
  `Verify:` line in worker, fix-round, and wave dispatches; fix rounds
  prepend the salvage (prior worker report verbatim); delta re-reviews
  verify `git diff <roundN-1>..<roundN>`, not the whole surface cold.
- **execution-doctrine.md**: quality-reviewer gate is now a DISJUNCTION
  (diff >~300 lines OR risk-class OR flagged concerns — the tag alone
  filtered almost nothing); ROUTE:inline/worker decided at plan time via
  the open-endedness checklist; new §Stall detection (explicit
  maxRuntimeMs per task, 10-min turn-gap check, one steer then
  abort+salvage, hang-vs-thrash logging).
- **reviewer.md**: verify-line contract — execute the spec's literal
  `verify:` line, never re-derive the toolchain (kills the npm-in-Deno
  false-fail trap).
- **worker.md**: context pack first — it replaces grep-based rediscovery,
  not the spec; trust the disk over the pack and note the drift.

## v0.5.8 (2026-08-30)

### Docs sync — pi-core-subagent 1.3.51 (patch removed; doctrine, shapes, templates updated)

- **Removed the in-place patch** (`.workflows/patches/pi-core-subagent-1.3.28|1.3.30`).
  The tool-precedence bug we patched — explicit `tools:`/`write:` overridden by an
  ambient agent-file match, `write:true` downgraded to read-only — shipped upstream
  in `@arhen/pi-core-subagent@1.3.49` (issue #3) and is verified in the live 1.3.51
  install: explicit tools win, `write:true` no longer downgraded, and the override
  surfaces as a task `toolsNote`. No re-apply step remains after `pi update --extensions`.
- **Swept the stale `background:` param** from every dispatch template
  (`agents/`, `skills/`, `prompts/`). Blocking mode was removed upstream in 1.3.26 —
  `background: false` → `autoAwait: true`; the lone `background: true` (auto-next)
  dropped (background is the default). Templates now match the engine.
- **Shape/doctrine updates for 1.3.51 behavior**:
  - Single-mode-only fields (`write`, `model`, `thinking`, `tools`) beside `tasks:[...]`
    are now **refused with the fix named** (was: silently dropped to read-only) —
    `dispatch-shapes.md` documents per-task placement.
  - Runtime ceiling: 1 h default, 6 h with `/subagents auto-limit off` (was
    user-disablable) — long waves set `maxRuntimeMs`; killed-child output is salvaged.
  - Chained write tasks stack on the upstream branch (B sees A's edits; merges
    order-independent); sibling write-branch overlaps raise `CONFLICT RISK`.
  - README requirement floor `>= 0.1` → `>= 1.3.49`.
- Upstream-only fixes noted for the record (no doc surface): OS boot-id (NTP-safe
  worktree markers), persist write-then-rename, git stderr no longer leaking into the TUI.

## v0.5.7 (2026-08-22)

### Added — docs round: herdr note, needs-race recovery, spikes formalized, ship end-state check

- **README (herdr, optional)**: Agents section now states the default — subagents always run
  in-process via pi-core-subagent, no extra tooling — and the option: with herdr, a wave can be
  delegated to a child pi session in its own tab so the parent pays only 5-line summaries.
  herdr is never required. (User-facing only; nothing about our internal subagent patching.)
- **Failed-dependency recovery (needs-race) documented** (dispatch-shapes.md): a failed/stalled
  task auto-aborts every `needs:` dependent including reviewers — an aborted reviewer is NOT a
  verdict; recovery = fix the task, re-dispatch the gate fresh (reviews on-disk truth, so a
  re-run needs no memory of the aborted round). Hit live in plan 009 (T4 stall → reviewer skip).
- **Spikes formalized** (explore skill + README): `/explore` prototypes live in
  `.workflows/spikes/<slug>/` — poc + sample.md + VERDICT.md (GO/NO-GO + evidence table);
  a spike without VERDICT.md is unfinished. Standardizes the convention used in MorphEditor
  (settings-as-markdown, shell-block) into the package.
- **Ship ritual end-state check** (execution-doctrine.md): at SHIP the `.workflows/` top level
  must contain only durable items — leftover plan.md / plan-draft-*.md / populated reviews/ is
  a hygiene violation, swept into the plan's archive bundle before the ship commit. Closes the
  gap that left 008's plan.md un-archived until user-caught.

## v0.5.6 (2026-08-22)

### Added — pi-core-subagent 1.3.30 integration: worktree-native doctrine + live-verified (plan 20260822-009)

The extension update (1.3.30) wiped our in-place patch and shipped mandatory worktree isolation
for write agents (no opt-out). Scout found SIX of our surfaces wrong or broken under it (every
write-task GUARD would fail in a worktree; the tripwire would false-ALARM on every legitimate
worktree task; registry claimed "no worktrees"; shapes carried 8x removed `background:false`;
doctrine said waves "share one worktree"; our patch + both upstream findings un-fixed).

- **Doctrine now worktree-native** (T1-T3): GUARD accepts `<repo>/.git/subagents/**` (wrong-repo
  still blocks); registry isolation section rewritten (branch `subagents/<run>/<task>`,
  extension auto-commit + branch/diffstat, leader `merge --no-ff`; disjoint-Allowed re-labeled
  merge-cleanliness); tripwire accepts branch evidence — **HARD INVARIANT: empty-diff branch +
  claimed done still ALARMs** (phantom detection never weakens; selftest 9/9 incl. 4 new
  worktree fixtures); shapes on `autoAwait:true` + branch-diff review + wave merge step.
- **Patch re-applied to 1.3.30** (T4, orchestrator-inline after worker stall): precedence fix
  only — explicit `input.tools` wins; `write:true` never downgraded by a read-only agent file.
  Artifacts + upstream issue draft (both findings, 006/008 evidence chain):
  `.workflows/patches/pi-core-subagent-1.3.30/` (NOT submitted — user's call).
- **T5 live-fire PASS** (fresh herdr process, disk 1.3.30): a real write worker ran in a REAL
  worktree, extension auto-committed (`fbf2d6e`), branch+diffstat reported, GUARD passed
  in-worktree, branch-aware tripwire passed rc0 on its FIRST real branch, `merge --no-ff` landed
  the line (`be1f69f`), cleanup clean. Evidence: `.workflows/scout/009-live-verify.md`.
- Pipeline round-4 dogfood: the adversarial self-pass caught the rule-maker's own disjoint
  violation (T1/T2 both claimed dispatch-shapes.md); THIRD subagent failure class recorded
  (recurring token-level write corruption — spec rewritten inline; taxonomy: length-death,
  thinking-reject, write-corruption, stall); failed-dependency aborts skip downstream reviewers
  (needs-race) — re-dispatch is the recovery; reviewer rounds work: round-1 caught a real defect
  (canonical upstream URL is the pi-extensions monorepo) despite a bash-less dispatch, round-2
  (bash-capable) gated 4/4 after the fix set.

## v0.5.5 (2026-08-22)

### Added — wave-orchestrator re-spike: GO (plan 20260822-008) + spec git-dirty whitelist (landed by the wave itself)

The 006 NO-GO re-tested at production shape after the depth-2 fix: a herdr-hosted child pi ran
ONE multi-task wave — 2 parallel Tier-A workers (disjoint Allowed) + a reviewer on `needs:` edges,
ALL in-child — landing two REAL production edits (no manufactured work):

- **Verdict: GO** (`.workflows/scout/008-wave-respike-verdict.md`, T5 depth-1 gated, 17/17 after
  a narrow round-2 artifact fix): every wave task executed real tools (6/11/5 toolCalls,
  session-JSONL-sourced — the 006 zero-tool gap stays closed at wave scale); reviewer-in-child
  works; failure path none; **~100:1 context compression holds at wave scale** ($0.0157/wave,
  parent paid ~1.2KB of a 124KB wave).
- **Spec git-dirty whitelist** (the wave's real work, twice-flagged ledger item): task-scoped
  git-dirty criteria must whitelist pre-dispatch files (`M .workflows/LOG.md`, `M .workflows/
  plan.md`, the plan's own `?? .workflows/specs/*.spec`) — in BOTH rule sources: `skills/plan/
  SKILL.md` fan-out rule + `templates/CONTRACT-FORMAT.md` (drives future spec-drafter output).
- Pipeline round-3 dogfood: draft + spec + wave all first-try (no length-deaths); spec-drafter
  self-caught 2 literal bugs; T5 caught the metrics-literal gap the child and parent both missed
  — case-exact REQUIRED-LITERALS now proven to need exactly one reviewer pass to enforce.

Upstream note: pi-core-subagent v1.3.30 released mid-spike (worktree isolation for write agents
+ trust-boundary file-tools intersection). Evaluation + tripwire/dispatch-shapes integration is
the next plan; two of our findings remain un-fixed upstream (explicit input.tools still narrowed
by ambient file match; read-only file + write:true still silently drops edit/write) — issue-ready.

---

## v0.5.4 (2026-08-22)

### Added — herdr wave-orchestrator spike (verdict: NO-GO, successful spike) + two dogfood hardenings (plan 20260822-006)

First plan run end-to-end through the v0.5.3 delegated drafting pipeline (scout facts → strong-model draft → adversarial pass → spec-drafter fan-out → human gate). The spike asked: can a per-wave orchestrator pi session in its own herdr tab run waves via in-process children so the parent pays summaries only?

- **Spike verdict: NO-GO** (`.workflows/scout/006-wave-orchestrator-verdict.md`) — harness and economics PROVEN (TUI child in own workspace, lifecycle-tracked, ground-truth verification, ~**100:1 context compression** for $0.028; print-mode children invisible to herdr — `herdr-agent-state.ts:228`), but **depth-2 dispatch is systematically broken**: child→grandchild workers executed ZERO tools in 2/2 rounds (0 tools · 1 turn, ↓75–152B) while the runtime reported ✓ succeeded. Depth-1 on the same model worked all session. Next step: root-cause nested tool execution, then re-spike. NO-GO is a successful spike per doctrine.
- **Value/impact matrix** (T5, orchestrator-inline — the tier rule applied to itself): every task in the adversarial pass must answer "cheapest path to the user-visible outcome?" — delete or inline tasks that only serve the design.
- **Thinking maps in the registry** (T6): roles gain `thinking: {supported, source}` resolved at scan time from the installed pi package's provider data (`pi-package:` anchors) with observed/constants fallback — kills the `thinking:medium`-on-pro-0813 dispatch failure class hit live during this plan's own drafting. Tests 40/40.

Pipeline dogfood findings on record: 3× `stopReason:length` on pro-0813 (read-heavy + high-thinking dies mid-generation — mitigation: compact contracts, inlined evidence, early writes); spec criteria must be re-checked when a plan is amended post-draft (C10/C17 stale after +T6); grep-literal criteria need the artifact author to know the exact strings.

---

## v0.5.3 (2026-08-22)

### Added — task tiers, delegated drafting pipeline, plan hygiene (plan 20260822-005)

The planning process itself got the contract treatment. Evidence base: three sessions showing workers rarely fail — seams and planning gaps do — plus the wave-parallelism incident (a worker briefly reverted a sibling's landed files in the shared tree) and a spec-design flaw surfaced by an honest reviewer (boundary vs. pre-existing state conflict → orchestrator amendment + round-2 verdict, the doctrine triangle working end to end).

- **Task tiers (routing overlay)**: every plan task carries Tier A (mechanical — `@model:standard`+low, grep-only review via the `Verify:` line, or **orchestrator-inline: don't dispatch at all**), B (bounded — existing per-tag pipeline), or C (spike/architecture — `@model:strong`+high, serial, never parallel). Decided in the adversarial pass, written next to each task; refines routing, never the existence of a verdict. Wired as a Tier column in `agents/registry.md` (16 `@model:` refs preserved).
- **Delegated drafting pipeline** (`skills/plan/SKILL.md`, insertions-only): scout facts artifact (`.workflows/scout/<plan-id>.md`, file:line grounding) → strong-model draft → **adversarial + SPLIT/RISK pass** (single-surface inventory, seam hunt, per-task tier check; why-waves rationale cited) → **spec-drafter fan-out** (one subagent per decision; decision verbatim + scout slices + boundaries; orchestrator mechanical review) → human gate. ≥2-wave plans default to the fan-out.
- **`agents/spec-drafter.md`** (fifth role): one decision in, one house-format spec out; SPEC_BLOCKER on ambiguity; filesystem-verified criteria for gitignored paths; task-scoped diff criteria.
- **Dispatch shapes**: `Spec drafting fan-out` + `Plan draft delegation` templates.
- **Hygiene**: consumed specs archive at ship (`archive/done/<plan-id>/specs/` — 003's and 004's nine archived retroactively); plan `Status:` line (single-writer orchestrator, stale-echo rule); **await-loop economy** (background-first, gated autoAwait, slice-loop awaits, targeted subagent_result — engine-native v1.3.28 mechanics).

Registry routing live-proven during this plan's own dispatch: `deepseek-v4-flash-0731` / `pro-0813` resolved and ran (no fallback needed).

---

## v0.5.2 (2026-08-22)

### Added — model registry + reviewer integrity hardening (plan 20260822-004)

Two live incidents from the MorphEditor sessions became enforced policy: a final reviewer dispatched without bash certified borrowed worker reports as PASS ("122/334/0 ✅ confirmed by others" — actual 121/333/1), and every dispatch hardcoded 0423-era model ids while newer, cheaper builds sat live.

- **`scripts/models-scan.mjs`** (new, zero-dep ESM): resolves preference slots to concrete provider/model ids from live OpenRouter pricing (`GET /api/v1/models`) + DeepSeek official docs constants (no pricing API exists). Newest-dated-build-wins, atomic temp+rename write, offline keeps last resolutions + WARN + exit 1 (never wipes), `--fixture`/`--dry-run`/`--prefs` flags. 11 offline tests.
- **`models/registry.json`** (new, user-editable): 4 role slots (standard/strong/reviewer/scout) — prefs order maps positionally to role order. Seeded live: flash-0731 $0.14/$0.28, pro-0813 $0.55/$2.19 per M (deepseek-api, official pricing — far below the old hardcoded OR aliases).
- **`agents/registry.md` + `agents/dispatch-shapes.md`**: bottleneck table speaks `@model:<role>` refs (13 across all 4 roles; raw ids only as marked fallback constants); resolve-or-**loud-fallback** contract (WARN naming role + fallback — never silent); reviewer toolset marked **bash non-optional**.
- **`agents/reviewer.md`**: **Step 0b — Capability check (VOID rule)** — no bash ⇒ every execution-dependent layer is VOID, NEVER PASS from worker/sibling reports ("borrowed evidence is not evidence"); any VOID ⇒ `ok: false` + orchestrator-must-re-run. Insertions-only (+12).
- **`agents/worker.md`**: evidence-timing rules — verification counts only if run AFTER the final file edit; doc counts derived from a post-edit run, never memory (+6). Kills the 3×-recurrence stale-count class.
- **`README.md`**: Model registry + Reviewer integrity sections.

Dogfooded live in-plan: every reviewer carried bash + the Step 0b discipline; the orchestrator's own re-verification caught one wave-parallelism incident (T2 briefly reverted T3's role files in the shared tree — steer + reconstruction verified insertions-only by diff). Spec-design finding ledgered for 005: `git diff`-style CCs must be task-scoped in shared parallel worktrees.

---

## v0.5.1 (2026-08-22)

### Added — subagent landing hardening: cwd GUARD + anti-phantom tripwire + VOID semantics (plan 20260822-003, dogfooded live)

Root cause chain from the MorphEditor 20260822-002 incident: pi-core-subagent honored run-level `cwd` in only 3/10 spawns → one worker scaffolded an entire fake project in a phantom directory; four reviews produced void verdicts from the wrong root. All retries with per-task `cwd` + a landing guard landed 13/13. This plan turned that fix into enforced policy — and validated itself during its own execution (11/11 nodes landed correctly; a round-1 boundary rejection was correctly vacated in round 2 as D7a union-noise, proven by the new tripwire's attribution).

- **`tooling/verify-landing.sh`** (new): mechanical phantom-work tripwire — S1 landing check (any diff within the task's Allowed paths in the expected repo; zero diff + claimed done = ALARM), S2 claims-vs-reality (every file in the worker's Files Changed must appear in `git status` — catches partial fakes), S3 magnitude (informational numstat + explicit untracked count). `--selftest` builds four mktemp fixture repos and asserts all behaviors (4 PASS). LOC/tokei deliberately rejected as detectors — the phantom produced a *full project*; the failure is location, not volume.
- **`agents/registry.md`**: dispatch cwd policy — per-task `cwd` mandatory, run-level/inherit never sufficient (evidence: 3/10 vs 13/13); isolation policy gains the tripwire mandate (run after every claimed-done write task; ALARM → report untrusted → verify cwd → redispatch); reviewer tier notes point at the new provenance line + VOID semantics.
- **`agents/worker.md`**: **Step 0 — GUARD (verify your landing)** before any work: `pwd` + `git rev-parse --show-toplevel` must match the absolute repo path named in the task text's first line; mismatch → `WORKER_BLOCKER: inaccessible_resource`. Includes the **anti-scaffold clause** (an empty or foreign project tree is an environment failure, NEVER a build instruction), the spec-reachability rule (deliberately absent → proceed from task text; expected-but-unreadable → blocker — unreachable ≠ missing), and read-AGENTS.md-if-present (the harness does not inject it — verified empirically). The old "your bash already runs in the project working directory" assertion corrected to a verify-it form.
- **`agents/reviewer.md` + `agents/quality-reviewer.md`**: read-only Step 0 GUARD + **VOID semantics** (wrong root → exactly one line `VOID — wrong working directory (<found> ≠ <expected>); no verdicts emitted` — never per-spec verdicts from a wrong root) + mandatory `repo: <git toplevel>` provenance line opening every report. Quality-reviewer's CONTEXT.md domain-memory read unchanged (context routing: specs are the single decision channel).
- **`agents/execution-doctrine.md`**: the loop gains the tripwire step between reviewer `ok:true` and verdict persist (fake work is never reviewed); **consolidated final review** rule (wave-time `agent-spec guard` over a shared worktree is union-noise; the full-tree review at plan end is the review of record — proven by live fire in this plan's own round-1/round-2 exchange); **lifecycle-skip honesty** (scenario skips are "unverified-by-lifecycle", a documented gap — never silently treated as pass); **live-smoke layer** (UI-facing plans include a live smoke task; unit-green ≠ working — F1 form-persist + F2 stale-serve evidence).
- **`agents/dispatch-shapes.md`**: every dispatch template gains `cwd: "<absolute repo path>"`; worker task-texts open with the absolute-repo GUARD anchor line; new **live-smoke dispatch shape**.

All notable changes to pi-workflows are documented here.

---

## v0.5.0 (2026-08-21)

### Fixed (review round — /review Stage 1-2 on this very branch)

- **Drift gate was a no-op (BH-001, critical)**: every `grep | while read` loop in `check-drift.sh` ran `err()` in a pipeline subshell — `FAIL=1` never reached the parent; drift printed yet the script exited 0 ("CLEAN"). All loops converted to process substitution (`done < <(cmd)`); the `ok:` line now only prints when its section is clean. Red-tested (injected ghost role → exit 1). This is why the findings below shipped green.
- **Dispatch-note leak into every subagent prompt (BH-002)**: `roleBody()` stripped only a *leading* HTML comment, but role files put the note *after* the `# Role:` line — the meta-note (with a dangling package-relative path) was injected into every `@role:` dispatch. Fixed strip order; regression test reads the real four role files; live-verified.
- **Dialect triplication (BH-003)**: `prompts/next.md` still used the verbatim-paste dialect in four templates, contradicting the `@role:` doctrine in dispatch-shapes/execution-doctrine/registry. Rewritten: routes to all three reference files, `@role:` everywhere, short task texts (workflow lives in the role prompt), duplicated verdict-format/fix-round/workflow blocks deleted (5.8KB). registry.md intro rewritten to the `@role:` mechanism.
- docs-check duplicate step numbering; CHANGELOG size/test-count/dedupe claims corrected to match the artifact.

### Added — pi-workflows extension (first runtime code) + lean-context architecture

Context-budget refactor: prompts shrank 40-70% by moving conditional content to on-demand reference files and making role dispatch mechanical.

- **`extensions/index.ts`** (registered via `pi.extensions`): (1) `@role:<name>` resolution — subagent tool calls with `prompt: "@role:worker"` get the verbatim `agents/<role>.md` body substituted at execution time (`tool_call` event, mutable input; unresolved refs BLOCK the call); the orchestrator never reads or pastes role files — kills the worker-workflow duplication structurally. (2) Hygiene watchdog (`before_agent_start`): ✅ tasks missing `context:` markers or final `ok:true` verdicts trigger a one-line reminder injection at the moment of drift (one reminder per drift episode — no spam). Pure logic unit-tested (`bun test`).
- **Reference-file splits** (progressive disclosure): `agents/execution-doctrine.md` (verdict gating + fix-round shapes + reviews/ format — loaded on rejection), `agents/dispatch-shapes.md` (parallel wave / scout / bug-hunter shapes — loaded when that shape fires), `templates/CONTRACT-FORMAT.md` (Phase 5 contract generation — loaded after plan approval), `skills/brainstorm/references/{ledger-format,dispatch-shapes,resume-protocol}.md` (loaded per phase).
- **Prompts rewritten lean**: next.md routes to `agents/{registry,execution-doctrine,dispatch-shapes}.md` (sequential shape inline with `@role:` refs, everything conditional referenced), auto-next.md 6.1KB → 3.8KB, brainstorm SKILL.md 10.2KB → 4.6KB router, plan SKILL.md 17.8KB → 14.4KB. Worker workflow stated ONCE (role file), not restated in task texts.
- **review.md / audit.md**: bug-hunter dispatch blocks → shared shape reference in `agents/dispatch-shapes.md`.
- **templates/AGENTS.md**: trimmed 3.7KB → 2.4KB (every rule intact, prose compressed) — always-on cost per user-project session reduced.
- **Drift checker**: new rules — every `@role:` ref resolves to a registered role file; every `references/*.md` module resolves; extension present + registered in the pi manifest. Red-tested.
- `.workflows/` gitignored (dogfooding artifacts stay local).

### Added — `/init` (project bootstrap) + documentation policy (plan 20260821-002)

- **`/init` command + skill**: the step before `/idea`/`/plan` — designs the structure the contracts will later enforce. Decide (stack/domain, grill protocol) → Design (modules, boundaries → future contract Forbidden lists, Mermaid data flow, ADRs) → **Tree proposal approved as an artifact** (seeds `.workflows/docs/architecture.md` pre-build, tree included) → Scaffold (one verdict-gated worker task: dirs + stubs per the tree) → Wire (charter to project root — moved from /idea's ownership, CONTEXT.md seed, README skeleton) → hands off to `/plan` with contract Boundaries deriving from the documented tree. Existing projects route through `/audit` first — never re-scaffold over live code.
- **Documentation policy** (`templates/DOCS-POLICY.md`, wired not inlined): README = current-state user docs, **same-task updates** (never catch-up commits — the rule violated 4× in this repo's own history, now enforced at three points: /next closeout, docs-check gate, /review Layer 4 README-freshness + folder-tree conformance check); CHANGELOG.md = append-only, **one curated entry per shipped plan, appended by the orchestrator at /review SHIP inside the commit** (workers never touch it); docs/ vs README vs `.workflows/docs/` placement rules; what never goes where (history never leaks into docs). Charter carries the binding one-liner.
- **AGENTS.md authoring rules** (DOCS-POLICY, wired into `/init` + `/idea`): the project's AGENTS.md holds binding rules + one-liner facts + **pointers to detail docs** (`Test: npm test` · `Tests detail: tests/README.md`) — never command inventories; nested AGENTS.md files don't auto-load (pi loads context files walking up from cwd only — verified), so pointers are the only correct indirection; ~50-line budget (AGENTS.md is always-on context for every session and subagent).
- **Docs-drift watchdog** (extension): README-staleness (code committed after README's last update, plan active — DOCS_EXEMPT filters docs/workflow-state/CI/assets/locks), docs/ staleness, and CHANGELOG-pending-at-complete-plan reminders; git-based with testable exec injection, episode-dedupe, graceful non-git degradation. Live-verified in real sessions; caught the historical README-lag episode at 14 stale files. Also fixed live: the original watchdog's reminder injection never worked (`event.injectMessage` doesn't exist — the real API is the `before_agent_start` return value); done-task counting no longer matches raw ✅ emoji (prose inflation); context-marker regex matches the inline-bullet format /next actually writes.

### Added — engine-enforced verification loop (plan 20260821-001, dogfooded live)

- **Unified worker→reviewer graph**: sequential `/next` dispatches ONE subagent call — `tasks: [worker, reviewer(needs: worker)]` — the reviewer fires mechanically when the worker settles (zero orchestrator turns; worker output auto-prepended). Engine = unconditional sequencing; orchestrator = conditionality (fix rounds and re-reviews stay follow-up dispatches). A failed worker auto-aborts its reviewer node — the abort is the failure signal.
- **Verification policy (complexity-gated reviewer tiers)**: registry table mapping task traits (derived orchestrator-side from spec tags + Intent + Boundaries — never worker self-assessed) to reviewer cost: docs-tier → low thinking, one pass; standard-tier → medium-high; security/concurrency/parsing/external-input traits → strongest model + xhigh. Complexity scales reviewer cost, never the verdict's existence.
- **Quality-reviewer placement**: per-task only for 🔴/🟡/🟠 tags, standalone follow-up after mechanical ok:true (never a `needs` node — conditional on the verdict), NEVER per-wave (waves are independent parallel tasks with disjoint boundaries; `/review` is the whole-plan quality gate).
- **Live evidence** (scratch-repo dogfood, all recorded in plan Execution Notes): reviewer auto-fired 5× via needs edges; tier dispatches differed correctly (docs→low, security→xhigh); a REAL rejection exercised the full fix-round loop (xhigh reviewer caught a contract self-conflict → amend → docs-only fix → ok); 🔴 task got its tag-gated quality review. Unplanned robustness proof: two orchestrator cwd mis-dispatches were each caught independently by worker (WORKER_BLOCKER), reviewer (FAIL), and quality-reviewer (refused phantom approval). Malformed graphs (needs→agent-name) rejected by the engine before spawning.

## v0.4.0 (2026-08-21)

### Breaking: migrated to @arhen/pi-core-subagent

Replaced the removed `pi-subagents` + `pi-prompt-template-model` (+ implicit `pi-intercom`) extensions with `@arhen/pi-core-subagent`. No functional feature was lost — the wave engine and per-task model routing got better.

### Added — verdict gating + bounded fix rounds + reviews/ audit trail (ported from pi-specflow)

- **No model marks its own work done**: a task's ✅ is written only from a reviewer verdict `ok:true` (mechanical stage strictly before judgment). Reviewer and quality-reviewer role prompts now end with a binding `## Verdict` block (`ok: true|false` + evidence-backed findings; never ok:true with findings). `/next` and `/auto-next` run worker → reviewer → verdict for every task; parallel waves parse per-task verdicts.
- **Bounded fix rounds**: `ok:false` → fix round (worker role, rejection evidence prepended verbatim, `thinking: high`) → re-review → repeat while `N < max-rounds` (spec frontmatter, default 2). Rounds exhausted → ❌ FAILED with the verdict chain to the human — rejection loops escalate, never spin. Fix rounds are follow-up dispatches, never pre-declared graph nodes. **Reviewers verify, never fix.** No separate fixer role — worker keeps the role set closed (registry).
- **Verdict artifacts**: every round appended to `.workflows/reviews/<task-id>.md` (orchestrator-written per the charter). `/review` Stage 1 gains Layer 3: verdict trail — a ✅ task without a final ok:true on file is a reported red flag.
- **Worker discipline lines**: bash runs in project dir (never `cd`), NEVER commit/merge/push (the uncommitted diff IS the reviewer's ground truth), a deviation is a finding to report, not an accomplishment.

### Added — `/audit` (codebase map + adversarial pre-scan)

Preflight (0 tokens) → recon scout → durable `.workflows/knowledge/map.md` (modules, trust boundaries, risk concentrations; updated not replaced, never archived) → bug-hunter scan subagent (repo scope, `--security` adds security lenses) → distilled findings routed into `/plan`. LOG.md line per audit. Audit feeds planning; it never plans, fixes, or commits.

### Added — `scripts/check-drift.sh`

Always-on drift checker (specflow `check-views.sh` pattern): dead prompt frontmatter keys, removed-extension API remnants, role files present + registered, skill/template references resolve, peerDeps pin the current engine, README command table ↔ prompt files. Exit 1 on any drift; verified both green and (injected-violation) red. Run after every refactor of this package.

### Added — `/brainstorm` (divergent research mode)

New command + skill for the phase before `/explore`/`/idea`: market/competitor research, product ideation, half-formed ideas — think together with the human, no building. Living **markmap-renderable ledger** at `.workflows/research/<slug>/ledger.md` (branches with evidence-gated statuses ✅/❌/❓/💤, ranked frontier of open questions, cited sources); read-only research subagents (web/market angle with bash-for-fetch allowlist, repo via scout role, synthesis via `needs` fan-in) whose reports persist verbatim as `report-<NN>-<slug>.md`; deep-research briefs freeze scope before heavy passes; resume protocol for multi-session topics; graduation paths to `/explore`, `/idea` (optionally synthesizing `knowledge/evidence-*.md`), park, or kill. Containment: orchestrator is the single writer; `research/` joins the never-archived durable knowledge tier.

### Added (plan versioning, charter, grill — ported from pi-specflow / grill-for-unknowns)

- **Versioned plans**: `Plan ID: YYYYMMDD-NNN` in plan.md; `/idea` + `/plan` refuse to overwrite a live plan (route to `/review` or `/abort` first). SHIP (`/review` Stage 3) archives the bundle (plan.md + specs/ + reviews/ + CONTEXT.snapshot.md) to `.workflows/archive/done/<id>-<slug>/`; new `/abort` archives to `.workflows/archive/superseded/`. CONTEXT.md, ADRs, LOG.md stay live and never archive. Plan IDs derive from the archive listing so they never collide.
- **Project charter**: new `templates/AGENTS.md` copied to the project root by `/idea` — pi auto-loads AGENTS.md for every session including pi-core-subagent children, so containment rules bind everyone: single status writer for `.workflows/`, contract-bounded code writes, no subagent commits/merges/pushes, throwaway artifacts stay in their lanes, fail loud.
- **Grill protocol completed** (in `/idea` already; now full): unknowns taxonomy (map vs territory — known knowns / known unknowns / unknown knowns / unknown unknowns), blindspot pass for unknown unknowns before planning, unknown-knowns routing to prototypes instead of text questions, one-blocking-question-at-a-time template with AFK default, question quality bar (material / grounded / answerable) also in `/explore` and `/amend`. Protocol adapted from the grill-for-unknowns skill (Nico Bailon, Matt Pocock); pi-specflow's refinement (Recommended + Evidence + Consequence-if-different payload) folded back in.

- **Thinking tools** (new `templates/THINKING-TOOLS.md`, wired into the skills that need them): **Five Whys** systemic why-chain in `/fix` diagnosis (verifiable whys only, end at a missing guard never "human error", explicit fix level: code/test/process; recurrence tests cover the class); **Six Thinking Hats** divergence→convergence for option generation in `/idea`, `/prototype` (Green generates radically different structures, White/Yellow/Black evaluate); **Impact × Effort matrix** for option convergence in `/idea`, `/optimize` (Quick Wins in, Big Bets de-risked via prototype, Money Pits dropped in writing), `/plan` (quadrants drive bottleneck tags), `/explore` (kill/pivot evidence). Recommendation-with-question was already mandatory via the grill payload — unchanged.

- **Durable knowledge tier `.workflows/knowledge/`**: `/explore` now writes `explore-<date>-<slug>.md` (question, per-angle findings with citations, synthesis, verdict) + a `LOG.md` line; `/idea` persists substantial recon as `evidence-<date>-<slug>.md`; `/next` persists scout reports verbatim as `scout-<task-id>.md`. Subagents stay read-only by design (single-writer) — the orchestrator persists what they return. `knowledge/` joins CONTEXT/ADR/LOG as never-archived. Previously exploration findings were chat-only ephemera (nothing hit disk even pre-refactor).

### Added — `skills/optimize` (deep optimization mode)

Measurement-gated optimization skill (appeared during user testing, adopted): Phase 0 baseline-or-nothing hard gate (committed benchmark, N reps, median + spread, baked-in equivalence oracle), Phase 1 profile-names-the-target, Phase 2 double contracts (equivalence clause + measured-delta clause with rejection floors), Phase 3 per-task worker+reviewer with independently reproduced numbers, Phase 4 integrated re-run + no-regression sweep. `prompts/optimize.md` now routes explicitly: experiment mode (parallel candidates, this prompt) vs deep mode (this skill).

### Added — `/optimize` mode 3: pi-autoresearch handoff

`/optimize` now routes three modes (experiments / contracted deep pass / unattended loop). Loop mode hands off to the pi-autoresearch extension like `/review` hands off to bug-hunter, but file-based: Phase 0/1 run here first, then the skill's **Handoff to pi-autoresearch** section maps contract vocabulary onto `.auto/` session files — benchmark → `measure.sh` (METRIC output), equivalence oracle + suite → `checks.sh` (oracle failure blocks keep: mechanical per-iteration equivalence), Allowed Changes/Forbidden → `prompt.md` Files in Scope/Off Limits. Handoff artifacts are verified (one measure run + one checks run) before entering the loop. Close chain: `autoresearch-finalize` → `/review` (tier-2 SHIP stays human-gated). Graceful fallback to deep mode when the extension is absent.

### Fixed

- **`tdd-guard spec-verify` → `tdd-guard verify`**: prompts called a command the installed CLI doesn't have (`spec-verify`); every invocation would fail as unknown-command and be skipped. Fixed in agents/reviewer.md, agents/worker.md, skills/add-feature.

### Fixed (bombadil correction)

The previous entry misclassified **bombadil** as a dead integration — it is installed and supported: restored as an optional dep (property-based testing for web/terminal UIs, Antithesis). Wiring: plan skill testing table routes web UI to example-based + browser subagent (quick) / bombadil (property-based); add-feature UI verification gains a property check (`bombadil test <origin> --exit-on-violation`) for 🟠 VERIFICATION_HEAVY web tasks; package.json + README optional deps. Drift checker un-bans bombadil (pi-annotate / pi-boomerang / pi-interview stay banned).

Also: removed the internal probity-evaluation note from the README requirements — the README is user documentation; evaluation rationale lives here.

Not adopted: **lonkero** (dynamic web security scanner) — requires a vendor API license key; no integration.

### Changed (integration reality check)

- **agent-spec**: requirements now point at the upstream [ZhangHanDong/agent-spec](https://github.com/ZhangHanDong/agent-spec) (the fork URL was stale; the installed v1.4.0 builds from upstream).
- **tdd-guard** now documented as a first-class optional dep (yagaltd fork, clone + `npm link` — not on npm; npm's `tdd-guard@1.7.0` is an unrelated project). Evaluated **probity** (TDD Guard's successor) as replacement — **not adopted**: continuous agent-transcript hook (Claude Code/Codex/Copilot CLI only, no pi), no agent-spec integration; revisit if pi support lands.
- **Removed dead integrations everywhere** (never in the active toolchain): pi-interview (skills now interview in chat per the grill protocol), pi-annotate (UI fixes use a browser-automation subagent — agent-browser skill), pi-boomerang, bombadil (add-feature checklist/sections, fix annotate flow, plan testing table, README journeys/guidance, package.json optionalPeerDeps).
- **package.json optionalPeerDependencies** now match reality: agent-spec, tdd-guard, pi-autoresearch.
- **Drift checker hardened**: catches dead integrations (pi-annotate/pi-boomerang/pi-interview/bombadil), stale agent-spec fork URL, and `.pi/agents/` resurrection. Verified green + red.
- Deleted stale `.pi/agents/*` legacy files (were gitignored, disk-only).

- **CONTEXT.md update made deterministic** (root cause of missed updates: conditional step + no structural forcing): worker reports now carry a **mandatory `## Domain Memory`** section (Terms/Decisions/Conflicts, "none" valid — never omitted); `/next` + `/auto-next` always record a `context: <updated|no changes>` marker per task in Execution Notes; `/status` reports `context markers: X/Y`; `/review` Layer 3 audits markers and SHIP gains a **domain-memory sweep** (guaranteed backstop — promotes unpersisted terms/decisions to CONTEXT.md/ADRs before archive).
- **`/review` is risk-tiered (Stage 0)**: fast path for small/low-risk plans (≤2 tasks, no 🔴/🟠, docs-only/single-module diff — skips Stage 2 unless security-relevant) vs full path default. Irreducible core never skipped: repo-wide guard, one final suite run on the integrated state, verdict trail, SHIP. Rationale: per-task verification runs on partial states and cannot see cross-task regressions or cumulative boundary violations — only the final pass sees the whole change set.
- **Plans end at build (+ optional docs) tasks**: plan-level "verify"/"quality review" tasks removed from the plan skill — they duplicated the gate chain (per-task verdict gating in `/next` + tier-2 `/review`). Reviewer/quality-reviewer are roles, not plan tasks.

- **Dispatch policy moved to `agents/registry.md`** (new, single source of truth): role → prompt file + toolset, and the bottleneck-tag → `model`/`thinking` ladder, applied **per task at dispatch time** (was: hardcoded model frontmatter + `subagents.agentOverrides` settings).
- **Agent files are now verbatim role prompts** pasted into `subagent({ prompt })` — no more agent-file frontmatter, `reads:` preloading, `progress:`, or `inheritProjectContext`. The `task:` text names the files each child must read.
- **Waves are now `needs` edges**: `/next` parallel waves and reviewer/quality-reviewer gating dispatch as one graph call — pi-core-subagent schedules waves, prepends upstream outputs to dependents, and auto-aborts dependents of failed tasks.
- **`/auto-next`**: background runs with `notifyPerTask` + `await_subagent` loop, `reply_subagent`/`steer_subagent` for live steering, `subagent_cancel` on blockers. Removed the per-task `create_goal()` wrappers from both `/next` and `/auto-next` (proof moved to `git diff --stat` + `Verify:` exit codes; pi-native goals remain usable ad hoc).
- **Isolation without worktrees** (in-process children share the filesystem): parallel tasks MUST have disjoint contract `Allowed Changes`; prototypes/experiments isolate by directory (`prototype/variation-a/`, `optimize/exp-a/`) — verified post-run with `git diff --stat` / `git status --porcelain`.
- **Proof over self-report**: every dispatched task carries a runnable `Verify:` line; the orchestrator reconciles results against `git diff --stat` (exit code + diff are ground truth).
- Prompt templates dropped `model:`/`thinking:`/`skill:`/`restore:` frontmatter (unsupported keys); `skill:` became an explicit "load SKILL.md" body instruction. Bug-hunter dispatch is now an inline subagent prompt instead of a CLI invocation.
- README: requirements, model configuration, and directory structure updated.

### Removed

- `pi-subagents`, `pi-prompt-template-model` peer dependencies (now `@arhen/pi-core-subagent`).
- `subagents.agentOverrides` settings pattern (replaced by `agents/registry.md`).

---

## v0.3.0 (2026-06-10)

### New Commands

- **`/auto-next`** — fires a parent `create_goal()` and autonomously executes ALL tasks in `.workflows/plan.md`, wave by wave, parallelizing within waves. Only surfaces on blockers or completion.
- **`/challenge`** — adversarial grill of your plan against domain model. Walks the decision tree, sharpens terminology, updates `.workflows/CONTEXT.md` inline.

### Flow Change

- **Plan → Approve → Contracts**: `/plan` and `/idea` now write the plan first, stop for human approval, then generate `.spec` contracts. No more spec files written before you've green-lit the plan.
- `/next` and `/auto-next` both wrap every subagent dispatch with `create_goal() / update_goal()` for deterministic tracking (inspired by [pi-codex-goal](https://github.com/fitchmultz/pi-codex-goal)).

### Structural

- **`.workflows/` prefix**: All generated artifacts now live under `.workflows/` — `plan.md`, `specs/`, `CONTEXT.md`, `CONTEXT-MAP.md`, `docs/`, `REVIEW_GUIDELINES.md`. No more root clutter.
- **Deterministic bootstrap**: Every workflow starts with `mkdir -p .workflows/` so the agent never hesitates.
- **Templates added**: `templates/CONTEXT-FORMAT.md` (domain glossary format), `templates/ADR-FORMAT.md` (architecture decision record format).

### Spec Improvements

- **Diagrams in contracts**: Contract template now includes an optional `## Diagrams` section with Mermaid examples (flowcharts, state machines, sequence diagrams).

### Verification

- **bug-hunter** integration in `/next` post-task pipeline.
- **open-code-review** line-level AI review after each task.
- **TDD vertical slices**: Workers now write one test → one implementation at a time per contract scenario (RED → GREEN → refactor).

### README

- Updated flow diagram: `PLAN → APPROVE (🛑 GATE) → CONTRACTS (generated) → EXECUTE`.
- `/auto-next` added to all command tables and user journeys.

---

## v0.2.0 (2026-04-xx)

- 8 improvements from V3 upgrade plan
- Subagent delegation for explore + wave execution for `/next`
- Model ID updates, restored upfront spec writing
- Removed JIT contracts (contracts written upfront, not lazily)
- Removed `/help-workflows` (moved to README)
- Strengthened evidence-first workflows
- Documented optional UX extensions (pi-interview, pi-annotate, bombadil, pi-boomerang)

---

## v0.1.0 (2026-03-xx)

- Initial release of pi-workflows
- Contract-driven multi-model workflow for pi
- Core commands: `/idea`, `/plan`, `/explore`, `/next`, `/add`, `/fix`, `/refactor`, `/review`, `/verify`, `/docs`
- agent-spec contract verification (BDD scenarios + boundary enforcement)
- pi-subagents parallel execution
- Bottleneck tags and testing strategy matrix
- Cost logging per task
