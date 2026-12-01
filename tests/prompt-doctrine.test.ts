// tests/prompt-doctrine.test.ts — thin entry barrel (plan 20261201-091 TASK 5).
//
// The pre-split monolith moved wholesale into tests/doctrine/<era>.ts: one
// module per contiguous plan-era pin group, concatenated in this file's
// original order (01-… → 25-…). Move-only — every test body, assertion,
// comment and pin line is byte-identical to the pre-split original; the
// structural pins live in tests/doctrine-split.test.ts (git show
// master:tests/prompt-doctrine.test.ts as the pre-split reference).
//
// Selector index — two entry-suite pins read THIS file as source
// (test_baseline_pin_monotone, test_stage2_fixes_green), so the selectors
// that now live in a module are indexed here with their declaring module:
//   test("test_baseline_monotone"                  → doctrine/16-20261117-071-status-vocabulary.ts
//   test("test_baseline_regenerated_deterministic" → doctrine/16-20261117-071-status-vocabulary.ts
//   test("test_confidence_floor_preserved"          → doctrine/22-20261125-082-judge-preflight.ts
//   test("test_init_wrapper_inventory_current"      → doctrine/22-20261125-082-judge-preflight.ts
//   test("test_stage2_fixes_green"                  → doctrine/22-20261125-082-judge-preflight.ts
//
// Pinned strings index — test_rust_gate_doctrine_strings reads this file
// (TEST_FILE_081) for the two doctrine sentences whose bodies now live in
// doctrine/21-20261124-081-rust-gate.ts:
// Rust structural gate: run `deslop-please` before `/review`; fix findings from first principles — no allowlist churn; consult the Rust skill family (`rust-review`, `rust-best-practices`, `rust-port`, `rust-crate-architecture`).
// When the stack is not yet known (greenfield, pre-detection), skip the Rust gate sentence and the review-pointer family citation — do not guess.
//
// The suite is discovered through this import chain: the modules are not
// named *.test.ts, so the full-suite glob never double-registers them.

import "./doctrine/01-20261102-050-role-doctrine.ts";
import "./doctrine/02-20261102-051-model-policy.ts";
import "./doctrine/03-20261102-052-eval-wiring.ts";
import "./doctrine/04-20261102-053-mise-dev-env.ts";
import "./doctrine/05-20261104-056-idea-ledger.ts";
import "./doctrine/06-20261104-059-reviewer-domain-skills.ts";
import "./doctrine/07-20261103-055-reviewer-charter.ts";
import "./doctrine/08-20261104-060-executable-charter.ts";
import "./doctrine/09-20261104-061-docs-consolidation.ts";
import "./doctrine/10-20261104-062-task-bullet-grammar.ts";
import "./doctrine/11-20261104-063-domain-skill-wiring.ts";
import "./doctrine/12-20261117-pi-builtin-shadow.ts";
import "./doctrine/13-20261117-066-js-ts-gates.ts";
import "./doctrine/14-20261117-067-ledger-wiring.ts";
import "./doctrine/15-20261117-068-intake-doctrine.ts";
import "./doctrine/16-20261117-071-status-vocabulary.ts";
import "./doctrine/17-20261117-073-sieve-gate.ts";
import "./doctrine/18-20261117-resources-precheck.ts";
import "./doctrine/19-20261117-076-tier-map.ts";
import "./doctrine/20-20261119-079-oracle-binding.ts";
import "./doctrine/21-20261124-081-rust-gate.ts";
import "./doctrine/22-20261125-082-judge-preflight.ts";
import "./doctrine/23-20261127-083-gate-timing.ts";
import "./doctrine/24-20261128-084-design-matrix.ts";
import "./doctrine/25-20261128-085-bench-docs.ts";
