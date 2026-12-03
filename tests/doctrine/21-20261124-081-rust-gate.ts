import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  buildAdoptContext,
  buildInitMiseFragment,
  extractAdoptDraft,
  recordedAdoptBackend,
  writeAdoptDrafts,
} from "../../scripts/init-extract.ts";
import { WORKER } from "./01-20261102-050-role-doctrine.ts";
import { REVIEWER } from "./01-20261102-050-role-doctrine.ts";
import { BUDGET } from "./01-20261102-050-role-doctrine.ts";
import { CITE } from "./01-20261102-050-role-doctrine.ts";
import { INIT_T1 } from "./13-20261117-066-js-ts-gates.ts";
import { INSTALLED_SKILLS } from "./13-20261117-066-js-ts-gates.ts";
import { REVIEWER_LINE_CEILING } from "./16-20261117-071-status-vocabulary.ts";

// --- plan 20261124-081 TASK 1 — Rust structural gate doctrine wiring ---
// The canonical mandate is pinned verbatim in the three Rust-only doctrine
// placements; the universal template carries no Rust pointer so non-Rust
// charters stay unchanged. deslop-please is a CLI, never a
// Pi skill: the installed-skill allowlist gains rust-crate-architecture only.
const RUST_GATE_SENTENCE =
  "Rust structural gate: run `deslop-please` before `/review`; fix findings from first principles — no allowlist churn; consult the Rust skill family (`rust-review`, `rust-best-practices`, `rust-port`, `rust-crate-architecture`).";
const PHASE5_SKIP_RULE =
  "When the stack is not yet known (greenfield, pre-detection), skip the Rust gate sentence and the review-pointer family citation — do not guess.";
const RUST_GATE_PLACEMENTS = [
  "agents/reviewer.md",
  "skills/init/SKILL.md",
  "templates/AGENTS.md",
  "templates/DOCS-POLICY.md",
];
const RUST_SKILL_FAMILY = [
  "rust-review",
  "rust-best-practices",
  "rust-port",
  "rust-crate-architecture",
];
const norm081 = (s: string) => s.replace(/\s+/g, " ");
const read081 = (p: string) => fs.readFileSync(p, "utf8");
const TEST_FILE_081 = "tests/prompt-doctrine.test.ts";

function step1Slice081(): string {
  const m = INIT_T1.indexOf("1. **Charter**");
  expect(m).toBeGreaterThan(-1);
  const end = INIT_T1.indexOf("2. **Profile**", m);
  expect(end).toBeGreaterThan(m);
  return INIT_T1.slice(m, end);
}

function step7Slice081(): string {
  const m = INIT_T1.indexOf("**Dev environment (mise)**");
  expect(m).toBeGreaterThan(-1);
  const end = INIT_T1.indexOf("**Model policy**", m);
  expect(end).toBeGreaterThan(m);
  return INIT_T1.slice(m, end);
}

// The nested domain-skills slice is the Domain skills bullet plus its
// indented bullets; a gate sentence folded into that slice is a violation.
function domainSkillsNestedSlice081(): string {
  const start = REVIEWER.indexOf("- Domain skills:");
  expect(start).toBeGreaterThan(-1);
  const lines = REVIEWER.slice(start).split("\n");
  let endLine = 1;
  while (
    endLine < lines.length
    && (lines[endLine].startsWith("  ") || lines[endLine].trim() === "")
  ) {
    endLine++;
  }
  return REVIEWER.slice(
    start,
    start + lines.slice(0, endLine).join("\n").length,
  );
}

function rustCheckLine081(): string {
  const candidates = step7Slice081()
    .split("\n")
    .filter((line) => line.includes("check = \"") && line.includes("cargo"));
  expect(candidates.length, "expected ONE flat Rust check line").toBe(1);
  const match = candidates[0].match(/check = "([^"\n]+)"/);
  expect(match).not.toBeNull();
  return match![1];
}

function topHeadingCount081(): number {
  const headings = REVIEWER.match(/^## .*/gm) ?? [];
  // Verdict / Verification are inside the fenced report template, not headings
  // of the prompt itself (same accounting as the tier-map accretion pin).
  const templates = headings.filter(
    (h) => h.startsWith("## Verdict") || h.startsWith("## Verification"),
  );
  return headings.length - templates.length;
}

function gitOutput081(args: string[]): string {
  const run = spawnSync("git", args, { encoding: "utf8" });
  expect(run.status, run.stderr).toBe(0);
  return run.stdout;
}

function gitPaths081(args: string[]): string[] {
  return gitOutput081(args).split("\n").filter(Boolean);
}

// Plan 20261127-083 TASK 4 owns the one contracted whole-tree dprint fmt run.
// A formatter-owned path is exempt from this older boundary pin only while the
// live bytes equal dprint's rendering of the plan-base bytes; a hand edit to
// the same path still appears as forbidden drift.
const FORMAT_BASE_081 = "bbaa34d";
const FORMAT_OWNED_081 = new Set(["scripts/flow-gates.mjs"]);
function formatterOnlyDelta081(rel: string): boolean {
  if (!FORMAT_OWNED_081.has(rel)) return false;
  const base = spawnSync("git", ["show", `${FORMAT_BASE_081}:${rel}`], { encoding: "utf8" });
  if (base.status !== 0) return false;
  const formatted = spawnSync(
    "mise",
    ["exec", "--", "dprint", "fmt", "--stdin", rel],
    { encoding: "utf8", input: base.stdout },
  );
  return formatted.status === 0 && fs.readFileSync(rel, "utf8") === formatted.stdout;
}

const SHIP_OWNED_081 = new Set([
  "CHANGELOG.md",
  "package.json",
  "README.md",
  "docs/architecture.md",
  "docs/canon.md",
]);
function shipReleasePin081(): boolean {
  const version = (JSON.parse(read081("package.json")) as { version: string }).version;
  const entries = read081("CHANGELOG.md")
    .split(/(?=^## )/m)
    .filter((part) => part.startsWith("## "));
  const entry = entries[0] ?? "";
  const planId = entries
    .slice(0, 2)
    .map((part) => part.match(/\bplan (\d{8}-\d{3})\b/)?.[1] ?? "")
    .find(Boolean) ?? "";
  return /^## \d{4}-\d{2}-\d{2} — v/.test(entry)
    && entry.includes(`v${version}:`)
    && /^\d{8}-\d{3}$/.test(planId);
}
function shipReleaseOnly081(rel: string): boolean {
  if (!SHIP_OWNED_081.has(rel) || !shipReleasePin081()) return false;
  if (rel === "README.md" || rel.startsWith("docs/")) return true;
  if (rel === "CHANGELOG.md") {
    const current = read081("CHANGELOG.md");
    const head = gitOutput081(["show", "HEAD:CHANGELOG.md"]);
    const entry = current
      .split(/(?=^## )/m)
      .find((part) => part.startsWith("## ")) ?? "";
    return current === head || current === entry + head;
  }
  const current = JSON.parse(read081("package.json"));
  const head = JSON.parse(gitOutput081(["show", "HEAD:package.json"]));
  const { version: currentVersion, ...currentRest } = current;
  const { version: headVersion, ...headRest } = head;
  return JSON.stringify(currentRest) === JSON.stringify(headRest)
    && (currentVersion === headVersion || shipReleasePin081());
}

function changedPaths081(): string[] {
  // Plan 20261127-083 TASK 5 owns this lint surface; an uncommitted fix to it
  // is contracted churn, not plan 081 boundary drift.
  const task5Owned = new Set(["scripts/profile-lint.sh"]);
  const dirty = gitPaths081(["diff", "--name-only", "HEAD", "--"])
    .filter(
      (p) =>
        !formatterOnlyDelta081(p)
        && !task5Owned.has(p)
        && !shipReleaseOnly081(p),
    );
  const untracked = gitPaths081([
    "ls-files",
    "--others",
    "--exclude-standard",
  ]);
  // The extension commits worker diffs before the reviewer runs, so the
  // contracted wiring lives in HEAD, not in the dirty tree. Collect every
  // path touched across the whole plan delta from its known base: a commit
  // window misses late task wiring, and a tree diff alone misses files whose
  // net change is zero (e.g. the universal template round-trip).
  // SHIP's release sweep versions the package, writes CHANGELOG.md, and
  // refreshes orchestrator-owned docs. A live edit to a release path is only
  // filtered when it is the current release sweep; history/version rewrites
  // stay in dirty/untracked and hit the forbidden list below.
  // Plan 20261127-083 TASK 1/2 legitimately own the formatter gate and the
  // profile lint; their committed churn is not plan 081 boundary drift. Only
  // the committed slice is filtered: live edits to those paths still land in
  // `dirty`/`untracked` and are checked against the forbidden list below.
  const plan083Owned = new Set([
    "scripts/profile-lint.sh",
    ".mise/tasks/ci",
    ".mise/tasks/ci-lite",
    ".mise/tasks/format",
    ".mise/tasks/format-check",
  ]);
  // These two historical commits are exempt in full (their other paths stay
  // covered by non-vacuity asserts below): 9a39c3f is the plan-083 whole-tree
  // dprint sweep; 050da47 is the reviewed ok:true follow-up items 2-5 batch
  // that legitimately owns scripts/flow-gates.mjs. Keying on hashes — not
  // paths — keeps every later edit to that file inside the pin.
  const exemptCommits = new Set([
    "9a39c3f0fa7293d70e825232758b6e1bf3388366",
    "050da47de148ec51d40581c9b057237ca954816d",
  ]);
  let commit = "";
  const committed = gitOutput081([
    "log",
    "--format=%H",
    "--name-only",
    "bbaa34d..HEAD",
    "--",
  ])
    .split("\n")
    .flatMap((line) => {
      if (/^[0-9a-f]{40}$/.test(line)) {
        commit = line;
        return [];
      }
      return !line || exemptCommits.has(commit) ? [] : [line];
    })
    .filter(
      (p) =>
        !SHIP_OWNED_081.has(p)
        && !plan083Owned.has(p)
        && !formatterOnlyDelta081(p),
    );
  return [...new Set([...committed, ...dirty, ...untracked])];
}

describe("prompt doctrine — Rust structural gate (TASK 1, plan 20261124-081)", () => {
  test("test_rust_gate_doctrine_strings", () => {
    const source = read081(TEST_FILE_081);
    expect(source).toContain(RUST_GATE_SENTENCE);
    expect(source).toContain(PHASE5_SKIP_RULE);
    // rust-crate-architecture is installed; deslop-please is a CLI, not a skill
    expect(INSTALLED_SKILLS.has("rust-crate-architecture")).toBe(true);
    expect(INSTALLED_SKILLS.has("deslop-please")).toBe(false);
  });

  test("test_rust_gate_reviewer_slice", () => {
    const sentenceIdx = REVIEWER.indexOf(RUST_GATE_SENTENCE);
    const rulesIdx = REVIEWER.indexOf("## Rules");
    const domainIdx = REVIEWER.indexOf("- Domain skills:");
    const nested = domainSkillsNestedSlice081();
    expect(rulesIdx).toBeGreaterThan(-1);
    expect(sentenceIdx, "canonical gate sentence missing from reviewer.md").toBeGreaterThan(-1);
    expect(sentenceIdx).toBeGreaterThan(rulesIdx);
    expect(sentenceIdx).toBeGreaterThan(domainIdx);
    expect(sentenceIdx).toBeGreaterThanOrEqual(domainIdx + nested.length);
    expect(nested).not.toContain(RUST_GATE_SENTENCE);

    const rustLine = REVIEWER.split("\n").find((line) => /^\s*-\s*Rust:/.test(line)) ?? "";
    let cursor = -1;
    for (const skill of RUST_SKILL_FAMILY) {
      const next = rustLine.indexOf(`\`${skill}\``, cursor + 1);
      expect(next, `Rust domain-skills line is missing \`${skill}\``).toBeGreaterThan(cursor);
      cursor = next;
    }

    // accretion: fold into Rules, never add a heading or blow the budget
    expect(topHeadingCount081()).toBe(7);
    expect(REVIEWER.split("\n").length).toBeLessThanOrEqual(REVIEWER_LINE_CEILING);
  });

  test("test_rust_gate_init_charter", () => {
    const step1 = norm081(step1Slice081());
    expect(step1).toContain(RUST_GATE_SENTENCE);
    for (const skill of RUST_SKILL_FAMILY) expect(step1).toContain(skill);
    expect(step1).toContain(PHASE5_SKIP_RULE);
    // generated Rust check is referenced from the charter and stays flat
    expect(rustCheckLine081()).toContain("deslop-please");
  });

  test("test_rust_gate_template_policy", () => {
    const template = read081("templates/AGENTS.md");
    const project = norm081(template.slice(template.indexOf("## PROJECT")));
    expect(project).not.toMatch(/Rust|cargo\/Rust|structural gate|init doctrine/i);
    expect(project).toContain("`<placeholder>`");
    expect(project).not.toContain(RUST_GATE_SENTENCE);
    expect(project).not.toContain("deslop-please");

    const policy = read081("templates/DOCS-POLICY.md");
    const start = policy.indexOf("## AGENTS.md (project)");
    const end = policy.indexOf("## CHANGELOG entry shape", start);
    expect(start).toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);
    const section = norm081(policy.slice(start, end));
    expect(section).toMatch(/conditional domain gate/i);
    expect(section).toContain("PROJECT");
    expect(section).toContain("never CORE");
  });

  test("test_rust_gate_generated_check_shape", () => {
    const check = rustCheckLine081();
    const metadata = check.indexOf(
      "cargo metadata --no-deps --format-version 1",
    );
    const tree = check.indexOf(
      "cargo tree --locked --workspace -e normal,build --target all",
    );
    const clippy = check.indexOf(
      "cargo clippy --locked --workspace --all-targets -- -D warnings",
    );
    const deny = check.indexOf("cargo deny --config deny.toml --locked check");
    const deslop = check.indexOf("then deslop-please;");
    expect(metadata, "check must start with cargo metadata").toBe(0);
    expect(tree).toBeGreaterThan(metadata);
    expect(clippy).toBeGreaterThan(tree);
    expect(deny).toBeGreaterThan(clippy);
    expect(deslop, "guarded deslop-please must end the chain").toBeGreaterThan(deny);
    expect(check, "no --allow dependency on an owner-managed file").not.toContain(
      "--allow",
    );
    // optional tools are guarded and their absence is loud, never silent
    expect(check).toContain("command -v cargo-deny");
    expect(check).toContain("command -v deslop-please");
    expect(check).toMatch(/SKIP/);
    expect(check).toContain(">&2");
    expect(check).not.toContain("--update-allow");
    const step7 = norm081(step7Slice081());
    expect(step7).toMatch(/SKIP/i);
    expect(step7).toContain("stderr");
  });

  test("test_rust_gate_non_rust_unchanged", () => {
    // CORE stays stack-neutral and the universal template carries no Rust
    // pointer; the literal mandate is Rust-only doctrine.
    const template081 = read081("templates/AGENTS.md");
    const core081 = norm081(
      template081.slice(
        template081.indexOf("## CORE"),
        template081.indexOf("## POINTERS"),
      ),
    );
    expect(core081).not.toContain(RUST_GATE_SENTENCE);
    const project081 = norm081(
      template081.slice(template081.indexOf("## PROJECT")),
    );
    expect(project081).not.toMatch(/Rust|cargo\/Rust|structural gate|init doctrine/i);
    expect(project081).toContain("`<placeholder>`");
    expect(project081).not.toContain(RUST_GATE_SENTENCE);
    const nested = domainSkillsNestedSlice081();
    expect(nested).not.toContain(RUST_GATE_SENTENCE);
    expect(nested).not.toContain("deslop-please");
    const cited = [...nested.matchAll(/`([a-z0-9][a-z0-9-]*)`/g)].map(
      (m) => m[1],
    );
    expect(cited.length).toBeGreaterThan(0);
    expect(cited.filter((name) => !INSTALLED_SKILLS.has(name))).toEqual([]);
    // pre-existing installed-skill pins survive the Rust-family extension
    expect(INSTALLED_SKILLS.has("rust-crate-architecture")).toBe(true);
    expect(INSTALLED_SKILLS.has("deslop-please")).toBe(false);
    expect(REVIEWER).not.toContain("unsafe-checker");
    expect(INIT_T1).not.toContain("unsafe-checker");
    const step1 = norm081(step1Slice081());
    expect(step1).toContain("modern-web-guidance");
    expect(step1).toContain("security-audit");
  });

  test("test_rust_gate_accretion_guard", () => {
    const lint = spawnSync(
      "bash",
      ["scripts/agents-lint.sh", "templates/AGENTS.md"],
      { encoding: "utf8" },
    );
    expect(lint.status, lint.stdout + lint.stderr).toBe(0);
    // existing accretion pins still hold after the fold
    expect(REVIEWER.split("\n").length).toBeLessThanOrEqual(REVIEWER_LINE_CEILING);
    expect(topHeadingCount081()).toBe(7);
    expect(REVIEWER).toContain(BUDGET);
    expect(REVIEWER).toContain(CITE);
    expect(WORKER).toContain(BUDGET);
    // the wired suite is the one that must stay green: the mandate landed in
    // the three Rust-only doctrine placements without growing the prompt
    // surface; the universal template stays Rust-free
    for (const p of RUST_GATE_PLACEMENTS.filter(
      (p) => p !== "templates/AGENTS.md",
    )) {
      expect(norm081(read081(p)), `mandate missing from ${p}`).toContain(
        RUST_GATE_SENTENCE,
      );
    }
    const template081 = read081("templates/AGENTS.md");
    const templateProject081 = norm081(
      template081.slice(template081.indexOf("## PROJECT")),
    );
    expect(templateProject081).not.toMatch(/Rust|structural gate|init doctrine/i);
    expect(templateProject081).not.toContain(RUST_GATE_SENTENCE);
  });

  test("test_rust_gate_no_forbidden_changes", () => {
    const changed = changedPaths081();
    // Plan 20261124-081 TASK 3 owns the docs surface; its README, architecture,
    // canon, and regenerated budget are legitimate churn, not TASK 1 drift.
    // TASK 4 owns the live judge schema, extractor, init doctrine, universal
    // template, docs and budgets; those are legitimate churn as well.
    const forbidden = [
      "CHANGELOG.md",
      "scripts/profile-lint.sh",
      "scripts/flow-gates.mjs",
      "scripts/check-tree.mjs",
      "scripts/agents-lint.sh",
      "scripts/docs-lint.sh",
      ".deslop-please.allow",
    ];
    // Later plans own these launcher tasks: 084 TASK 2 added design-matrix,
    // 085 TASK 2 added bench-workflow-loop, 089 TASK 1 added ship-check.
    // Every other .mise/tasks/ path stays forbidden for the older boundary pin.
    const newerTasks = new Set([
      ".mise/tasks/design-matrix",
      ".mise/tasks/bench-workflow-loop",
      ".mise/tasks/ship-check",
      ".mise/tasks/bench-gates",
    ]);
    expect(
      changed.filter(
        (p) =>
          forbidden.includes(p)
          || /\.allow$/.test(p)
          || (p.startsWith(".mise/tasks/") && !newerTasks.has(p)),
      ),
    ).toEqual([]);
    for (const task of newerTasks) {
      expect(fs.existsSync(task), `shipped launcher task missing: ${task}`).toBe(
        true,
      );
    }
    // the boundary check is non-vacuous: the contracted wiring landed
    expect(changed).toContain(TEST_FILE_081);
    expect(changed).toContain("extensions/index.ts");
    for (const p of RUST_GATE_PLACEMENTS) expect(changed).toContain(p);
    expect(fs.existsSync(".deslop-please.allow")).toBe(false);
  }, 30_000);
});

// --- plan 20261124-081 TASK 4 — universal template must stay Rust-free ---
const NON_RUST_FIXTURE_081: Record<string, string> = {
  "README.md": "# fixture-app\n\nA small TypeScript CLI maintained by one team.\n",
  "package.json": JSON.stringify({
    name: "fixture-app",
    scripts: { test: "bun test", lint: "bunx eslint ." },
  }),
  "src/index.ts": "export const main = () => 0;\n",
  "tests/app.test.ts": "test(\"app\", () => {});\n",
  "docs/architecture.md": "# Architecture\n\nSingle-entry CLI.\n",
  "CONTRIBUTING.md": "# Contributing\n\nbun test before push.\n",
  "scripts/agents-lint.sh": "#!/usr/bin/env bash\n",
};

const RUST_FIXTURE_081: Record<string, string> = {
  "README.md": "# fixture-rs\n\nA small Rust CLI.\n",
  "Cargo.toml": "[package]\nname = \"fixture-rs\"\nversion = \"0.1.0\"\n",
  "src/main.rs": "fn main() {}\n",
  "docs/architecture.md": "# Architecture\n\nSingle-crate CLI.\n",
  "CONTRIBUTING.md": "# Contributing\n\ncargo test before push.\n",
  "scripts/agents-lint.sh": "#!/usr/bin/env bash\n",
};

function stagedRepo081(files: Record<string, string>): string {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "non-rust-charter-"));
  for (const [rel, content] of Object.entries(files)) {
    const target = path.join(root, rel);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, content);
  }
  return root;
}

async function charterFor081(root: string): Promise<string> {
  const ctx = buildAdoptContext(root);
  const result = await extractAdoptDraft(recordedAdoptBackend(root), ctx);
  if (!result.draft) throw new Error(`adopt draft skipped: ${result.reason}`);
  const written = writeAdoptDrafts(root, result.draft);
  return fs.readFileSync(written.charter, "utf8");
}

/** Byte-for-byte output of the universal template for a non-Rust adopt
 *  before plan 081: no Rust pointer, no Rust gate sentence, only slot fills. */
const PRE_PLAN_NON_RUST_CHARTER_081 = [
  "## CORE (binding)",
  "",
  "- Command entrypoint: repo-root `.mise/tasks` file tasks;",
  "  use `mise run <task>` for gates.",
  "- Containment: work only within your task's Allowed Changes; anything else is reported, never fixed.",
  "- Commits: workers never commit, merge, or push; a gate commits after review passes.",
  "- Refactor first: extend existing structure before adding new surface.",
  "- TDD: write the failing test with the change, not after; keep the suite green.",
  "- Resources: before any test suite or build, verify free CPU and RAM",
  "  (`free -h` + load average); constrained or many parallel runs → defer",
  "  or serialize.",
  "- Subtract first: prefer deleting or simplifying over adding.",
  "- Root causes: fix causes, not symptoms; never patch around a defect.",
  "- Docs discipline: docs describe current state; history lands only in",
  "  CHANGELOG.md.",
  "",
  "## POINTERS",
  "",
  "- Project overview (what this is, who it serves): `README.md`",
  "- Build and test (commands, fixtures): `package.json`",
  "  (prefer `mise run <task>` file tasks when present)",
  "- Architecture and docs index (map, ADRs): `docs/architecture.md`",
  "- Conventions (style, docs policy): `CONTRIBUTING.md`",
  "",
  "## PROJECT",
  "",
  "- Adopted <DATE> by /init --adopt — project rules pending the owner's review; the judge",
  "  DRAFTED this charter and the deterministic lints verified the paths",
  "  (see .workflows/charter-pointers.draft.md).",
  "- Review pointers cite the TypeScript (npm) skill family: security-audit.",
  "",
].join("\n");

const dateAgnostic081 = (text: string) => text.replace(/\b\d{4}-\d{2}-\d{2}\b/g, "<DATE>");

describe("prompt doctrine — universal template parity (TASK 4, plan 20261124-081)", () => {
  test("test_non_rust_template_no_pointer", async () => {
    const template = read081("templates/AGENTS.md");
    expect(template, "the universal template must not carry a Rust-specific pointer").not.toMatch(
      /\bRust\b|deslop-please|structural gate|cargo\/Rust/i,
    );

    const nonRust = await charterFor081(stagedRepo081(NON_RUST_FIXTURE_081));
    const expected = PRE_PLAN_NON_RUST_CHARTER_081.replace(
      "<DATE>",
      new Date().toISOString().slice(0, 10),
    );
    expect(
      dateAgnostic081(nonRust),
      "non-Rust charter must stay byte-identical to the pre-plan output",
    ).toBe(dateAgnostic081(expected));

    // The conditional gate still lands where Rust is actually detected.
    const rustCharter = await charterFor081(stagedRepo081(RUST_FIXTURE_081));
    expect(rustCharter).toContain(RUST_GATE_SENTENCE);
    for (const p of [
      "agents/reviewer.md",
      "skills/init/SKILL.md",
      "templates/DOCS-POLICY.md",
    ]) {
      expect(norm081(read081(p)), `Rust doctrine missing from ${p}`).toContain(
        RUST_GATE_SENTENCE,
      );
    }
  });
});
