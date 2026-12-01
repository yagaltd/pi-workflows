---
name: review
description: Review — run /verify first, then quality review with bug-hunter + judgment. Use when the user says "review", "review the plan", "pre-ship review", "ready to ship", "ship review", or asks whether the plan's changes are ready to commit and archive.
user-invocable: true
argument-hint: "<optional focus or extra review instructions>"
---

# Review Workflow

Run a two-stage review.

## Stage 0: Scope the review (risk-tiered, not one-size)

**Scope: /review is integration-level only.** It judges the whole diff,
cross-task seams and quality at ship time; per-task contract verdicts
belong to the task reviewer and are never re-derived here — Stage 1
reads that recorded evidence and runs only fast checks.

Read plan.md. Choose the path:

- **Fast path** (small/low-risk plans: ≤2 tasks, no 🔴/🟠 tags, docs-only
  or single-module diff): Layer 1 guard + Layer 2 suite + Layer 3 trail +
  SHIP. Skip Stage 2 unless the diff is security-relevant.
- **Full path** (default): everything below, including Stage 2.

State which path you took and why in the output. The irreducible core —
repo-wide guard, one final suite run on the integrated state, verdict
trail, SHIP — never gets skipped: per-task verification ran on partial
states and cannot catch cross-task regressions or cumulative boundary
violations; only this pass sees the whole change set.

## Stage 1: Mechanical Verification

The evidence verdict is computed from recorded proofs — reviewer probes
must be recorded proofs
(`bash "${PI_WORKFLOWS_BIN:-./scripts/wf.sh}" proof-ledger record ...`),
not prose claims.

First, run the full verification suite (same as `/verify`). The full
verification suite includes the read-only whole-tree `mise run format-check`
(`dprint check --list-different`; gate: `.mise/tasks/format-check`). A scoped
per-task result is not a substitute for that whole-tree check. Stage 1 never
runs `fmt` or `format` to repair files — recorded worker output is evidence,
not a repair license (gate: `agents/reviewer.md`).

### Layer 0: Executable-charter tasks (mise)

If the repo's `mise.toml` defines `[tasks]` with `check`/`verify` (the
executable charter, written by `/init` step 7), run them FIRST:

```bash
mise run check && mise run verify
```

A non-zero exit FAILS Stage 1. If `mise.toml` has no such tasks (or mise
is absent), SKIP LOUDLY — note the skip in the report; do not silently pass.

### Layer 1: Contract Verification (agent-spec)

```bash
# Guard all specs against current changes
agent-spec guard --spec-dir .workflows/specs --code . --change-scope worktree --format json

# Lifecycle on each spec individually
for spec in .workflows/specs/*.spec; do
  echo "=== $spec ==="
  agent-spec lifecycle "$spec" --code . --format json
done
```

If any scenario fails or boundaries violated → report FAIL, STOP. No quality
review needed.

### Layer 2: Project Checks

```bash
npm test && npm run lint && npm run typecheck && npm run build
# Adapt to project stack
mise run format-check
```

### Layer 3: Verdict history + context hygiene (audit trail)

Read `.workflows/reviews/*.md` if present — every task should show a final
`ok:true` round (or a human-accepted failure). A ✅ task in plan.md with
no ok:true verdict on file is a **red flag**: report it as a violation of
the verdict-gating doctrine (no model marks its own work done).

Also check Execution Notes: every ✅ task should carry a
`context: <updated|no changes>` marker. Missing marker = the CONTEXT.md
update step was skipped — run the domain-memory sweep now (Stage 3) and
report the hygiene gap.

### Layer 4: Docs + tree conformance (pre-SHIP doc gate)

Per `templates/DOCS-POLICY.md` (pi-workflows package):

- **README freshness**: diff the plan's changes against README's claims.
  Behavior in the diff absent from README (new commands, changed
  defaults, new install steps) → finding, fix BEFORE SHIP. README claims
  no longer matching the code → same.
- **Folder-tree conformance** (if `.workflows/docs/architecture.md`
  documents a tree, e.g. from `/init`): files added outside the documented
  modules → finding. Either the tree is stale (update the doc) or the
  code drifted (justify or fix).
- **CHANGELOG.md prepared**: draft the plan's entry (Plan ID, date,
  user-facing changes) — appended in Stage 3, never before.

### Layer 5: Golden evals (flip-watching)

```bash
# eval-golden.mjs --baseline .workflows/evals/baseline.jsonl
bash "${PI_WORKFLOWS_BIN:-./scripts/wf.sh}" eval-golden \
  --baseline .workflows/evals/baseline.jsonl
```

Replays the golden set (`.workflows/evals/golden/`); every case runs twice
and only stable outcomes count. A stable pass→fail is a FLIP and blocks
SHIP unless the owner annotates it (`flip: accepted — <why>`, passed via
`--accept-flip <id>`). First run on a repo writes the baseline and
proceeds once. Skipped probes are documented gaps, never passes.

If Stage 1 FAILS → stop here.

## Stage 2: Adversarial + Quality Review (only if Stage 1 PASSES)

### Step 1: Bug-hunter scan (subagent, not CLI)

The `bug-hunter` binary is an installer, not a scanner — the protocol is
agent-driven. Dispatch it per the **bug-hunter shape** in
`agents/dispatch-shapes.md` (pi-workflows package — root via a
pi-workflows skill location or `pi list`; write toolset, high thinking,
scan-only, artifacts under `.bug-hunter/`), scoped to the review diff. If
the bug-hunter skill is not installed, skip with a note.

Optional: a judge-based PII + secrets advisory pass on changed data/doc
files — `bash "${PI_WORKFLOWS_BIN:-./scripts/wf.sh}" pii-scan --plan <id>`.
The secrets gate is
judge-based (gitleaks retired — owner decision 2026-11-02): credential-
shape questions, a per-file likely-credentials verdict, and
`suspicious-redacted-name` redaction signals all land as findings in the
close-out Watch section, and `JUDGE SKIPPED` is a documented gap routed
to the human (data values and literal-bearing names are never sent;
name-like structure — header cells, headings, key names — passes a
truncating, high-entropy-redacting sanitizer first; advisory only,
exit 0, no gate semantics).

#### Tier-1 Judge Verdicts (Plan 076)

Tier-0 scanner first (plan 079): run
`bash "${PI_WORKFLOWS_BIN:-./scripts/wf.sh}" evasion-scan --files
<changed-files> [--pins <pins.json>]` before the judge. It closes the
byte-fact evasion classes: `invisible chars, homoglyphs, env bypasses,
case swaps`. Exit 1 blocks loudly; the JSON findings ride the verdict
batch as evidence. Unanswered evasion questions flag Tier 2, never
silent.

Run the judge first-pass before the reviewer's judgment pass. It judges the
review's content-fact scenarios (report-vs-diff, docs-vs-code, pin validity,
claim truthfulness) and feeds the rendered table into the reviewer's prompt —
per-task reviewer subagent or this Stage-2 pass. The reviewer still runs
ALWAYS. Command:

```bash
# bench-intake-triage.ts verdicts
bash "${PI_WORKFLOWS_BIN:-./scripts/wf.sh}" bench verdicts \
  --scenarios <scenarios.json> --diff <diff-summary.txt>
```

The table's pass/fail rows stand on their quoted evidence; the reviewer
deep-reads the uncertain rows only (skips + confidence < 0.6). `JUDGE SKIPPED`
routes every row to the deep read — never a silent pass. Advisory routing
only: the judge never closes a review alone.

Harness modes (plan 076 Phase 3). The judge runs per-scenario (one call per
scenario), `batched` (ALL scenarios + real file contents in one call within
the native 128K window), or `batched-dag` (dependency-ordered sub-judgments;
later verdicts receive earlier ones as context). Batch chunking is
deterministic at whole-scenario boundaries and only fires beyond the window.
A failed chunk marks only its own scenarios uncertain. Position bias is
controlled natively (`return_probabilities` + `permutations` — endpoint-side
averaging; decompose runs once). Floor, verdict schema and Tier-2 routing are
identical across modes. Measured: batched holds the per-scenario accuracy at
~1/8 the calls — it is the default. `modes [--live]` prints the comparison
table.

### Step 2: Judgment-based quality review

Run `git diff` to see what changed. Apply judgment-based review:

1. **Simplicity**: unnecessary abstractions, overcomplicated code
2. **Security**: untrusted input handling, SQL injection, open redirects
3. **Error handling**: swallowed errors, silent failures
4. **Surgical changes**: unnecessary modifications beyond task scope
5. **Domain/ADR fit**: conflicts with `.workflows/CONTEXT.md` terminology,
   domain rules, or accepted ADRs
6. **repo-faithful layouts**: reviewer briefs and temp scenarios that mirror repo layout (paths, trees, file lists) must match the real repo — check every layout claim against disk, not against the brief's own prose

High bar for findings — empty review = clean code = success.
Report P0-P3 issues with file paths and evidence.
Include human callouts (new deps, auth changes, migrations).

Intake triage (plan `20261117-076`): worker findings are classified
`queued/batched/closed/done` via the judge seam —
`bash "${PI_WORKFLOWS_BIN:-./scripts/wf.sh}" bench triage`
`--findings <file.json>` —
confidence-gated (floor 0.6); a judge skip or a below-floor verdict stays
in the default path and prints `JUDGE SKIPPED` loudly. Surface the verdict
and confidence in the ship output.

Claim verification (plan `077`): worker reports reach the orchestrator as a
**compact verified digest**, not prose. The review flow calls
`bash "${PI_WORKFLOWS_BIN:-./scripts/wf.sh}" bench claims --report`
`<claims.json> --turns <turns.json>`. The caller extracts the report's claims (claim, type,
session-turn pointer) and supplies the worker's session turns — the session
file's entry order, one entry per line. In-extension transcript access is
limited, so this is the flow-level seam (the plan's wiring note names the
gap). Each claim is verified against the transcript: TRUE / FALSE /
UNVERIFIABLE; a wrong or missing pointer is FALSE (pointer accuracy is part
of the claim). Verified rows pass to the orchestrator; FALSE rows bounce to
the worker (fix the report), UNVERIFIABLE rows to the reviewer (re-review
the work). One batched call per report; a judge skip bounces everything
loudly. Advisory routing only — the judge never closes a review alone.

## Stage 3: SHIP (only if Stage 1 PASSES and the human approves)

On PASS, present the verdict and ask: **ship?** (commit + archive). On approval:

**WIP proof gate first** (gate: `scripts/wip.mjs ready` and `scripts/wip.mjs verify`):

```bash
changed_files="$(mktemp "${TMPDIR:-/tmp}/changed-files.XXXXXX.txt")"
git diff --name-only HEAD > "$changed_files"
VERDICT_FILE="<specific-current-review-file>.md"
bash "${PI_WORKFLOWS_BIN:-./scripts/wf.sh}" wip ready \
  --id "<PlanID>/<task-ids>" --verdict "$VERDICT_FILE"
bash "${PI_WORKFLOWS_BIN:-./scripts/wf.sh}" wip verify \
  --id "<PlanID>/<task-ids>" --scope-file "$changed_files"
```

Use the one current review file, never a verdict directory scan. A final
`ok:true` verdict is required for every task id in the WIP batch; every
changed code file must be contained in WIP-Scope. A failure blocks SHIP and
names the missing proof — the task id without a final verdict or the
out-of-scope file. On success, `wip verify` writes normalized `verified_files`
into the WIP state.

Stage ONLY the `verified_files` printed by `wip verify`:

```bash
git add -- <each verified file>
```

Never stage the whole tree; an unstaged or out-of-scope file must not enter
the commit (gate: `scripts/check-drift.sh` section 13).

1. Commit the verified work (never merge, never push unless the human
   explicitly asks):
   ```bash
   git commit -m "<PlanID>: <goal>" -m "WIP-Batch: <PlanID>/<task-ids>"
   ```
   **CHANGELOG.md first**: append the Layer-4 drafted entry (Plan ID,
   date, user-facing changes — curated, user's perspective) BEFORE the
   commit so it ships inside it. The orchestrator writes it; workers
   never touch CHANGELOG.md (single-writer doctrine).
   After the commit succeeds, call
   `bash "${PI_WORKFLOWS_BIN:-./scripts/wf.sh}" wip ship --id "<PlanID>/<task-ids>"`;
   this marks the batch `shipped` only after the successful commit. If the
   commit fails, do not ship (gate: `scripts/wip.mjs status`).
   The posted ship report ends with the follow-up table
   (`templates/FOLLOW-UP-TABLE.md`, including `Origin`) — mandatory, bounded;
   the full rule lives in `agents/registry.md`.
2. **Domain-memory sweep (guaranteed backstop)**: before archiving, sweep
   the plan's Execution Notes + worker Domain Memory reports + LOG.md for
   durable knowledge not yet promoted — terms/decisions →
   `.workflows/CONTEXT.md`, hard-to-reverse decisions → new ADRs. The
   per-task loop is best-effort; THIS sweep is the guarantee CONTEXT.md
   never drifts from what was built. Fix missing `context:` markers now.
3. Archive the plan bundle — plans are versioned units:
   ```bash
   mkdir -p .workflows/archive/done
   ```
   Before the move, run the archive check
   (`bash "${PI_WORKFLOWS_BIN:-./scripts/wf.sh}" archive-check`
   `<archive-target-dir>`) —
it refuses the archive (non-zero) when a declared Docs impact path is missing or
CHANGELOG lacks the Plan ID.
   Move (not copy) into `.workflows/archive/done/<PlanID>-<slug>/`:

   - `.workflows/plan.md` (set `Status: DONE` first)
   - `.workflows/specs/`
   - `.workflows/reviews/` (if present)
   - copy of `.workflows/CONTEXT.md` as `CONTEXT.snapshot.md`
4. **Distill lessons** (plan 20261025-026):
   ```bash
   # lessons.mjs distill
   bash "${PI_WORKFLOWS_BIN:-./scripts/wf.sh}" lessons distill --plan-file .workflows/archive/done/<PlanID>-<slug>/plan.md --reviews-dir .workflows/archive/done/<PlanID>-<slug>/reviews --plan-id <PlanID> --ledger .workflows/lessons/lessons.jsonl
   ```
   Idempotent per (planId, taskId); provenance computed from `.workflows/proofs/proofs.jsonl`.
5. **Close-out + settle judge** (plan 20261025-028): generate and judge the
   close-out, then render it in the chat — before any next-task move.
   ```bash
   # closeout.mjs report / closeout.mjs judge
   bash "${PI_WORKFLOWS_BIN:-./scripts/wf.sh}" closeout report \
     --plan .workflows/plan.md --diagram
   bash "${PI_WORKFLOWS_BIN:-./scripts/wf.sh}" closeout judge \
     --plan .workflows/plan.md
   ```
   Order matters: write the Execution Notes markers (`DEVIATION:` /
   `DISCOVERY:` / `DEFERRED:`, each with implication) BEFORE the judge call —
   the judge reads the report the markers produce. Then one format-chooser
   call (plan 20261026-032):
   `bash "${PI_WORKFLOWS_BIN:-./scripts/wf.sh}" format-chooser choose \
   --for closeout --content-file <report.md>`
   (`format-chooser.mjs choose --for closeout`)
   — a visual pick generates the artifact via the diagram-design doctrine;
   `none` means prose stands. Overrule needs a stated reason; HTML is a
   generated view, never a gate. The settle judge is advisory: findings
   are named, a skipped judge prints loud. Post the close-out in the chat and
   wait for the owner's ack before the next task.
6. **Decision index check** (plan 20261025-027):
   ```bash
   # decisions.mjs check
   bash "${PI_WORKFLOWS_BIN:-./scripts/wf.sh}" decisions check \
     --plan .workflows/plan.md
   ```
   New standing decisions made by this plan get a `record` entry; every
   `adr:` reference in the live plan must resolve.
7. Append one line to `.workflows/LOG.md`:
   `<date> SHIP <PlanID> <slug> — <goal>`
8. `.workflows/CONTEXT.md`, `docs/adr/`, `knowledge/`, `LOG.md` stay
   live — never archived.

The next `/idea` derives its Plan ID from the archive listing (NNN = archive
entries + 1), so ids never collide and history is preserved.

## Combined Output

```text
## Review: PASS / FAIL

### Stage 1: Mechanical Verification
- agent-spec lifecycle: X/Y scenarios pass
- agent-spec guard: boundaries respected / violations
- Verdict trail: X/X tasks have final ok:true (or list gaps)
- Tests: pass / fail
- Lint: pass / fail
- Types: pass / fail
- Build: pass / fail

### Stage 2: Reviews (skipped if Stage 1 failed)
- Bug-hunter: <findings or clean>
- Quality review: <findings or "none">
- Human callouts: <list or "none">
```
