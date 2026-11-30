/**
 * Plan 20261130-086 TASK 1 — optional Ephyra checker declaration + doctrine.
 *
 * RED-for-new-selectors is the success signal for this tester wave: these
 * assertions pin the contract's five completion scenarios; no production,
 * docs, or config file is written here.
 *
 * Run: bun test tests/ephyra-optional-checker.test.ts
 */

import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SELF = fileURLToPath(import.meta.url);
const read = (rel: string): string => fs.readFileSync(path.join(ROOT, rel), "utf8");
const norm = (s: string): string => s.replace(/\s+/g, " ").trim();
const lines = (s: string): string[] => s.split(/\r?\n/);

// A checker is only opt-in when the guidance says it is conditional on being
// installed; bare "ephyra check" in a CI script or install recipe is not.
const INSTALLED = /(?:if|when|only when|once)\s+(?:ephyra\s+is\s+)?installed|installed\s+only/i;

function markdownTableRows(section: string): string[] {
  const rows: string[] = [];
  for (const line of lines(section)) {
    if (/^\s*\|/.test(line)) rows.push(line);
    else if (rows.length > 0) break; // table ended at the first non-row line
  }
  return rows;
}

function cell(row: string, index: number): string {
  return norm((row.split("|")[index] ?? "").trim());
}

function collectFiles(dir: string, ext?: RegExp): string[] {
  if (!fs.existsSync(dir)) return [];
  const found: string[] = [];
  const walk = (current: string): void => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile() && (!ext || ext.test(entry.name))) found.push(full);
    }
  };
  walk(dir);
  return found;
}

describe("ephyra optional checker — contract scenarios (plan 20261130-086 TASK 1)", () => {
  test("test_ephyra_optional_peer_declaration", () => {
    const pkg = JSON.parse(read("package.json")) as Record<string, any>;
    const lowerKeys = (value: unknown): string[] =>
      Object.keys((value ?? {}) as Record<string, unknown>).map((k) => k.toLowerCase());

    // Pin the metadata declaration exactly, and only in the optional lane.
    expect(pkg.optionalPeerDependencies?.ephyra).toBe(">=0.0.1");
    expect(lowerKeys(pkg.peerDependencies)).not.toContain("ephyra");

    // Optional means informational, never an install or a hard gate: no
    // required dependency lane and no package script that invokes the tool.
    for (const lane of ["dependencies", "devDependencies"]) {
      expect(lowerKeys(pkg[lane])).not.toContain("ephyra");
    }
    expect(norm(JSON.stringify(pkg.scripts ?? {}))).not.toMatch(/ephyra/i);
  });

  test("test_ephyra_reviewer_loud_skip", () => {
    const reviewer = read("agents/reviewer.md");
    const tierStart = reviewer.indexOf("## Tier 0");
    const tierEnd = reviewer.indexOf("## Tier 1");
    expect(tierStart).toBeGreaterThan(-1);
    expect(tierEnd).toBeGreaterThan(tierStart);
    const tier0 = reviewer.slice(tierStart, tierEnd);

    // Ephyra belongs to the existing property-test gate list, alongside the
    // bombadil pattern — not to a new silent or judge-only layer.
    const propertyAt = tier0.search(/property tests:/i);
    expect(propertyAt).toBeGreaterThan(-1);
    const gate = norm(
      lines(tier0.slice(propertyAt))
        .filter((line) => /ephyra|property tests:/i.test(line))
        .join(" "),
    );
    expect(gate).toMatch(/\bephyra\b/i);
    expect(gate).toMatch(/optional external checker/i);
    expect(gate).toMatch(/\babsent\b/i);
    expect(gate).toMatch(/\bloud SKIP\b/i);
    expect(gate).toMatch(/never\s+(?:a\s+)?PASS/i);
    expect(tier0).toMatch(/bombadil/i);
  });

  test("test_ephyra_plan_scope_boundary", () => {
    const plan = read("skills/plan/SKILL.md");
    const start = plan.indexOf("## Testing Strategy Assignment");
    expect(start).toBeGreaterThan(-1);
    const rows = markdownTableRows(plan.slice(start));
    expect(rows.length).toBeGreaterThan(3);

    const webRows = rows.filter((row) => /web\s*ui/i.test(cell(row, 1)));
    expect(webRows.length).toBe(1);
    expect(norm(webRows[0]!)).toMatch(/bombadil/i);
    expect(norm(webRows[0]!)).not.toMatch(/ephyra/i);

    const rustDomain = rows.filter((row) => /rust|domain logic/i.test(`${cell(row, 1)} ${cell(row, 2)}`));
    const stateful = rows.filter((row) => /state machine|stateful/i.test(`${cell(row, 1)} ${cell(row, 2)}`));
    const qualifies = (row: string): boolean => INSTALLED.test(norm(row));

    expect(
      rustDomain.some((row) => /ephyra/i.test(row) && qualifies(row)),
    ).toBe(true);
    expect(
      stateful.some((row) => /ephyra/i.test(row) && qualifies(row)),
    ).toBe(true);

    // Scope boundary: no blanket Ephyra assignment outside those two lanes.
    for (const row of rows.filter((row) => /ephyra/i.test(row))) {
      expect(
        /rust|domain logic|state machine|stateful/i.test(
          `${cell(row, 1)} ${cell(row, 2)}`,
        ),
      ).toBe(true);
    }
  });

  test("test_ephyra_add_feature_optional_check", () => {
    const skill = read("skills/add-feature/SKILL.md");
    const mentions = [...skill.matchAll(/ephyra/gi)];
    expect(mentions.length).toBeGreaterThan(0);

    const windows = mentions.map((match) => norm(skill.slice(Math.max(0, match.index - 160), match.index + 260)));
    const bounded = windows.find(
      (window) => /ephyra\s+(?:check|test)\b/i.test(window) && INSTALLED.test(window),
    );
    expect(bounded).toBeDefined();

    // Bounded guidance only: no auto-install recipe, explicit or implicit.
    expect(skill).not.toMatch(/cargo\s+install/i);
    for (const window of windows) {
      expect(window).not.toMatch(
        /\b(?:cargo|npm|pnpm|yarn|bun|bunx|npx|pip|uv)\b\s+(?:install|add|i)\b/i,
      );
    }
  });

  test("test_ephyra_artifacts_and_ci_boundary", () => {
    expect(fs.existsSync(path.join(ROOT, "skills"))).toBe(true);

    const ignored = lines(read(".gitignore"))
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
    expect(ignored.some((line) => /^\.ephyra\/?$/.test(line))).toBe(true);
    expect(ignored.some((line) => /^!\.ephyra/i.test(line))).toBe(false);

    // Hermetic test + automation surface: CI configs, scripts, mise tasks,
    // mise.toml and every other test except this file stay Ephyra-free. The
    // optional checker is never invoked by `bun test`, SHIP, or a gate.
    const automation = [
      ...collectFiles(path.join(ROOT, "scripts"), /\.(?:ts|js|mjs|cjs|sh|bash)$/),
      ...collectFiles(path.join(ROOT, ".mise", "tasks")),
      ...collectFiles(path.join(ROOT, ".github"), /\.(?:yml|yaml)$/),
      ...collectFiles(path.join(ROOT, "tests"), /\.(?:ts|js|mjs|cjs)$/),
      path.join(ROOT, "mise.toml"),
    ].filter((file) => {
      const absolute = path.resolve(file);
      return absolute !== path.resolve(SELF)
        && absolute !== path.join(ROOT, "tests", "ephyra-docs.test.ts")
        && fs.existsSync(file);
    });

    expect(automation.length).toBeGreaterThan(0);
    const cliInvocation = /\bephyra\b\s+(?:check|test|guide|visualize)\b/i;
    for (const file of automation) {
      expect(fs.readFileSync(file, "utf8"), `${path.relative(ROOT, file)} must not invoke Ephyra`).not.toMatch(
        cliInvocation,
      );
    }
  });
});
