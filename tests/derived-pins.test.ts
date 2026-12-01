import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ROOT = path.resolve(import.meta.dir, "..");
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const BASELINE = "scripts/docs-lint-baseline.json";
const DOCS_LINT = "scripts/docs-lint.sh";

// Plan 20261201-090 TASK 3 — derived numeric pins (contract:
// .workflows/specs/task-3.spec). Budgets and line counts must be read from
// the committed baseline / file contents at runtime; this file pins that
// state, the baseline's byte-identity, the ratchet's detection power, and
// the plan-083 base reference being a runtime git lookup.
const TARGETS = [
  "tests/final-integration.test.ts",
  "tests/prompt-doctrine.test.ts",
  "tests/mise-tasks.test.ts",
] as const;

// Post-split (plan 20261201-091 TASK 5): the entry file is a thin barrel —
// its runtime reads and literals live in the era modules, so both legs scan
// the barrel AND tests/doctrine/ so the split cannot hide a pin.
const targetFiles = (rel: string): string[] => {
  if (rel !== "tests/prompt-doctrine.test.ts") return [rel];
  const dir = path.join(ROOT, "tests", "doctrine");
  const mods = fs.existsSync(dir)
    ? fs.readdirSync(dir).filter((f) => f.endsWith(".ts")).map((f) => `tests/doctrine/${f}`)
    : [];
  return [rel, ...mods];
};

/* ── budget-shaped literal scanner ────────────────────────────────────────
 *
 * Definition (documented so legitimate numbers never false-positive): a
 * numeric literal is BUDGET-SHAPED only when it sits in one of these three
 * expectation positions.
 *
 *   A. section-total — `total: <digits>` inside a budget object. The
 *      missing-section fallback `?? { total: 0, files: {} }` is excluded:
 *      it is a default for an absent section, not a ceiling anyone asserts.
 *   B. per-file ceiling — `"<something>.md": <digits>`, the exact shape of
 *      every docs-lint baseline `files` map entry.
 *   C. line/finding ceiling — `.toBeLessThanOrEqual(<3-4 digits>)`, i.e. a
 *      count in the hundreds (the plan enumerates `total:`/`≤170`/per-file
 *      ceilings). Deliberately NOT matched, so these never trip the pin:
 *        · timeouts and durations, written underscore-grouped (`600_000`,
 *          `30_000`) or longer than 4 digits;
 *        · plan ids (`20261127-083`), versions, test counts, array sizes;
 *        · 1–2 digit style caps (`≤80` columns, `≤60` line shape caps) and
 *          distance checks (`.toBeLessThan(400)`) — not content budgets;
 *        · budget *variables* (`ceiling.total`, `Number(beforeSection.total)`)
 *          are runtime values by construction and never match.
 *
 * `//` comments are blanked (keeping newlines so line numbers stay true) but
 * strings and object literals are read verbatim — that is where the
 * hardcoded budgets live.
 * ──────────────────────────────────────────────────────────────────────── */
type Hit = { file: string; line: number; shape: string; text: string };

function stripLineComments(src: string): string {
  return src.replace(/(^|[^:"'`])\/\/[^\n]*/gm, "$1");
}

function lineOf(src: string, index: number): number {
  let line = 1;
  for (let i = 0; i < index; i++) if (src.charCodeAt(i) === 10) line++;
  return line;
}

const SECTION_TOTAL = /\btotal:\s*\d+/g;
const PER_FILE_CEILING = /"[^"\n]*\.md":\s*\d+/g;
const LINE_CEILING = /\.toBeLessThanOrEqual\(\s*\d{3,4}\s*\)/g;

function budgetShaped(rel: string): Hit[] {
  const src = stripLineComments(read(rel));
  const hits: Hit[] = [];
  const add = (shape: string, match: RegExpExecArray) => {
    hits.push({ file: rel, line: lineOf(src, match.index), shape, text: match[0].trim() });
  };

  for (const match of src.matchAll(SECTION_TOTAL)) {
    // Shape A: skip `?? { total: 0 … }` — a missing-section default.
    const brace = src.lastIndexOf("{", match.index);
    const opener = brace < 0 ? "" : src.slice(Math.max(0, brace - 4), brace);
    if (/\?\?\s*$/.test(opener)) continue;
    add("section-total", match);
  }
  for (const match of src.matchAll(PER_FILE_CEILING)) add("per-file-ceiling", match);
  for (const match of src.matchAll(LINE_CEILING)) add("line/finding-ceiling", match);
  return hits;
}

// The runtime budget source: the committed baseline named inside a string
// literal (read(), readFileSync(), read083(), git show …, …).
const RUNTIME_BASELINE_READ = /["'`][^"'`\n]*scripts\/docs-lint-baseline\.json["'`]/;

function tempCopy(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "derived-pins-"));
  fs.cpSync(ROOT, dir, {
    recursive: true,
    filter: (src) => path.basename(src) !== ".git",
  });
  return dir;
}

const escapeRegExp = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const runDocsLint = (cwd: string, ...args: string[]) =>
  spawnSync("bash", [DOCS_LINT, ...args], {
    cwd,
    encoding: "utf8",
    timeout: 600_000,
    maxBuffer: 32 * 1024 * 1024,
  });

describe("derived numeric pins (plan 20261201-090 TASK 3)", () => {
  test("test_no_bare_budget_constants", () => {
    const hits = TARGETS.flatMap((rel) => targetFiles(rel).flatMap(budgetShaped));
    expect(
      hits.map((h) => `${h.file}:${h.line}: ${h.shape} → ${h.text}`),
      "budget/line-count/ceiling literals must be derived from scripts/docs-lint-baseline.json "
        + "or file contents at runtime — see the budget-shaped definition at the top of this file",
    ).toEqual([]);

    // Positive leg: every target still names the committed baseline inside a
    // read — deriving budgets by deleting the runtime source is not a fix.
    for (const rel of TARGETS) {
      const src = targetFiles(rel).map(read).join("\n");
      expect(src, `${rel} (barrel + modules) must read ${BASELINE} at runtime`).toMatch(RUNTIME_BASELINE_READ);
    }
  });

  test("test_baseline_byte_identity", () => {
    // Regeneration runs in a TEMP COPY: the real tree is never mutated.
    // docs-lint.sh owns the regeneration logic (there is no importable
    // module — the ratchet helper is generated from the script itself), so
    // the script is re-run there with --write-baseline.
    const committed = fs.readFileSync(path.join(ROOT, BASELINE));
    const dir = tempCopy();
    try {
      const run = runDocsLint(dir, "--write-baseline");
      expect(
        run.status,
        `--write-baseline exited ${run.status}:\n${run.stdout}\n${run.stderr}`,
      ).toBe(0);
      const report = `${run.stdout}\n${run.stderr}`;
      // A skipped/unusable tool keeps its committed entry, which would fake
      // byte-identity: every section must have been actually recorded.
      for (const section of ["markdownlint-cli2", "lychee", "harper-cli"]) {
        expect(
          report,
          `${section} was not recorded — a skipped section keeps the committed budget and cannot prove identity`,
        ).toMatch(new RegExp(`${section}:.*\\(recording\\)`));
      }

      const regenerated = fs.readFileSync(path.join(dir, BASELINE));
      if (!regenerated.equals(committed)) {
        const before = committed.toString("utf8").split("\n");
        const after = regenerated.toString("utf8").split("\n");
        const drift: string[] = [];
        for (let i = 0; i < Math.max(before.length, after.length); i++) {
          if (before[i] !== after[i]) drift.push(`line ${i + 1}: committed=${before[i]} regenerated=${after[i]}`);
        }
        expect(
          regenerated.toString("utf8"),
          `regenerated baseline differs from the committed file (regenerate it with \`${DOCS_LINT} --write-baseline\`):\n${
            drift.join("\n")
          }`,
        ).toBe(committed.toString("utf8"));
      }
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 600_000);

  test("test_seeded_rise_still_fails", () => {
    // Detection power: lower exactly ONE committed budget in a temp baseline
    // and docs-lint must still name the breach. The seed target is the file
    // with the largest markdownlint budget whose findings are measured first,
    // so the lowered budget is guaranteed to be below its actual count.
    const baseline = JSON.parse(read(BASELINE)) as {
      sections: Record<string, { files: Record<string, number> }>;
    };
    const section = baseline.sections["markdownlint-cli2"];
    expect(section, "markdownlint-cli2 section missing from the committed baseline").toBeDefined();
    const seed = Object.entries(section.files).sort(([, a], [, b]) => b - a)[0];
    expect(seed, "committed baseline carries no per-file markdownlint budget to lower").toBeDefined();
    const [file] = seed;

    const dir = tempCopy();
    try {
      const probe = spawnSync("markdownlint-cli2", [file], { cwd: dir, encoding: "utf8" });
      expect(
        probe.error == null && probe.status != null,
        `markdownlint-cli2 could not measure ${file}: ${probe.error?.message ?? probe.stderr ?? "no exit status"}`,
      ).toBe(true);
      const measured = `${probe.stdout}\n${probe.stderr}`
        .split("\n")
        .filter((line) => / (error|warning) MD\d{3}/.test(line)).length;
      expect(measured, `seed target ${file} has no findings — nothing for a lowered budget to catch`).toBeGreaterThan(
        0,
      );

      const seeded = JSON.parse(JSON.stringify(baseline)) as typeof baseline;
      seeded.sections["markdownlint-cli2"].files[file] = 0;
      fs.writeFileSync(path.join(dir, BASELINE), `${JSON.stringify(seeded, null, 2)}\n`);

      const run = runDocsLint(dir);
      expect(run.status, `docs-lint stayed green on a lowered budget:\n${run.stdout}\n${run.stderr}`).not.toBe(0);
      const report = `${run.stdout}\n${run.stderr}`;
      expect(
        report,
        `docs-lint must report ${file} above its lowered budget 0`,
      ).toMatch(new RegExp(`${escapeRegExp(file)}: \\d+ finding\\(s\\), budget 0 — increased`));
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }, 600_000);

  test("test_sha_pins_derived", () => {
    const rel = "tests/final-integration.test.ts";
    const src = read(rel);

    // (1) No literal pin: a 7+ lowercase-hex token that contains at least one
    // a–f letter. Digit-only runs (plan ids `20261127-083`, `600000`,
    // versions) are not SHAs and never match.
    const pins: string[] = [];
    for (const match of src.matchAll(/(?<![0-9a-f])[0-9a-f]{7,}(?![0-9a-f])/g)) {
      if (/[a-f]/.test(match[0])) pins.push(`${match[0]} (offset ${match.index})`);
    }
    expect(
      pins,
      `literal hex pin(s) in ${rel} — the plan-083 base must resolve via git at runtime`,
    ).toEqual([]);

    // (2) The reference exists and is not a quoted literal.
    const assignment = extractAssignment(src, "TASK4_BASE_083");
    expect(assignment, `${rel} no longer declares TASK4_BASE_083`).not.toBeNull();
    const init = assignment!.initializer;
    expect(
      /^["'`]/.test(init),
      `TASK4_BASE_083 is a literal (${init.trim()}) — it must be derived from git at runtime`,
    ).toBe(false);

    // (3) The git command behind the reference resolves: run the extracted
    // argument list against this repo and require a real ancestor commit.
    const args = gitArgsFrom(init, literalScope(src));
    expect(
      args,
      "TASK4_BASE_083 must be a module-level runtime git lookup whose argument list can be "
        + `replayed here (e.g. spawnSync("git", ["rev-list", …])) — got: ${init.trim()}`,
    ).not.toBeNull();
    const run = spawnSync("git", args!, { cwd: ROOT, encoding: "utf8", timeout: 30_000 });
    expect(run.status, `git ${args!.join(" ")} failed: ${run.stderr}`).toBe(0);
    const sha = run.stdout.split("\n").map((line) => line.trim()).find(Boolean) ?? "";
    expect(sha, `git ${args!.join(" ")} returned no revision`).toMatch(/^[0-9a-f]{7,40}$/);
    const verify = spawnSync("git", ["rev-parse", "--verify", `${sha}^{commit}`], {
      cwd: ROOT,
      encoding: "utf8",
      timeout: 30_000,
    });
    expect(verify.status, `derived base ${sha} does not resolve to a commit: ${verify.stderr}`).toBe(0);
    const ancestor = spawnSync("git", ["merge-base", "--is-ancestor", sha, "HEAD"], {
      cwd: ROOT,
      encoding: "utf8",
      timeout: 30_000,
    });
    expect(ancestor.status, `derived base ${sha} is not an ancestor of HEAD`).toBe(0);
  });
});

/* ── TASK4_BASE_083 extraction helpers ────────────────────────────────────
 * The constant must stay a module-level expression, so the statement can be
 * lifted out of the test file and evaluated in isolation: its git argument
 * list is replayed here instead of trusting a value the file hardcodes. */

function extractAssignment(src: string, name: string): { statement: string; initializer: string } | null {
  const header = new RegExp(`\\b${name}\\b\\s*(?::[^=\\n]*)?=`);
  const match = header.exec(src);
  if (!match) return null;
  let depth = 0;
  let quote: string | null = null;
  for (let i = match.index; i < src.length; i++) {
    const c = src[i];
    if (quote) {
      if (c === "\\") {
        i++;
        continue;
      }
      if (c === quote) quote = null;
      continue;
    }
    if (c === "\"" || c === "'" || c === "`") quote = c;
    else if (c === "/" && src[i + 1] === "/") {
      while (i < src.length && src[i] !== "\n") i++;
    } else if (c === "/" && src[i + 1] === "*") {
      const end = src.indexOf("*/", i + 2);
      if (end < 0) return null;
      i = end + 1;
    } else if (c === "[" || c === "(" || c === "{") depth++;
    else if (c === "]" || c === ")" || c === "}") depth--;
    else if (c === ";" && depth <= 0) {
      const statement = src.slice(match.index, i + 1);
      const initializer = statement.replace(new RegExp(`^\\s*${name}\\b\\s*(?::[^=\\n]*)?=\\s*`), "");
      return { statement, initializer };
    }
  }
  return null;
}

function matchBracket(text: string, start: number): number {
  const open = text[start];
  const close = open === "[" ? "]" : open === "(" ? ")" : "}";
  let depth = 0;
  let quote: string | null = null;
  for (let i = start; i < text.length; i++) {
    const c = text[i];
    if (quote) {
      if (c === "\\") {
        i++;
        continue;
      }
      if (c === quote) quote = null;
      continue;
    }
    if (c === "\"" || c === "'" || c === "`") quote = c;
    else if (c === open) depth++;
    else if (c === close) {
      depth--;
      if (depth === 0) return i;
    }
  }
  return -1;
}

// String-valued module constants (a commit anchor, a plan id, …) plus ROOT,
// so an argument list that references them still evaluates here.
function literalScope(src: string): Record<string, string> {
  const scope: Record<string, string> = { ROOT };
  for (const m of src.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*("(?:[^"\\\n]|\\.)*")\s*;/g)) {
    if (m[1] in scope) continue;
    try {
      scope[m[1]] = JSON.parse(m[2]);
    } catch {
      // not a JSON-compatible literal — leave it unbound
    }
  }
  return scope;
}

function gitArgsFrom(initializer: string, scope: Record<string, string>): string[] | null {
  const start = initializer.indexOf("[");
  if (start >= 0) {
    const end = matchBracket(initializer, start);
    if (end > start) {
      const text = initializer.slice(start, end + 1);
      try {
        const names = Object.keys(scope);
        const fn = new Function(...names, `return (${text});`);
        const value = fn(...names.map((n) => scope[n]));
        if (
          Array.isArray(value)
          && value.length > 0
          && value.every((v) => typeof v === "string" || typeof v === "number")
        ) {
          return value.map(String);
        }
      } catch {
        // not a plain literal array — fall through to the string form
      }
    }
  }
  // `git("rev-list -n 1 …")` style: a single quoted command string.
  const command = /["'`]([^"'`\n]*(?:rev-list|rev-parse|merge-base|describe|log)[^"'`\n]*)["'`]/.exec(initializer);
  if (command) return command[1].split(/\s+/).filter(Boolean);
  return null;
}
