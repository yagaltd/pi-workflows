# Role registry — dispatch policy (single source of truth)

The role files in `agents/` are **verbatim subagent system prompts** (no
frontmatter, no agent-file magic — pi-core-subagent never reads agent files).
Dispatch shapes reference them as `@role:<name>`; the pi-workflows extension
substitutes the verbatim body at execution time (without the extension, the
orchestrator reads and pastes the file — see dispatch-shapes.md). This file
is the dispatch policy: toolset, model, thinking, verification tiers. If
this table and a prompt disagree, this file wins and the prompt must be
fixed.

**Budget assignment**: The orchestrator assigns each task's budget in the
pack (default 60 tool calls from role doctrine; judge/API-call caps explicit
when the task touches judge/API surfaces).

## Roles

Roles are referenced as `@role:<name>` in dispatch shapes — the pi-workflows
extension (shipped in this package) substitutes the verbatim role body at
execution time; without the extension, the orchestrator reads and pastes
`agents/<name>.md` itself.

| id | prompt file | toolset | model | thinking default |
| --- | --- | --- | --- | --- |
| scout | `agents/scout.md` | read-only (`write: false`) | inherit parent | low |
| worker | `agents/worker.md` | `write: true` | inherit parent | medium |
| tester | `agents/tester.md` | `write: true`, test-files-only — writes only test files carrying the spec's exact `Test:` selectors (RED-for-new-selectors is the success signal) | `@model:standard` | medium |
| reviewer | `agents/reviewer.md` | `tools: ["read","grep","find","ls","bash"]` (needs bash to run agent-spec) — **bash non-optional** — dispatching a reviewer without bash is a dispatch bug; the role itself VOIDs mechanical layers without it (see agents/reviewer.md) | inherit parent | high |
| quality-reviewer | `agents/quality-reviewer.md` | read-only (`write: false`) | inherit parent | medium |
| spec-drafter | `agents/spec-drafter.md` | `write: true`, contract-limited to `.workflows/specs/**` | `@model:standard` | high |

Never improvise a role not listed here. **Fix rounds dispatch the worker
role** (with rejection evidence prepended and `thinking: high`) — there is
no separate fixer role; reusing the worker keeps the role set closed. (In
the TDD task shape, test-gap rounds from the coverage gate re-dispatch the
tester role for the same closed-set reason — see dispatch-shapes.md.)
**Tester-conditional shape**: the tester role is dispatched only for
RED/RISKY tiers — ⚪ STANDARD tasks have the worker write the spec's
exact `Test:` selectors red-first (see `dispatch-shapes.md` TDD shape).
Ad-hoc angles (research, security review, performance) get an inline
`prompt:` written per call — they are not roles and do not get files.

## Model + thinking policy (per-task, dynamic)

pi-core-subagent resolves `model` (explicit `provider/model-id`, or empty =
parent's current model) and `thinking` (validated against the resolved
model's thinking level map) **per task**. Drive them from the task's
bottleneck tag in `.workflows/plan.md`:

| Bottleneck | Tier | model | thinking | extra |
| --- | --- | --- | --- | --- |
| 🔴 BLOCKING | C or B (per plan) | `@model:strong` | xhigh | human review after |
| 🟡 RISKY | B | `@model:strong` | high | consider prototype first |
| 🔵 TIME_CONSUMING | B | `@model:standard` | medium | split if it stalls |
| 🟠 VERIFICATION_HEAVY | B | `@model:standard` | medium | budget extra verify time — Verify: line must run the full suite |
| ⚪ STANDARD | A or B (per plan) | `@model:standard` | medium | default flow |
| visual verification (screenshot smoke, design gates, "looks right" checks) | any | `@model:vision` | medium (validate: thinking map unknown — pi validates loudly) | read-only child; screenshot saved to disk first, child reads the image file via the read tool and reports structured findings |
| scout tasks (any tag) | A | `@model:scout` | low | recon only |
| reviewer tasks | spec-derived (complexity tier table below) | `@model:reviewer` | per tier | mechanical only |
| quality-reviewer tasks | — | inherit | medium | judgment review |

Tier refines routing:

- **A** → `@model:standard` + thinking low + grep-only review (one `Verify:`
  line suffices — no reviewer node) or orchestrator-inline
- **B** → `@model:standard` + thinking high + existing per-tag routing above,
  unchanged
  (the model and thinking must be spelled out: the dispatcher resolves this
  table mechanically and a row without them leaves every Tier B task
  undispatched — gate: `tests/extension.test.ts`)
- **C** → `@model:strong` + thinking high + **serial, never parallel**

## Task tiers (routing overlay)

Tier is decided at plan time (adversarial pass), written next to each task
in `.workflows/plan.md` (the planner assigns it, the dispatcher reads it
verbatim), and refines — never overrides the existence of — reviewer
verdicts: **every tier still requires a verdict for ✅** (doctrine #7).

## Model resolution

The orchestrator resolves `@model:<role>` in this order:

1. **Live pi catalog** (native-preferred) — query the live pi model
   catalog (capability metadata only, never key files or key contents) and
   pick a native-provider model that fits the role's tier.
2. **`models/registry.json`** — the registry maps each role to a concrete
   model id with provenance (provider, pricing, context window).
3. **Legacy constants** — only when the role is unresolvable (missing from
   catalog AND registry, registry absent, parsing failure), the
   orchestrator picks an **explicit legacy id** and prints a WARN line
   naming the role and the fallback — **never silent**:

- `@model:strong` → `` `deepseek/deepseek-v4-pro` `` (fallback constant)
- `@model:standard`, `@model:scout` →
  `` `openrouter/~deepseek/deepseek-flash-latest` ``
  (fallback constant)

```text
WARN: @model:<role> unresolvable — falling back to <legacy-id>
```

Legacy ids appear ONLY as marked fallback constants; the registry is the
single source of truth for live model resolution.

Rules:

- **A cheap model with high thinking usually beats an expensive model with
  low thinking for workers.** Spend tokens on reasoning, not name brands.
- **Never set `thinking` without checking the model supports it.**
  Non-reasoning models accept `thinking: "off"` only — the call fails loudly
  otherwise, which is correct: fix the pairing, don't silence the check.
- Consult the role's thinking.supported before setting thinking — never guess; empty array means unverified, pi validates loudly.
- Leave `model` empty (inherit) unless the bottleneck table says otherwise —
  the parent session already knows what's available and what it's paying.

## Dispatch cwd policy

Per-task `cwd` is mandatory in every dispatch — run-level/inherit alone is
never sufficient. Evidence: run-level cwd honored 3/10 spawns vs per-task +
GUARD 13/13 (MorphEditor 20260822-002 incident).

## Verification policy (complexity-gated reviewer tiers)

Single source of truth for reviewer dispatch cost. The orchestrator derives
the tier from the task's **spec** — tags + Intent + Boundaries — when building
the reviewer node; the worker never self-assesses its tier. Complexity scales
the reviewer's cost, never its existence: **every tier requires a reviewer
verdict for ✅** (doctrine #7 unchanged).

| Tier | Traits (from spec) | reviewer model | reviewer thinking | pass shape |
| --- | --- | --- | --- | --- |
| docs-tier | pure docs / test-data / spec-only — no production code touched | `@model:standard` | low | one mechanical pass |
| standard-tier | ordinary code tasks (default) | inherit parent | medium–high | standard mechanical pipeline |
| high-risk-tier | security, concurrency, parsing, external input, crypto | `@model:strong` | xhigh | full mechanical pipeline + adversarial depth |

**Reviewer `re-runs` scale by tier**: recorded gate outputs ride the dispatch
pack. The docs-tier `re-runs` are recorded evidence + fast checks + diff skim
only; 🔴/high-risk-tier may run the full pipeline (full suite only when a
recorded output is missing or stale).

**Reviewer dispatch is post-merge**: reviewers run in a separate call
after the worker branch merges — never batched pre-merge — and never
`re-run` recorded outputs (rule: `dispatch-shapes.md` TDD shape).

**Quality-reviewer placement**: per-task only for 🔴/🟡/🟠 bottleneck tags,
dispatched after mechanical `ok:true` — never per-wave. `/review` remains
the whole-plan quality gate. Rule lives in `agents/execution-doctrine.md`
(the loop section).

**Reviewer tier table notes — provenance + VOID semantics**: every reviewer
report opens with a `repo: <git toplevel>` provenance line. Wrong working
directory → output exactly one line (`VOID — wrong working directory (<found>
≠ <expected>); no verdicts emitted`). Details live in the role files
(`agents/reviewer.md`, `agents/quality-reviewer.md`).

- SHIP reports END with the follow-up table (`templates/FOLLOW-UP-TABLE.md`,
  including `Origin`) — mandatory, bounded; no open item may be mentioned in
  prose outside the table (ship step: `skills/review/SKILL.md`).
- SHIP opens with the one-line scoreboard — `templates/STATUS-VOCABULARY.md`.
- Terminal-before-report: before ANY completion or ship post, enumerate
  every spawned run — terminal only, result consumed via subagent_result
  (first-hand words, never second-hand citation) — else the report waits.

## Toolsets

Two toolsets only (pi-core-subagent design): read-only (`read, grep, find,
ls`) or write (`read, grep, find, ls, bash, edit, write` via `write: true`).
The one exception is `reviewer`, which needs `bash` to run agent-spec but
must not edit — use the explicit `tools` allowlist above.

## Isolation policy (native worktrees)

pi-core-subagent 1.3.30 runs write-capable children isolated in **native
worktrees**: each write task runs at `.git/subagents/<run>/<task>` on
branch `subagents/<run>/<task>` (non-git repos fall back in-place).
Isolation mechanics:

- The extension auto-commits the child's changes to its worktree branch at
  completion and reports the **branch + diffstat** — that diffstat is the
  evidence of record for what changed.
- The leader merges each task branch back with `git merge --no-ff` (one
  merge per task branch); merged branches and worktree dirs are cleaned up.
- **Tasks in the same parallel wave MUST have disjoint `Allowed Changes`
  sets.** This is **merge-cleanliness / review hygiene**, not filesystem
  collision prevention: parallel tasks writing the same files produce
  merge conflicts when their branches merge. If two parallel tasks touch
  the same files, do not parallelize them — resequence (drop one into a
  later wave or make it `needs:` the other).
- **Sibling overlap is detected (≥1.3.51)**: same-wave writers whose
  `changedFiles` overlap raise `CONFLICT RISK` naming the files at
  completion — a real 3-way merge, flagged before you merge. Resequence
  rather than merge through it.
- **Chained write tasks stack (≥1.3.51)**: `chain:[A,B]` with both
  `write:true` gives B a branch based on A's completed branch (not main
  HEAD), so B sees A's edits and merging B no longer reverts A; merges are
  order-independent.
- Throwaway artifacts (prototypes, experiments) stay contained in their own
  subdir within the worktree (or in-place for read-only children) and never
  write outside it.
- After any wave of write tasks, the ground truth for what changed is each
  task's branch diff (`git diff <base>..<branch>` / the extension's
  diffstat) — under worktrees the main tree stays clean during a task.
- **Tripwire mandate**: after every claimed-done write task, the orchestrator
  runs `tooling/verify-landing.sh` (branch-aware) with the worker's Files
  Changed on stdin. ALARM → worker report untrusted → verify cwd →
  redispatch with explicit per-task cwd.

## Knowledge Promotion

A repo fact enters durable doctrine (`AGENTS.md`, templates, docs) only
after confirmation in 3 independent sessions or reviewer verdicts; a
contradiction reverts it to the ledger.

- **Worker diffs are uncommitted until the orchestrator commits them
  post-verdict.** Never run worktree cleanup while a run's worker diff is
  uncommitted; `Already up to date` from an expected merge is a stop signal,
  not a result. Recovery method of record: session replay (extract the run's
  `write/edit` tool ops from the session `jsonl`, replay on a fresh worktree,
  then rerun the gates).
