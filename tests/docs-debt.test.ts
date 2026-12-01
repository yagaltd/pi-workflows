/**
 * Docs-debt pins (plan 20261201-091 TASK 2) — content-fact pins.
 *
 * Run: bun test tests/docs-debt.test.ts
 */

import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ROOT = process.cwd();
const read = (p: string): string => fs.readFileSync(path.join(ROOT, p), "utf8");

const README = read("README.md");
const ARCH = read("docs/architecture.md");
const SHAPES = read("agents/dispatch-shapes.md");
const NEXT = read("prompts/next.md");

/** Slice one `## heading` section up to the next `## heading`. */
function section(raw: string, heading: string): string {
  const start = raw.indexOf(heading);
  expect(start).toBeGreaterThanOrEqual(0);
  const end = raw.indexOf("\n## ", start + heading.length);
  return raw.slice(start, end === -1 ? raw.length : end);
}

/** Whitespace-normalized copy so wrapped lines still match one pattern. */
const flat = (raw: string): string => raw.replace(/\s+/g, " ");

describe("docs debt (plan 20261201-091 TASK 2)", () => {
  test("test_baseline_regenerated", () => {
    // A fresh regeneration in a temp copy of the doc surface must equal
    // the committed budget byte-for-byte (gate-written, never hand-edited).
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "docs-debt-"));
    try {
      // Full tree (relative links resolve against it) minus VCS/deps.
      fs.cpSync(ROOT, tmp, {
        recursive: true,
        filter: (src) => {
          const rel = path.relative(ROOT, src);
          const top = rel.split(path.sep)[0];
          return top !== ".git" && top !== "node_modules";
        },
      });
      const res = spawnSync(
        "mise",
        [
          "exec",
          "--cd",
          ROOT,
          "--",
          "bash",
          path.join(tmp, "scripts", "docs-lint.sh"),
          "--write-baseline",
        ],
        { cwd: tmp, encoding: "utf8", env: process.env },
      );
      expect(res.status, `signal=${res.signal} error=${res.error} stderr=${res.stderr}`).toBe(0);
      const fresh = fs.readFileSync(path.join(tmp, "scripts", "docs-lint-baseline.json"));
      const committed = fs.readFileSync(path.join(ROOT, "scripts", "docs-lint-baseline.json"));
      expect(fresh.equals(committed)).toBe(true);
    } finally {
      fs.rmSync(tmp, { recursive: true, force: true });
    }
  }, 120_000);

  test("test_readme_documents_new_gates", () => {
    // README Gates section names the bench harness …
    expect(README).toContain("mise run bench-gates");
    // … and states the mechanical settle default (wrapped-safe).
    expect(flat(README)).toMatch(/settle judge defaults to deterministic mechanical findings/);
  });

  test("test_architecture_sentence_and_budgets", () => {
    // The gate-chain paragraph carries the derived-pins/task-scoped sentence.
    expect(flat(ARCH)).toMatch(/derive from committed content at runtime/);
    expect(flat(ARCH)).toMatch(/task checks are task-scoped/);
    // Every section total is within budget: totals equal the sum of their
    // recorded per-file budgets (internally consistent, gate-written).
    const baseline = JSON.parse(read("scripts/docs-lint-baseline.json"));
    expect(baseline.generated_by).toBe("bash scripts/docs-lint.sh --write-baseline");
    const sections = baseline.sections as Record<string, { total: number; files: Record<string, number> }>;
    for (const [name, sec] of Object.entries(sections)) {
      const sum = Object.values(sec.files).reduce((a, b) => a + b, 0);
      expect(sec.total, name).toBe(sum);
    }
  });

  test("test_t1_followup_touchups", () => {
    // No stale "sequential worker→reviewer" shape-name reference remains
    // (wrapped across lines counts — normalize whitespace first).
    expect(flat(SHAPES)).not.toMatch(/sequential worker→reviewer/i);
    // prompts/next.md no longer calls that shape the default.
    const line21 = NEXT.split("\n")[20];
    expect(line21, "prompts/next.md line 21").toBeDefined();
    expect(line21).not.toMatch(/Sequential worker→reviewer/i);
    // The parallel-wave section states its reviewer runs post-merge (or
    // carries an explicit exemption note).
    const wave = section(SHAPES, "## Parallel worker wave");
    expect(wave).toMatch(/post-merge|exempt/i);
  });
});
