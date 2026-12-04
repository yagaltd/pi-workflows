# Contract format — .spec files (agent-spec 1.4)

Loaded on demand at plan Phase 5 (after plan approval). Normative.

## Plan TASK bullet grammar

Every field bullet in a plan.md TASK body uses canonical form
`- **Label**: value` — the colon sits OUTSIDE the bold. Known labels:
`Status`, `Wave`, `Depends On`, `Allowed`, `Verify`, `tdd`,
`Parallel group`, `Agent`. The dispatcher derives each contract path as
`.workflows/specs/task-<num>.spec` and prints it in the pack. A task body
carries no flag or contract bullet. The dispatcher (`parsePlan`) tolerates
the legacy form `- **Label:** value` (colon inside bold), but authored
plans always use canonical.

```markdown
### TASK 1 (Tier B, ⚪): Add cache module
- **Wave**: 1
- **Depends On**: none
- **Allowed**: src/cache.ts, tests/cache.test.ts
- **tdd**: true
- **Verify**: bun test tests/cache.test.ts
- **Status**: ⬜ PENDING
```

> **FRONT MATTER IS MANDATORY.** Front matter starts at byte 0:
> no prose, blank line, or BOM before `spec: task`. Every contract opens with
> the block below — keys first, then the `---` terminator, then the body.
> A contract without it fails
> `agent-spec parse` with `error: invalid front-matter: missing front-matter
> separator '---'`. No H1 title — the `name:` key is the identity.

```markdown
spec: task
name: "kebab-case-contract-name"
tags: []
---
```

```bash
mkdir -p .workflows/specs
```

### Contract template

```spec
spec: task
name: "<task title>"
tags: [<relevant tags>]
---

## Intent

<What to build and why — 1-3 sentences>

## Diagrams

Optional: add a Mermaid diagram to clarify the flow, architecture, or state machine:

```mermaid

flowchart LR
    A[Input] --> B{Decision}
    B -->|Yes| C[Happy path]
    B -->|No| D[Edge case]
    C --> E[Result]
    D --> E
```text

## Decisions

- <Technical choice already fixed>
- <Another fixed decision>

## Boundaries

### Allowed Changes
- `<exact file path or glob>`

### Forbidden
- <files or areas that must not change — plain text when excepting a path>
- <do not modify existing behavior in X>

## Applicable contracts

Optional. Populated when the repo has contracts covering any of this task's
Allowed Changes files. Content is machine-generated from `cc-check list`
output — each entry is a contract ID + one-line prose. This section
REFERENCES rules from those contracts; it never re-states them. The
`## Boundaries` section remains the sole authority on what files this task
may touch.

Each declaration follows these rules:
- Stable kebab-case ID, unique per declaration
- `label:` attribute describing what the contract governs
- Optional `adr:` attribute linking to a decision record
- Lists invariants (hard constraints), not ephemera (implementation details)

## Budget

Optional. When present, it is human-readable prose in the contract (e.g.
"Budget: 60 tool calls; max 5 judge calls") telling the worker what the
orchestrator assigned for this task. It is explicitly NOT an agent-spec
parser key — never put it in front matter; the parser ignores body prose.

## Completion Criteria

Scenario: <descriptive name>
  Test: <exact test function name the worker must write>
  Given <precondition>
  When <action>
  Then <expected outcome>
  And <additional assertion>

Scenario: <edge case name>
  Test: <test function name>
  Given <precondition>
  When <action>
  Then <expected outcome>
```

### Prototype specs (task type `prototype`)

Same file, same pipeline — three differences:

- **One bounded question** as the goal ("does X hold at seam Y?"), not a
  feature. If the spec describes user-visible behavior, it is an impl spec.
- **Allowed Changes = `.workflows/spikes/<slug>/**` only**; production paths
  are Forbidden. Poc code is throwaway by design.
- **Completion Criteria = evidence criteria**: artifact exists on disk,
  measurement recorded (numbers, not adjectives), the concrete API/requirement
  discovered, dead ends named. Example scenario:
  `Scenario: approach proven
     Test: <artifact check — file exists with recorded measurements>
     Given the spike dir .workflows/spikes/`<slug>`/
     When the reviewer reads the findings
     Then the bounded question is answered GO or NO-GO with numbers
     And every claim cites a file:line or command output in the spike dir`
The reviewer verdict + spike artifacts are the impl spec's evidence source
(drafted after, per the Prototype two-stage rule in skills/plan/SKILL.md).

### Contract writing rules

- Every BDD scenario MUST have an explicit `Test:` selector — the exact function name
- **Every `Test:` selector must name a real executable check** — confirm it
  runs at least one test; a spec-only name passes vacuously.
  A 0-execution pass is a FAIL, not evidence.
- **Allowed/Forbidden paths: `one backticked path per bullet`**,
  no wrapped continuation lines, comma-joined paths,
  or a nested double-dash continuation bullet. The extractor reads one code
  span per bullet; a path outside that span is invisible to the gate.
- **Forbidden exceptions go in `plain text`**: if a path is also Allowed,
  state the exception in `plain text`. The extractor's first code span wins and
  would swallow the exception; zero code spans is legal for prose bullets.
- **Guard findings are scoped to the owning spec**: a `--spec`-less verifier
  (`prompts/verify.md`) stages one spec per temp directory and guards each
  directory separately; sibling-spec findings are rejected, not attributed.
- **Content-fact scenarios need repo-truth cross-checks**: when a scenario's
  Given/When/Then asserts facts about real repo content (file names, paths,
  counts, commands, recipes), the worker verifies each fact against the repo
  before writing the scenario. A grep selector that passes does not make the
  content true — fabricated prose with a passing selector is the defect class
  this rule kills (origin: plan 046's fabricated CHANGELOG recipes)
- Boundaries MUST list specific file paths, not vague descriptions
- **Git-status criteria are task-scoped** to the task's own Allowed files plus
  the pre-dispatch whitelist: judge `git status` / `git diff` only against
  those paths — sibling outputs from other tasks in the same wave are never
  violations. The whitelist covers `.workflows/` bookkeeping:
  `M .workflows/LOG.md`, `M .workflows/plan.md`, `?? .workflows/specs/*.spec`.
- Criteria against `.workflows/` paths verify via the filesystem
  (`ls` / `test -f`) — never `git status` for untracked state.
- Decisions are fixed — the worker may not re-open them
- **@cc placement criterion**: when a Decision states a code-local invariant,
  the
  contract adds a criterion that the worker places
  `@cc [label:<seam>,adr:DEC-xxx] <constraint>` at the implementation point.
  Placement is an implementation artifact, not a completion criterion. Never
  per-file, never folder-tree (seam-only discipline — `docs/canon.md` Rules).
- Completion Criteria define "done" — if all scenarios pass, the task is done
- Include edge cases: error states, boundary values, empty inputs
- Include at least one negative scenario (what should fail)
- Optional frontmatter `max-rounds: N` (default 2) — cap for reviewer-rejection
  fix
  rounds. Raise for tasks expected to need iteration (UI, integration); the cap
  exists so rejection loops escalate to the human instead of looping forever.
- Optional frontmatter `verify: <literal command line>` — the exact pipeline
  that proves this task in THIS repo. The worker runs it; the reviewer executes
  it verbatim (its Layer 3 rule — never re-derived). Every code-task spec should
  carry one; when absent, the dispatch context pack's `Verify:` line is the
  carrier.
- **Diagrams**: add a `## Diagrams` section with a Mermaid diagram when the
  flow, architecture, or state machine is non-trivial. This helps the worker
  understand the expected behavior at a glance.

### Example contract

```spec
spec: task
name: "Redis cache module"
tags: [cache, redis, api]
verify: "npm test -- cache.test.ts && npm run lint"
---

## Intent

Add a Redis-backed cache layer for API responses with TTL support.

## Diagrams

```mermaid

flowchart LR
    Request[API Request] --> Check{Cache hit?}
    Check -->|Yes| Return[Return cached value]
    Check -->|No| Fetch[Fetch from source]
    Fetch --> Store[Store in cache]
    Store --> Return
```text

## Decisions

- Use `redis` crate (already in Cargo.toml)
- Cache key format: `<service>:<resource>:<id>`
- Default TTL: 300 seconds

## Boundaries

### Allowed Changes
- `src/cache/**`
- `src/cache.rs`
- `tests/cache/**`

### Forbidden
- Do not modify existing API handlers
- Do not change the Redis connection pool configuration
- Do not alter response serialization

## Completion Criteria

Scenario: Set and get cached value
  Test: test_cache_set_then_get_returns_value
  Given Redis is connected
  When I set key "api:user:123" to value "{\"name\":\"Alice\"}" with TTL 300
  Then get("api:user:123") returns "{\"name\":\"Alice\"}"

Scenario: Cache miss returns None
  Test: test_cache_get_nonexistent_key_returns_none
  Given Redis is connected
  When I get key "api:user:999" that does not exist
  Then the result is None

Scenario: Expired key returns None
  Test: test_cache_expired_key_returns_none
  Given key "api:user:456" was set with TTL 1 second
  When 2 seconds have passed
  Then get("api:user:456") returns None

Scenario: Delete removes cached key
  Test: test_cache_delete_removes_key
  Given key "api:user:789" exists in cache
  When I delete "api:user:789"
  Then get("api:user:789") returns None
```

Present the generated contracts to the human for a final quick check, then
proceed to handoff.
