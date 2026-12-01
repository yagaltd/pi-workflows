/**
 * Declaration registry — plan 20261201-091, TASK 4 (tests-only red contract).
 *
 * Contract: .workflows/specs/task-4.spec. The registry
 * (scripts/declared-surfaces.ts) derives the allowed set from archived/live
 * plan `**Allowed**` lines + spec `### Allowed Changes` bullets + SHIP_OWNED.
 * This file pins its detection power (a declared path accepted, a seeded fake
 * path rejected), the two final-integration guards calling the registry
 * instead of the hardcoded per-plan allowlist blocks, and that the registry
 * stays strictly derived and fast.
 *
 * Selectors carried here (verbatim from task-4.spec Completion Criteria):
 *   test_declared_path_accepted
 *   test_undeclared_path_rejected
 *   test_guards_use_registry
 *   test_registry_derived_and_fast
 *
 * Hermetic: no network, no model — local filesystem + local git only.
 */

import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dir, "..");
const REGISTRY_REL = "scripts/declared-surfaces.ts";
const GUARDS_FILE_REL = "tests/final-integration.test.ts";
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

// The one hand-maintained constant the registry may carry (task-4.spec
// Decisions: union with the existing SHIP_OWNED constant).
const SHIP_OWNED = new Set([
  "CHANGELOG.md",
  "package.json",
  "README.md",
  "docs/architecture.md",
  "docs/canon.md",
]);

// Given (test 1): an archived plan Allowed entry. Plan 20261127-083 TASK 1
// declares `mise.toml` on its `**Allowed**` line; the file exists in git
// history; no wildcard, spec bullet, or live-plan entry covers it, and it is
// not SHIP-owned — so a true can only come from parsing the archived plan.
const ARCHIVED_PLAN_REL = ".workflows/archive/done/20261127-083-formatter-gate/plan.md";
const DECLARED_FIXTURE = "mise.toml";

// Given (test 2): a seeded fake path that no plan or spec declares. The seed
// lives under fixtures/ because no plan Allowed entry declares `fixtures/`
// itself (only fixtures/workflow-loop/** and fixtures/evals/packs/**).
const SEEDED_FAKE = "fixtures/seeded-undeclared/never-declared-by-any-plan.ts";

async function loadRegistry(): Promise<{ isDeclared: (p: string) => boolean }> {
  try {
    const mod = await import("../scripts/declared-surfaces");
    return mod as { isDeclared: (p: string) => boolean };
  } catch (error) {
    throw new Error(
      `${REGISTRY_REL} is absent or not importable — the registry seam does not exist yet: ${String(error)}`,
    );
  }
}

/** Every file under .workflows/ (plans, specs, archives) as relative/text pairs. */
function workflowsTexts(): { rel: string; text: string }[] {
  const out: { rel: string; text: string }[] = [];
  const walk = (abs: string, rel: string) => {
    let entries: fs.Dirent[];
    try {
      entries = fs.readdirSync(abs, { withFileTypes: true });
    } catch {
      return;
    }
    for (const entry of entries) {
      const childAbs = path.join(abs, entry.name);
      const childRel = `${rel}/${entry.name}`;
      if (entry.isDirectory()) {
        walk(childAbs, childRel);
        continue;
      }
      if (!entry.isFile()) continue;
      try {
        if (fs.statSync(childAbs).size > 2 * 1024 * 1024) continue;
        out.push({ rel: childRel, text: fs.readFileSync(childAbs, "utf8") });
      } catch {
        // unreadable entry — irrelevant to declaration coverage
      }
    }
  };
  walk(path.join(ROOT, ".workflows"), ".workflows");
  return out;
}

/** Every declared entry: plan `**Allowed**` lines + spec `### Allowed Changes` bullets. */
function declarationEntries(files: { rel: string; text: string }[]): string[] {
  const entries: string[] = [];
  for (const { rel, text } of files) {
    const lines = text.split("\n");
    for (const line of lines) {
      const plan = line.match(/^\s*-\s*\*\*Allowed\*\*:\s*(.*)$/);
      if (plan) entries.push(...plan[1].split(/[,;]/));
    }
    if (!rel.endsWith(".spec")) continue;
    let inAllowed = false;
    for (const line of lines) {
      if (/^#{2,4}\s+Allowed Changes\s*$/.test(line)) {
        inAllowed = true;
        continue;
      }
      if (/^#{1,4}\s/.test(line)) {
        inAllowed = false;
        continue;
      }
      if (!inAllowed) continue;
      const bullet = line.match(/^\s*-\s+(.*)$/);
      if (bullet) entries.push(bullet[1]);
    }
  }
  return entries.map((entry) => entry.trim());
}

/** Does a declared entry cover the target by equality, `**` prefix, or bare dir? */
function declarationCovers(entry: string, target: string): boolean {
  const norm = entry
    .replace(/`/g, "")
    .replace(/\s*\(.*$/, "")
    .trim()
    .replace(/\/$/, "");
  if (norm === target) return true;
  if (norm === "*" || norm === "**") return true;
  if (norm.endsWith("**")) return target.startsWith(norm.slice(0, -2));
  if (!norm.includes("*")) return target.startsWith(`${norm}/`);
  return false;
}

/** Body of the named test registration, brace-matched with string/comment awareness. */
function testBody(src: string, name: string): string {
  const nameIdx = src.indexOf(`"${name}"`);
  if (nameIdx === -1) return "";
  const openIdx = src.indexOf("{", nameIdx);
  if (openIdx === -1) return "";
  let depth = 0;
  let quote: string | null = null;
  for (let i = openIdx; i < src.length; i++) {
    const c = src[i];
    if (quote) {
      if (c === "\\") {
        i += 1;
        continue;
      }
      if (c === quote) quote = null;
      continue;
    }
    if (c === "\"" || c === "'" || c === "`") {
      quote = c;
      continue;
    }
    if (c === "/" && src[i + 1] === "/") {
      const nl = src.indexOf("\n", i);
      i = nl === -1 ? src.length : nl;
      continue;
    }
    if (c === "/" && src[i + 1] === "*") {
      const end = src.indexOf("*/", i + 2);
      i = end === -1 ? src.length : end + 1;
      continue;
    }
    if (c === "{") depth += 1;
    if (c === "}") {
      depth -= 1;
      if (depth === 0) return src.slice(openIdx, i + 1);
    }
  }
  return "";
}

/** All `[...]` literal bodies with their open-bracket offsets (string/comment aware). */
function arrayBodies(src: string): { start: number; body: string }[] {
  const out: { start: number; body: string }[] = [];
  const stack: number[] = [];
  let quote: string | null = null;
  for (let i = 0; i < src.length; i++) {
    const c = src[i];
    if (quote) {
      if (c === "\\") {
        i += 1;
        continue;
      }
      if (c === quote) quote = null;
      continue;
    }
    if (c === "\"" || c === "'" || c === "`") {
      quote = c;
      continue;
    }
    if (c === "/" && src[i + 1] === "/") {
      const nl = src.indexOf("\n", i);
      i = nl === -1 ? src.length : nl;
      continue;
    }
    if (c === "/" && src[i + 1] === "*") {
      const end = src.indexOf("*/", i + 2);
      i = end === -1 ? src.length : end + 1;
      continue;
    }
    if (c === "[") stack.push(i);
    if (c === "]") {
      const start = stack.pop();
      if (start !== undefined) out.push({ start, body: src.slice(start + 1, i) });
    }
  }
  return out;
}

/**
 * Heuristic for a hand-maintained path array (the thing the registry must
 * not carry): any `[...]` literal — other than the SHIP_OWNED declaration —
 * holding 3+ quoted repo file entries (contains `/`, dotted file name, no
 * glob `*`). Source-location arrays (directories) and glob constants never
 * trip it; the historical allowlists (10–70 file entries) always do.
 */
function handMaintainedPathArrays(src: string): string[] {
  let shipBodyStart = -1;
  const decl = src.match(/SHIP_OWNED\s*(?:[:=][^=\n]*?)?=\s*(?:new\s+Set(?:<[^>]*>)?\s*\(\s*)?\[/);
  if (decl && decl.index !== undefined) {
    shipBodyStart = decl.index + decl[0].lastIndexOf("[");
  }
  const flagged: string[] = [];
  for (const { start, body } of arrayBodies(src)) {
    if (start === shipBodyStart) continue;
    const entries = [...body.matchAll(/"([^"\n]*)"|'([^'\n]*)'|`([^`\n]*)`/g)].map(
      (m) => m[1] ?? m[2] ?? m[3] ?? "",
    );
    const files = entries.filter((entry) => {
      if (!entry.includes("/") || entry.includes("*")) return false;
      const last = entry.slice(entry.lastIndexOf("/") + 1);
      return last.includes(".");
    });
    if (files.length >= 3) flagged.push(files.slice(0, 5).join(", "));
  }
  return flagged;
}

describe("declaration registry (plan 20261201-091 TASK 4)", () => {
  test("test_declared_path_accepted", async () => {
    // Premise: the fixture really is an archived plan Allowed entry, and the
    // allowed file really exists in git history.
    const plan = read(ARCHIVED_PLAN_REL);
    expect(plan, `${ARCHIVED_PLAN_REL} must declare the fixture on an Allowed line`).toMatch(
      /^\s*-\s*\*\*Allowed\*\*:[^\n]*\bmise\.toml\b/m,
    );
    const head = spawnSync("git", ["cat-file", "-e", `HEAD:${DECLARED_FIXTURE}`], {
      cwd: ROOT,
      encoding: "utf8",
    });
    expect(head.status, `HEAD:${DECLARED_FIXTURE} missing from git history: ${head.stderr}`).toBe(0);
    expect(
      SHIP_OWNED.has(DECLARED_FIXTURE),
      "fixture must not be SHIP-owned — the true has to come from plan parsing",
    ).toBe(false);

    const { isDeclared } = await loadRegistry();
    expect(typeof isDeclared).toBe("function");
    expect(isDeclared(DECLARED_FIXTURE)).toBe(true);
  });

  test("test_undeclared_path_rejected", async () => {
    // Premise: no plan or spec declares the seed — neither by exact path nor
    // by any covering wildcard/directory entry.
    const files = workflowsTexts();
    const mentions = files
      .filter(({ text }) => text.includes(SEEDED_FAKE))
      .map(({ rel }) => rel);
    expect(mentions, "seed premise broken — a .workflows file names the fake path").toEqual([]);
    const covering = declarationEntries(files).filter((entry) => declarationCovers(entry, SEEDED_FAKE));
    expect(
      covering,
      `seed premise broken — a declaration covers ${SEEDED_FAKE}; pick another seed`,
    ).toEqual([]);

    const { isDeclared } = await loadRegistry();
    expect(typeof isDeclared).toBe("function");
    expect(isDeclared(SEEDED_FAKE)).toBe(false);
  });

  test("test_guards_use_registry", () => {
    const src = read(GUARDS_FILE_REL);

    // Both guards call the registry.
    expect(src, "final-integration must reference the registry module").toMatch(
      /declared-surfaces/,
    );
    for (const guard of ["test_no_behavior_or_history_rewrite", "test_final_review_fixes_green"]) {
      const body = testBody(src, guard);
      expect(body, `${GUARDS_FILE_REL}: guard ${guard} not found`).not.toBe("");
      expect(body, `${guard} must call the registry (isDeclared)`).toMatch(/\bisDeclared\s*\(/);
    }

    // No per-plan hardcoded allowlist block remains: every `// Plan <id>
    // declared surface(s)` marker of the six blocks must be gone.
    const markers = src.match(/\/\/ Plan \d{8}-\d{3}[^\n]*declared surfaces?/g) ?? [];
    expect(markers, "per-plan 'declared surfaces' allowlist blocks must be deleted").toEqual([]);
  });

  test("test_registry_derived_and_fast", () => {
    expect(fs.existsSync(path.join(ROOT, REGISTRY_REL)), `${REGISTRY_REL} must exist`).toBe(true);
    const src = read(REGISTRY_REL);

    // Strictly derived: SHIP_OWNED is the only hand-maintained path constant.
    expect(src, "the script must reference the SHIP_OWNED constant").toMatch(/\bSHIP_OWNED\b/);
    expect(
      handMaintainedPathArrays(src),
      `${REGISTRY_REL}: hand-maintained path array beyond SHIP_OWNED`,
    ).toEqual([]);

    // One full (cold) parse under the pinned 1s ceiling, measured in a fresh
    // process so the per-process memoized cache cannot make it vacuous.
    const registryPath = path.join(ROOT, REGISTRY_REL);
    const probe = `
const t0 = performance.now();
const mod = await import(${JSON.stringify(registryPath)});
if (typeof mod.isDeclared !== "function") {
  console.error("isDeclared is not exported");
  process.exit(2);
}
mod.isDeclared(${JSON.stringify(DECLARED_FIXTURE)});
process.stdout.write(String(performance.now() - t0));
`;
    const run = spawnSync("bun", ["-e", probe], {
      cwd: ROOT,
      encoding: "utf8",
      timeout: 60_000,
    });
    expect(run.status, `cold-parse probe failed:\n${run.stdout}\n${run.stderr}`).toBe(0);
    const ms = Number(run.stdout.trim());
    expect(Number.isFinite(ms), `cold-parse probe printed no duration: ${run.stdout}`).toBe(true);
    expect(ms, `one cold parse took ${ms}ms — pinned ceiling 1000ms`).toBeLessThan(1000);
  }, 60_000);
});
