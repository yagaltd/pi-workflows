---
description: "Verify — run agent-spec guard on all contracts + full project checks"
---
# `/verify`

Run the full verification pipeline across all contracts and the project.
Ordered, short-circuit on fail.

## Layer 1: Contract Verification (agent-spec)

1. Check if agent-spec is available: `which agent-spec`
2. If available, run (probe-aware, plan 20261031-048 — mirrors
   `specGuardSupport` in scripts/flow-gates.mjs):
   ```bash
   # Probe once: does this agent-spec support per-spec guard (--spec)?
   if agent-spec guard --help 2>&1 | grep -q -- '--spec '; then
     # Guard each spec individually (per-spec scoping, plan 20261031-047):
     # any failing spec fails the gate; skip-only lifecycle verdicts are reported.
     for spec in .workflows/specs/*.spec; do
       echo "=== $spec ==="
       agent-spec guard --spec "$spec" --code . --change-scope worktree --format json || { echo "FAIL: $spec"; exit 1; }
     done
   else
     # Loud degradation (plan 20261031-048 follow-up): --spec-less agent-spec
     # cannot guard a single spec file, so stage each spec into its own temp
     # dir — the same mechanism as extensions/index.ts auto-gate. One aggregate
     # guard over all specs would fail a diff legal for this task against
     # another task's spec.
     # Cost: one temp dir + guard run per spec; skip-only scenarios still need
     # reviewer judgment. Never degrade silently. 0.2.7 also lacks --format,
     # so these runs use plain output.
     echo "warning: agent-spec lacks --spec — staging each spec in a temp dir and guarding it separately (one temp dir + guard run per spec; skip-only scenarios still need reviewer judgment)" >&2
     found=0
     for spec in .workflows/specs/*.spec; do
       [ -f "$spec" ] || continue
       found=1
       staged=$(mktemp -d "${TMPDIR:-/tmp}/pi-workflows-gate-XXXXXX")
       trap 'rm -rf "$staged"' EXIT
       cp "$spec" "$staged/"
       echo "=== $spec (staged: $staged) ==="
       agent-spec guard --spec-dir "$staged" --code . --change-scope worktree || { echo "FAIL: $spec"; exit 1; }
       rm -rf "$staged"
       trap - EXIT
     done
     if [ "$found" -ne 1 ]; then
       echo "FAIL: no specs found under .workflows/specs" >&2
       exit 1
     fi
   fi
   ```
   For each probe the reviewer runs, record it as a proof. Reviewer records
   are token-gated: read the token from `.workflows/proofs/.reviewer-token`
   (run `bash "${PI_WORKFLOWS_BIN:-./scripts/wf.sh}" proof-ledger init`
   (`proof-ledger.mjs init`) first if it's missing) and pass
   `--reviewer-token <value>` on every reviewer record — unmatched records
   refuse:
   ```bash
   REVIEWER_TOKEN=$(cat .workflows/proofs/.reviewer-token)
   bash "${PI_WORKFLOWS_BIN:-./scripts/wf.sh}" proof-ledger record --plan <id> --task <t> --runner reviewer --reviewer-token "$REVIEWER_TOKEN" --kind replayable --verify "<probe>"
   ```
   (use `--kind not_replayable` for prose/one-shot checks).
  Cite-check: spot-check that factual claims in doc-producing tasks carry
  file:line/URL citations; uncited claims are findings.
If any scenario fails or boundaries violated → report FAIL, STOP.

## Layer 2: Project Toolchain

```bash
# Adapt to project:
npm test && npm run lint && npm run typecheck && npm run build
```

## Report

```text
## Verification: PASS / FAIL

### Layer 1: agent-spec
- Guard: <result>
- Lifecycle per spec: <results>

### Layer 2: project
- Tests: pass / fail
- Lint: pass / fail
- Types: pass / fail
- Build: pass / fail

### Overall: PASS / FAIL
```

If agent-spec is not installed, note it and fall back to running project checks
only (Layer 3).

$@
