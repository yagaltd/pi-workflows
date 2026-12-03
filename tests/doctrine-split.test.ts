/**
 * Task 5 (plan 20261201-091) — prompt-doctrine move-only split pins.
 *
 * The split does not exist yet: `tests/doctrine/` is absent until the Wave B
 * worker lands it, so the selectors below are RED by design at authoring
 * time. Hermetic: local file reads, `git show`, and one nested `bun test` of
 * the entry file — no network.
 *
 * Pinned assumptions (documented per the task contract):
 * - Pre-split original = the first commit behind master whose entry file
 *   is the monolith (not the barrel): derived at runtime by walking
 *   `master~N` until the barrel marker disappears. Works pre- and
 *   post-landing; no literal SHA (Tier-2 lesson: literal refs strand on
 *   history rewrites).
 * - Entry-suite ceiling: measured baseline wall time 39.98s (single run at
 *   authoring, master 36b4304); 2x ceiling ≈ 80s, pinned generously at
 *   120s per the task contract.
 * - Concatenation order = `tests/doctrine/*.ts` filenames sorted
 *   alphabetically, so era modules must be named in original file order
 *   (plan-id prefixes), and any shared helper module must sort first.
 *
 * Run: bun test tests/doctrine-split.test.ts
 */
import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

// ── shared helpers (start) ─────────────────────────────────────────────────
// Extracted verbatim by the authoring-time sanity check; keep this block
// self-contained (constants + pure functions only).

const ROOT = path.resolve(import.meta.dir, "..");
const ENTRY_REL = "tests/prompt-doctrine.test.ts";
const SPLIT_DIR = path.join(ROOT, "tests", "doctrine");
const BARREL_MARKER = "thin entry barrel";
function preSplitRef(): string {
  for (let i = 0; i < 500; i++) {
    const ref = i === 0 ? "master" : `master~${i}`;
    const r = spawnSync("git", ["show", `${ref}:${ENTRY_REL}`], {
      cwd: ROOT,
      encoding: "utf8",
    });
    if (r.status === 0 && r.stdout !== null && !r.stdout.includes(BARREL_MARKER)) {
      return ref;
    }
  }
  throw new Error(`pre-split monolith not found within 500 commits behind master (${ENTRY_REL})`);
}
const MASTER_REF = `${preSplitRef()}:${ENTRY_REL}`;
const ENTRY_SUITE_CEILING_MS = 120_000;
// Commit 39d8ff8 added a reviewed, hash-bounded carve-out to this split
// module. That is an approved post-split amendment, not move-only drift: the
// byte-identity check below reads its parent revision for this module ONLY
// when the marker is present. Any other change still fails verbatim.
const AMENDMENT_COMMIT = "39d8ff891f746738539094d681d9aa6817687ea9";
const AMENDED_MODULE = "tests/doctrine/21-20261124-081-rust-gate.ts";
const AMENDMENT_MARKER = "const exemptCommits = new Set([";
const AMENDED_BLOB = "501ee394af4c75e400055ef069da1f7b01bbfea7";

function gitShow(refPath: string): string {
  const r = spawnSync("git", ["show", refPath], {
    cwd: ROOT,
    encoding: "utf8",
  });
  if (r.status !== 0 || r.stdout === null) {
    throw new Error(
      `git show ${refPath} failed (status ${r.status}): ${r.stderr ?? ""}`,
    );
  }
  return r.stdout;
}

/** Sorted flat list of split modules; empty until the split lands. */
function splitModulePaths(): string[] {
  if (!fs.existsSync(SPLIT_DIR)) return [];
  return fs
    .readdirSync(SPLIT_DIR)
    .filter((f) => f.endsWith(".ts"))
    .sort()
    .map((f) => path.join(SPLIT_DIR, f));
}

function splitSources(): string[] {
  return splitModulePaths().map((p) => fs.readFileSync(p, "utf8"));
}

function splitSourcesForBodyCheck(): string[] {
  return splitModulePaths().map((p) => {
    const src = fs.readFileSync(p, "utf8");
    if (p === path.join(ROOT, AMENDED_MODULE) && src.includes(AMENDMENT_MARKER)) {
      const blob = spawnSync("git", ["hash-object", p], {
        cwd: ROOT,
        encoding: "utf8",
      }).stdout.trim();
      expect(blob, "amended module changed beyond its pinned commit").toBe(AMENDED_BLOB);
      return gitShow(`${AMENDMENT_COMMIT}^:${AMENDED_MODULE}`);
    }
    return src;
  });
}

interface Inventory {
  /** Fully-extracted selector names, or null when any name is dynamic. */
  names: string[] | null;
  /** Conservative count of top-level `test(` declarations. */
  topLevel: number;
}

/**
 * Selector inventory: names come from `test("..."` declarations (grep-style
 * line-start match). If extraction is incomplete — a dynamic/template name —
 * names is null and callers fall back to the conservative top-level
 * `test(` count (per the task contract).
 */
function inventory(sources: string[]): Inventory {
  const src = sources.join("\n");
  const topLevel = (src.match(/^[ \t]*test\(/gm) ?? []).length;
  const names = [...src.matchAll(/^[ \t]*test\(\s*"((?:[^"\\]|\\.)*)"/gm)].map(
    (m) => m[1] as string,
  );
  return { names: names.length === topLevel ? names : null, topLevel };
}

/**
 * Drop module-plumbing lines so a barrel split compares byte-identically
 * against the pre-split original:
 * - `import ...` statements (multi-line brace blocks included) → removed;
 * - pure re-export statements (`export { ... }`, `export * from ...`) →
 *   removed;
 * - `export <declaration>` → only the `export ` keyword is stripped, the
 *   declaration line itself stays (shared consts/functions must remain
 *   byte-identical to the original).
 * Body content — tests, assertions, comments, pin text — is never touched.
 */
function stripModuleLines(src: string): string {
  const out: string[] = [];
  let skipping = false;
  for (const line of src.split("\n")) {
    const trimmed = line.trimEnd();
    if (skipping) {
      // A statement opened on a previous line ends at its first `;` line
      // (valid import/export syntax never terminates earlier).
      if (trimmed.endsWith(";")) skipping = false;
      continue;
    }
    if (/^[ \t]*import\b/.test(line)) {
      if (!trimmed.endsWith(";")) skipping = true;
      continue;
    }
    if (/^[ \t]*export\b/.test(line)) {
      const rest = line.replace(/^[ \t]*export[ \t]*/, "");
      if (rest.startsWith("{") || rest.startsWith("*")) {
        if (!trimmed.endsWith(";")) skipping = true;
        continue;
      }
      out.push(line.replace(/^([ \t]*)export[ \t]+/, "$1"));
      continue;
    }
    out.push(line);
  }
  return out.join("\n");
}

/**
 * Adjudicated relocation rule (plan 20261201-091 TASK 5): a module that
 * moved down one directory depth resolves repo-root paths through an extra
 * ".." hop (module 18). Normalize the import.meta.dir depth chain on both
 * sides before comparison — every other byte stays strict.
 */
function normalizePathDepth(src: string): string {
  return src.replace(/path\.join\(import\.meta\.dir((?:,\s*"\.\.")+)/g, "path.join(import.meta.dir");
}

/**
 * Structural normalization: plumbing stripped, blank lines dropped (module
 * seams add newlines), trailing whitespace trimmed. Everything else must be
 * byte-identical.
 */
function normalizeBody(src: string): string {
  return stripModuleLines(src)
    .split("\n")
    .map((line) => line.replace(/[ \t\r]+$/, ""))
    .filter((line) => line.trim() !== "")
    .join("\n");
}

/** Every line carrying an `expect(` — the assertion multiset of a source. */
function assertionLines(src: string): string[] {
  return src
    .split("\n")
    .map((line) => line.replace(/\r$/, "").replace(/[ \t]+$/, ""))
    .filter((line) => line.includes("expect("));
}
// ── shared helpers (end) ───────────────────────────────────────────────────

describe("prompt-doctrine move-only split (TASK 5, plan 20261201-091)", () => {
  test("test_post_split_amendment_is_hash_pinned", () => {
    const live = fs.readFileSync(path.join(ROOT, AMENDED_MODULE), "utf8");
    const parent = gitShow(`${AMENDMENT_COMMIT}^:${AMENDED_MODULE}`);
    expect(live).toContain(AMENDMENT_MARKER);
    expect(parent).not.toContain(AMENDMENT_MARKER);
  });

  test("test_selectors_preserved_once", () => {
    const paths = splitModulePaths();
    expect(
      paths.length,
      "tests/doctrine/ missing or empty — the move-only split has not landed",
    ).toBeGreaterThan(0);

    const original = inventory([gitShow(MASTER_REF)]);
    const modules = inventory(splitSources());

    // Total count: every original test moved, none added, none dropped.
    expect(
      modules.topLevel,
      `top-level test( count across ${paths.length} split module(s) must equal the pre-split count from ${MASTER_REF} (${original.topLevel})`,
    ).toBe(original.topLevel);

    if (original.names !== null && modules.names !== null) {
      // Same multiset of names + equal counts ⇒ each original selector
      // exists exactly once: no rename, no duplicate, no extra selector.
      expect(modules.names.slice().sort()).toEqual(
        original.names.slice().sort(),
      );
    }
    // else: a dynamic selector name is present — conservative fallback is
    // the top-level `test(` count pinned above (task contract).
  });

  test("test_bodies_byte_identical", () => {
    const paths = splitModulePaths();
    expect(
      paths.length,
      "tests/doctrine/ missing or empty — the move-only split has not landed",
    ).toBeGreaterThan(0);

    const original = normalizePathDepth(gitShow(MASTER_REF));
    const liveModules = normalizePathDepth(splitSources().join("\n"));
    const modules = normalizePathDepth(splitSourcesForBodyCheck().join("\n"));

    // Spec clause 1: no assertion line lost or edited (readable failure
    // first, so a divergence names the missing pin instead of a diff).
    // Uses LIVE sources: the clause-2 amendment substitution must never mask
    // a future assertion edit in that module.
    const originalAssertions = assertionLines(original);
    const moduleAssertionSet = new Set(assertionLines(liveModules));
    const lost = [...new Set(originalAssertions)].filter(
      (line) => !moduleAssertionSet.has(line),
    );
    expect(
      lost,
      `assertion lines from ${MASTER_REF} missing verbatim in split modules:\n${lost.join("\n")}`,
    ).toEqual([]);

    // Spec clause 2: structural byte-identity — the concatenation of module
    // bodies equals the pre-split original modulo import/export plumbing
    // and blank-line module seams. On divergence, report the first
    // differing normalized line instead of a 3k-line diff.
    const expected = normalizeBody(original);
    const actual = normalizeBody(modules);
    if (actual !== expected) {
      const a = expected.split("\n");
      const b = actual.split("\n");
      let i = 0;
      while (i < a.length && i < b.length && a[i] === b[i]) i++;
      expect(
        b[i],
        `concatenated module bodies diverge from ${MASTER_REF} at normalized line ${i} (original: ${a.length} lines, modules: ${b.length} lines)`,
      ).toBe(a[i]);
    }
  });

  test("test_split_suite_green_fast", () => {
    const started = Date.now();
    const run = spawnSync("bun", ["test", ENTRY_REL], {
      cwd: ROOT,
      encoding: "utf8",
      timeout: 300_000,
      maxBuffer: 20 * 1024 * 1024,
    });
    const elapsed = Date.now() - started;
    const output = `${run.stdout ?? ""}\n${run.stderr ?? ""}`;
    const tail = output.split("\n").slice(-30).join("\n");
    const spawnError = run.error ? `\nspawn error: ${run.error.message}` : "";

    // Wall time under the pinned ceiling (asserted first so the timing pin
    // is evaluated even when the green-goal below fails). Measured baseline
    // at authoring: 39.98s (2x ≈ 80s), pinned generously at 120s.
    expect(
      elapsed,
      `entry suite wall time ${elapsed}ms must stay under ${ENTRY_SUITE_CEILING_MS}ms`,
    ).toBeLessThan(ENTRY_SUITE_CEILING_MS);

    // All tests pass…
    expect(run.status, `entry suite must exit green:\n${tail}${spawnError}`)
      .toBe(0);
  }, 300_000);

  test("test_move_only_guard", () => {
    const paths = splitModulePaths();
    expect(
      paths.length,
      "tests/doctrine/ missing or empty — the move-only split has not landed",
    ).toBeGreaterThan(0);

    const originalAssertions = assertionLines(gitShow(MASTER_REF));
    const moduleAssertions = assertionLines(splitSources().join("\n"));
    expect(
      originalAssertions.length,
      "sanity: the pre-split original must carry expect( lines",
    ).toBeGreaterThan(0);

    // Deletions match moved bodies exactly: the multiset of assertion lines
    // across the modules equals the multiset in the pre-split original —
    // every expect( line moved exactly once, none edited, none invented.
    expect(
      moduleAssertions.slice().sort(),
      `assertion-line multiset must match ${MASTER_REF} exactly (original: ${originalAssertions.length} lines, modules: ${moduleAssertions.length} lines)`,
    ).toEqual(originalAssertions.slice().sort());
  });
});
