/**
 * Path-hygiene gate + policy (plan 20261201-088 TASK 2, spec
 * `.workflows/specs/task-2.spec`):
 *
 *   test_drift_section_rejects_home_paths — a temp repo whose tracked file
 *     carries a seeded absolute personal path makes `bash scripts/check-drift.sh`
 *     exit non-zero and print the offending file:line.
 *   test_drift_section_present_and_clean — on this repo the numbered section
 *     heading is present and the gate finishes CLEAN.
 *   test_agents_md_hygiene_policy_line — AGENTS.md CORE records the squash
 *     merge rule, the single human identity, and the no-personal-path rule,
 *     and agents-lint keeps it inside the 60-line budget.
 *   test_no_history_rewrite_side_effects — check-drift.sh, AGENTS.md and this
 *     test file invoke no history-rewrite operation.
 *
 * Self-constraint: this file never carries a contiguous personal-path
 * literal — the seeded path is assembled from fragments at runtime, so the
 * gate it pins cannot flag the very test that pins it.
 */

import { afterAll, describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const ROOT = join(import.meta.dir, "..");
const DRIFT = join(ROOT, "scripts", "check-drift.sh");
const AGENTS_LINT = join(ROOT, "scripts", "agents-lint.sh");
const AGENTS = join(ROOT, "AGENTS.md");
const SELF = join(import.meta.dir, "history-hygiene.test.ts");

/**
 * The seeded personal path, assembled at runtime from fragments. Nothing in
 * this file matches the gate's own pattern (leading-slash form or slashless
 * `home/<user>` form), so the gate can never flag its own test.
 */
const seeded = ["", "home", "someone", "leak"].join("/");

const tmpDirs: string[] = [];

function tmp(): string {
  const dir = mkdtempSync(join(tmpdir(), "path-hygiene-"));
  tmpDirs.push(dir);
  return dir;
}

afterAll(() => {
  for (const dir of tmpDirs) rmSync(dir, { recursive: true, force: true });
});

function run(script: string, cwd: string) {
  return spawnSync("bash", [script], { cwd, encoding: "utf-8", timeout: 120_000 });
}

function git(dir: string, args: string[]) {
  return spawnSync("git", args, { cwd: dir, encoding: "utf-8", timeout: 30_000 });
}

// ── R1: a seeded personal path fails the gate with file:line evidence ────

describe("R1 — seeded personal path ⇒ non-zero exit with file:line", () => {
  test("test_drift_section_rejects_home_paths", () => {
    // The mechanism's own guard: the fragment-built path is absolute, yet no
    // contiguous literal of it lives in this file.
    expect(seeded.startsWith("/")).toBe(true);
    expect(seeded.split("/")[1]).toBe("home");
    expect(readFileSync(SELF, "utf8").includes(seeded)).toBe(false);

    const dir = tmp();
    // Copy the script tree so `bash scripts/check-drift.sh` runs with cwd =
    // the seeded temp repo — the invocation a maintainer would type.
    cpSync(join(ROOT, "scripts"), join(dir, "scripts"), { recursive: true });
    mkdirSync(join(dir, "notes"));
    writeFileSync(join(dir, "notes", "seeded-path.md"), `# seeded fixture\n\n- machine path: ${seeded}\n`);
    git(dir, ["init", "-q"]);
    git(dir, ["add", "-A"]);

    // Staged counts as tracked — the gate greps tracked files, and the
    // fixture must be one of them before the run.
    const tracked = git(dir, ["ls-files", "--", "notes/seeded-path.md"]);
    expect(tracked.stdout).toContain("notes/seeded-path.md");

    const result = run("scripts/check-drift.sh", dir);
    const out = `${result.stdout}${result.stderr}`;

    expect(result.status).toBeGreaterThan(0);
    expect(out).toMatch(/notes\/seeded-path\.md:\d+/);
  });
});

// ── R2: section 14 is present and green on this repository ───────────────

describe("R2 — path-hygiene section present and clean here", () => {
  test("test_drift_section_present_and_clean", () => {
    const result = run("scripts/check-drift.sh", ROOT);
    const out = `${result.stdout}${result.stderr}`;

    expect(out).toMatch(/==\s*14\.[^\n]*[Pp]ath[-\s][Hh]ygiene/);
    expect(result.status).toBe(0);
    expect(result.stdout).toContain("CLEAN — no drift.");
  });
});

// ── R3: AGENTS.md CORE carries the hygiene policy within budget ──────────

describe("R3 — AGENTS.md hygiene policy line", () => {
  test("test_agents_md_hygiene_policy_line", () => {
    const src = readFileSync(AGENTS, "utf8");
    const core = src.match(/## CORE([\s\S]*?)(?=\n## |$)/)?.[1] ?? "";
    expect(core.length).toBeGreaterThan(0);

    // subagent branch merges are squashed
    expect(core).toContain("--squash");
    // the single human identity (name or its email)
    expect(core).toMatch(/yagaltd|referryaga/);
    // the no-personal-path rule
    expect(core).toMatch(/personal/i);
    expect(core).toMatch(/paths?/i);

    const lint = spawnSync("bash", [AGENTS_LINT, "AGENTS.md"], {
      cwd: ROOT,
      encoding: "utf-8",
      timeout: 30_000,
    });
    expect(lint.status).toBe(0);

    // wc -l budget: at most 60 lines
    const lines = src.split("\n").length - (src.endsWith("\n") ? 1 : 0);
    expect(lines).toBeLessThanOrEqual(60);
  });
});

// ── R4: no history-rewrite side effects from this task's files ───────────

describe("R4 — no history-rewrite invocation in the three files", () => {
  test("test_no_history_rewrite_side_effects", () => {
    // Probe tokens are assembled at runtime from fragments: this file must
    // not carry any of them contiguously either.
    const probes = [
      ["git", "filter", "repo"].join("-"),
      ["filter", "repo"].join("-"),
      ["filter", "branch"].join("-"),
      ["force", "push"].join("-"),
      ["re", "base"].join(""),
    ];
    const targets = [DRIFT, AGENTS, SELF];

    for (const file of targets) {
      const text = readFileSync(file, "utf8");
      for (const probe of probes) {
        expect(text.includes(probe), `${file} must not invoke ${probe}`).toBe(false);
      }
    }
  });
});
