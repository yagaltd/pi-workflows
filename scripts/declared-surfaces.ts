#!/usr/bin/env bun
/**
 * declared-surfaces — the declaration registry (plan 20261201-091 TASK 4).
 *
 * A path is declared exactly when a plan or spec declares it (or SHIP owns
 * it). The set is derived at runtime, never hand-maintained, as the union of:
 *
 *   - `**Allowed**:` task lines in archived plan bundles (done +
 *     superseded) and in the live plan,
 *   - every spec's `### Allowed Changes` bullet list (live + archived),
 *   - SHIP_OWNED — the one pre-existing hand-maintained constant.
 *
 * Conservative glob expansion: equality, `**` directory wildcards, and bare
 * directory prefixes — the only forms repo Allowed lines already use.
 * Parsing is memoized per process; one cold parse of this repo stays well
 * under the pinned 1s ceiling.
 *
 * Usage: `isDeclared("path/relative/to/repo")` → boolean.
 */
// Layering (round-1 integration review): this module is the EVER-DECLARED
// classifier for the whole-tree diff guard (union of live + archived plans +
// SHIP_OWNED). Per-plan containment is enforced by agent-spec guard against
// each task spec's Allowed/Forbidden — a path declared by no plan ever fails
// here; a path declared by another plan but not the current one fails there.

import fs from "node:fs";
import path from "node:path";

/**
 * @cc [label:containment] ship-owned-is-the-only-hand-list
 * SHIP_OWNED is the registry's only hand-maintained path list; every other
 * declared path is derived at runtime from plan `**Allowed**` lines or spec
 * `### Allowed Changes` bullets.
 */
export const SHIP_OWNED = new Set([
  "CHANGELOG.md",
  "package.json",
  "README.md",
  "docs/architecture.md",
  "docs/canon.md",
]);

const ROOT = path.resolve(import.meta.dir, "..");

/** Archived plan bundles — every bundle carries plan.md; spec files ride along. */
const BUNDLE_DIRS = [".workflows/archive/done", ".workflows/archive/superseded"];

/** The live plan and live specs: an open declaration counts like a shipped one. */
const LIVE_PLAN = ".workflows/plan.md";
const LIVE_SPECS = ".workflows/specs";

/** Every file under abs (recursive), or [] when the directory is absent. */
function listFiles(abs: string): string[] {
  let dirents: fs.Dirent[];
  try {
    dirents = fs.readdirSync(abs, { withFileTypes: true });
  } catch {
    return [];
  }
  const files: string[] = [];
  for (const dirent of dirents) {
    const child = path.join(abs, dirent.name);
    if (dirent.isDirectory()) files.push(...listFiles(child));
    else if (dirent.isFile()) files.push(child);
  }
  return files;
}

/** Declarations of one source file: plan Allowed lines + spec Allowed bullets. */
function entriesOf(abs: string, text: string): string[] {
  const lines = text.split("\n");
  const entries: string[] = [];
  for (const line of lines) {
    const allowed = line.match(/^\s*-\s*\*\*Allowed\*\*:\s*(.*)$/);
    if (allowed) entries.push(...allowed[1].split(/[,;]/));
  }
  if (abs.endsWith(".spec")) {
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
  return entries;
}

/** The raw declaration entries of every plan/spec source, trimmed. */
function readEntries(): string[] {
  const candidates = [path.join(ROOT, LIVE_PLAN)];
  for (const dir of BUNDLE_DIRS) {
    for (const file of listFiles(path.join(ROOT, dir))) {
      if (file.endsWith(`${path.sep}plan.md`) || file.endsWith(".spec")) candidates.push(file);
    }
  }
  for (const file of listFiles(path.join(ROOT, LIVE_SPECS))) {
    if (file.endsWith(".spec")) candidates.push(file);
  }
  const entries: string[] = [];
  for (const abs of candidates) {
    let text: string;
    try {
      text = fs.readFileSync(abs, "utf8");
    } catch {
      continue;
    }
    for (const entry of entriesOf(abs, text)) entries.push(entry.trim());
  }
  return entries;
}

/** Strip decoration a declaration may carry: backticks, trailing prose, slash. */
function normalize(entry: string): string {
  return entry
    .replace(/`/g, "")
    .replace(/\s*\(.*$/, "")
    .trim()
    .replace(/\/$/, "");
}

/** Equality, `**` directory wildcard, or bare directory prefix — nothing else. */
function covers(entry: string, target: string): boolean {
  const norm = normalize(entry);
  if (norm === "") return false;
  if (norm === target) return true;
  if (norm === "*" || norm === "**") return true;
  if (norm.endsWith("**")) return target.startsWith(norm.slice(0, -2));
  if (!norm.includes("*")) return target.startsWith(`${norm}/`);
  return false;
}

let memo: string[] | null = null;

/**
 * @cc [label:containment] parse-memoized-per-process
 * The declaration parse runs at most once per process; later isDeclared
 * calls serve the cached entry set.
 */
function declared(): string[] {
  if (memo === null) memo = readEntries();
  return memo;
}

/**
 * @cc [label:containment] conservative-coverage-only
 * A path is declared only by equality, a `**` directory wildcard, or a bare
 * directory prefix of some plan/spec declaration (plus SHIP_OWNED). Any
 * other glob never covers: under-declaration rejects, it never admits an
 * undeclared path.
 */
export function isDeclared(target: string): boolean {
  const rel = target.replace(/^\.\//, "").trim();
  if (rel === "") return false;
  if (SHIP_OWNED.has(rel)) return true;
  return declared().some((entry) => covers(entry, rel));
}
