import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ROOT = path.resolve(import.meta.dir, "..");
const LAUNCHER = path.join(ROOT, "scripts", "wf.sh");
const MISE_TASK = path.join(ROOT, ".mise", "tasks", "design-matrix");
const FIXTURE_DIR = path.join(ROOT, "tests", "fixtures", "design-matrix");
const FIXTURE_REL = path.posix.join("tests", "fixtures", "design-matrix");

// The checker is exercised through the documented command surface, not through
// an invented module API. Exit codes are part of the contract: 0 clean,
// 1 malformed or coupled-as-declared, 2 tool error.
function check(fixture: string) {
  const result = spawnSync(
    "bash",
    [LAUNCHER, "design-matrix", "check", path.posix.join(FIXTURE_REL, fixture)],
    { cwd: ROOT, encoding: "utf8" },
  );
  if (result.error) throw result.error;
  return { ...result, output: `${result.stdout ?? ""}\n${result.stderr ?? ""}` };
}

// Content, path, mode and mtime: rewriting a file with identical bytes still
// counts as a write, and a new or removed file changes the tree snapshot.
function snapshotTree(dir: string): Record<string, string> {
  const entries: Record<string, string> = {};
  const walk = (current: string): void => {
    const children = fs.readdirSync(current, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name));
    for (const child of children) {
      const full = path.join(current, child.name);
      const rel = path.relative(dir, full).split(path.sep).join("/");
      if (child.isDirectory()) {
        entries[`${rel}/`] = "dir";
        walk(full);
        continue;
      }
      const bytes = fs.readFileSync(full);
      const stat = fs.statSync(full);
      entries[rel] = [
        createHash("sha256").update(bytes).digest("hex"),
        stat.size,
        stat.mode,
        stat.mtimeMs,
      ].join(":");
    }
  };
  walk(dir);
  return entries;
}

describe("design matrix checker (plan 20261128-084 TASK 2)", () => {
  test("test_diagonal_matrix", () => {
    const result = check("diagonal.md");
    expect(result.output).toMatch(/\bdiagonal\b/);
    expect(result.status).toBe(0);
  });

  test("test_lower_triangular_matrix", () => {
    const result = check("lower.md");
    expect(result.output).toMatch(/\blower-triangular\b/);
    expect(result.status).toBe(0);
  });

  test("test_upper_triangular_matrix", () => {
    const result = check("upper.md");
    expect(result.output).toMatch(/\bupper-triangular\b/);
    expect(result.status).toBe(0);
  });

  test("test_coupled_matrix", () => {
    const result = check("coupled.md");
    expect(result.output).toMatch(/\bcoupled-as-declared\b/);
    expect(result.status).toBe(1);
  });

  test("test_malformed_matrix", () => {
    const cases: Array<[string, RegExp[]]> = [
      ["malformed-duplicate-dp.md", [/duplicate/i, /\bdp\b/i]],
      ["malformed-unknown-mark.md", [/unknown/i, /mark/i]],
    ];
    for (const [fixture, needles] of cases) {
      const result = check(fixture);
      for (const needle of needles) expect(result.output).toMatch(needle);
      expect(result.status).toBe(1);
    }
  });

  test("test_order_dependence_warning", () => {
    const result = check("coupled.md");
    const output = result.output.toLowerCase();
    expect(output).toMatch(/\brelative\b[\s\S]{0,80}\bdeclared(?:\s+fr\/dp)?\s+order\b/);
    expect(result.status).toBe(1);
  });

  test("test_checker_never_writes", () => {
    const before = snapshotTree(FIXTURE_DIR);
    const result = check("lower.md");
    expect(result.status).toBe(0);
    expect(snapshotTree(FIXTURE_DIR)).toEqual(before);

    // Same command through both surfaces: usage advertises the verb, the
    // launcher dispatches to the package-owned script, and the mise file task
    // forwards argv to the launcher without renaming or adding flags.
    const launcher = fs.readFileSync(LAUNCHER, "utf8");
    expect(launcher).toMatch(/^\s*design-matrix\s+scripts\/design-matrix\.mjs\s*$/m);
    expect(launcher).toMatch(/\bdesign-matrix\)\s+exec\s+(?:node|bun)\s+"\$root\/scripts\/design-matrix\.mjs"\s+"\$@"/);
    const usage = spawnSync("bash", [LAUNCHER], { cwd: ROOT, encoding: "utf8" });
    expect(usage.status).toBe(2);
    expect(`${usage.stdout ?? ""}${usage.stderr ?? ""}`).toContain("design-matrix");

    expect(fs.existsSync(MISE_TASK)).toBe(true);
    const task = fs.readFileSync(MISE_TASK, "utf8");
    expect(task.startsWith("#!/usr/bin/env bash\n")).toBe(true);
    expect(fs.statSync(MISE_TASK).mode & 0o111).not.toBe(0);
    expect(task).toContain("set -euo pipefail");
    expect(task).toMatch(/^#MISE description="[^"]+"$/m);
    expect(task).toMatch(/^# Usage: mise run design-matrix$/m);
    expect(task).toContain(`./scripts/wf.sh design-matrix "$@"`);

    const sandbox = fs.mkdtempSync(path.join(os.tmpdir(), "dm-launcher-"));
    try {
      const scriptsDir = path.join(sandbox, "scripts");
      fs.mkdirSync(scriptsDir, { recursive: true });
      const copiedLauncher = path.join(scriptsDir, "wf.sh");
      fs.copyFileSync(LAUNCHER, copiedLauncher);
      fs.writeFileSync(
        path.join(scriptsDir, "design-matrix.mjs"),
        "console.log(JSON.stringify(process.argv.slice(2)))\n",
      );
      const args = ["check", "two words.md"];
      const forwarded = spawnSync("bash", [copiedLauncher, "design-matrix", ...args], {
        cwd: sandbox,
        encoding: "utf8",
      });
      expect(forwarded.status).toBe(0);
      expect(JSON.parse(forwarded.stdout.trim())).toEqual(args);
    } finally {
      fs.rmSync(sandbox, { recursive: true, force: true });
    }
  });
});
