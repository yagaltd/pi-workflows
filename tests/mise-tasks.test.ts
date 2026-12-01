import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import { buildInitMiseFragment } from "../scripts/init-extract.ts";

const ROOT = path.resolve(import.meta.dir, "..");
const TASKS_DIR = path.join(ROOT, ".mise", "tasks");
const REQUIRED_TASKS = [
  "ci",
  "ci-lite",
  "docs",
  "test",
  "agents",
  "eval",
  "drift",
  "docs-if-touched",
  "judge",
  "lessons",
  "bench",
  "archive-check",
  "wip",
  "output-policy",
  "open-diagram-render",
] as const;
const ARG_TASKS = ["judge", "lessons", "bench", "archive-check", "output-policy", "open-diagram-render"] as const;
const LEGACY = "j" + "ust";
const LEGACY_MANIFEST = LEGACY + "file";

function read(relative: string): string {
  return fs.readFileSync(path.join(ROOT, relative), "utf8");
}

function markdownFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return markdownFiles(full);
    return entry.name.endsWith(".md") ? [full] : [];
  });
}

function typescriptFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return typescriptFiles(full);
    return entry.name.endsWith(".ts") ? [full] : [];
  });
}

// Plan 20261124-081 TASK 3: the generated Rust check is authored as a flat
// double-quoted [tasks] line in the init doctrine; read it from that source of
// truth rather than duplicating a second copy of the chain in this test.
function generatedRustCheck(): string {
  const source = read(path.join("skills", "init", "SKILL.md"));
  const match = source.match(/check = "([^"\n]*cargo metadata[^"\n]*)"/);
  if (!match) throw new Error("generated Rust check line is missing");
  return match[1];
}

function sectionText(relative: string, heading: string): string {
  const text = read(relative);
  const start = text.indexOf(heading);
  if (start < 0) throw new Error(`${relative} is missing ${heading}`);
  const rest = text.slice(start + heading.length);
  const end = rest.indexOf("\n## ");
  return end < 0 ? rest : rest.slice(0, end);
}

const RUST_CHAIN_TOKENS = [
  // The first metadata call bootstraps Cargo.lock; the rest stay --locked.
  "cargo metadata --no-deps --format-version 1",
  "cargo tree --locked --workspace -e normal,build --target all",
  "cargo clippy --locked --workspace --all-targets -- -D warnings",
  "cargo deny --config deny.toml --locked check",
  "deslop-please",
] as const;

const RUST_SKILLS = [
  "rust-review",
  "rust-best-practices",
  "rust-port",
  "rust-crate-architecture",
] as const;

describe("mise file-task command surface", () => {
  test("legacy manifest and tool pin are gone", () => {
    expect(fs.existsSync(path.join(ROOT, LEGACY_MANIFEST))).toBe(false);
    const mise = read("mise.toml");
    expect(mise).not.toMatch(new RegExp(`^\\s*${LEGACY}\\s*=`, "m"));
    expect(mise).not.toMatch(/^\[tasks\]/m);
  });

  test("every required task is an executable file task with metadata", () => {
    for (const name of REQUIRED_TASKS) {
      const file = path.join(TASKS_DIR, name);
      expect(fs.existsSync(file)).toBe(true);
      expect(fs.statSync(file).mode & 0o111).not.toBe(0);
      const source = fs.readFileSync(file, "utf8");
      expect(source.startsWith("#!/usr/bin/env bash\n")).toBe(true);
      expect(source).toContain("set -euo pipefail");
      expect(source).toMatch(/^#MISE description="[^"]+"$/m);
      expect(source).toMatch(/^# Usage: mise run [a-z-]+/m);
    }
  });

  test("argument-bearing tasks forward all arguments to the single launcher", () => {
    for (const name of ARG_TASKS) {
      const source = fs.readFileSync(path.join(TASKS_DIR, name), "utf8");
      expect(source).toMatch(new RegExp(`scripts/wf\\.sh ${name} "\\$@"`));
    }
  });

  test("docs-if-touched calls the mise docs task, not the legacy command", () => {
    const source = read(path.join(".mise", "tasks", "docs-if-touched"));
    expect(source).toContain("mise run docs");
  });

  test("command-surface docs and tests carry no legacy tool vocabulary", () => {
    const legacyCommand = new RegExp(
      `\\b${LEGACY}(?:\\s+(?:--[a-z-]+|${REQUIRED_TASKS.join("|")}|flow|default))\\b|\\b${LEGACY_MANIFEST}\\b`,
      "i",
    );
    const files = [
      path.join(ROOT, "AGENTS.md"),
      path.join(ROOT, "templates", "AGENTS.md"),
      ...markdownFiles(path.join(ROOT, "skills")),
      ...markdownFiles(path.join(ROOT, "prompts")),
      ...typescriptFiles(path.join(ROOT, "tests")),
    ];
    const hits = files.flatMap((file) =>
      fs
        .readFileSync(file, "utf8")
        .split("\n")
        .map((line, i) => ({ file: path.relative(ROOT, file), line: i + 1, text: line }))
        .filter(({ text }) => legacyCommand.test(text))
    );
    expect(hits).toEqual([]);
  });

  test("init fragment defines only namespaced wf:* tasks and no root mutation", () => {
    const before = read("mise.toml");
    const fragment = buildInitMiseFragment();
    expect(read("mise.toml")).toBe(before);

    const names = [...fragment.matchAll(/^\[tasks\."([^"]+)"\]$/gm)].map((m) => m[1]);
    expect([...names].sort()).toEqual([
      "wf:archive-check",
      "wf:bench",
      "wf:judge",
      "wf:judge-context",
      "wf:lessons",
      "wf:wip",
    ]);
    for (const name of names) expect(name.startsWith("wf:")).toBe(true);
    expect(fragment).not.toMatch(/^\[tools\]/m);
    expect(fragment).not.toMatch(/^\[tasks\.(?:check|verify)\]$/m);
    expect(fragment).not.toMatch(/^\s*(?:check|verify)\s*=/m);
    for (const name of ARG_TASKS.slice(0, 4)) {
      expect(fragment).toContain(`[tasks."wf:${name}"]`);
      expect(fragment).toContain(`"$PI_WORKFLOWS_BIN" ${name} "$@"`);
    }
  });
});

describe("mise tasks — Rust structural gate docs (plan 20261124-081 TASK 3)", () => {
  test("test_generated_rust_check_chain", () => {
    const check = generatedRustCheck();
    const at = (token: string) => {
      const index = check.indexOf(token);
      expect(index, `check is missing ${token}`).toBeGreaterThanOrEqual(0);
      return index;
    };
    const positions = RUST_CHAIN_TOKENS.map(at);
    expect(positions[0]).toBe(0);
    for (let i = 1; i < positions.length; i++) {
      expect(positions[i], `${RUST_CHAIN_TOKENS[i]} must follow ${RUST_CHAIN_TOKENS[i - 1]}`).toBeGreaterThan(
        positions[i - 1],
      );
    }
    expect(check).toContain("command -v cargo-deny");
    expect(check).toContain("command -v deslop-please");
    expect(check).toMatch(/SKIP[^\n]*cargo-deny[^\n]*>&2/);
    expect(check).toMatch(/SKIP[^\n]*deslop-please[^\n]*>&2/);
    expect(check).not.toContain("--update-allow");
    expect(check).not.toContain("--allow"); // no nonexistent allow dependency
    // crate-boundary decisions belong to the four-skill Rust family in docs
    expect(read("README.md")).toContain("rust-crate-architecture");
  });

  test("test_rust_architecture_docs", () => {
    const readme = sectionText("README.md", "## Gates");
    const architecture = sectionText("docs/architecture.md", "## Gates —");
    const canon = read("docs/canon.md");

    for (const [label, slice] of [["README.md", readme], ["docs/architecture.md", architecture]] as const) {
      for (const token of RUST_CHAIN_TOKENS) {
        expect(slice.toLowerCase(), `${label} Rust gate section is missing ${token}`).toContain(token.toLowerCase());
      }
      expect(slice, `${label} must document the structural gate`).toMatch(/Rust structural gate/i);
      expect(slice, `${label} must document the loud skip`).toMatch(/SKIP/i);
      expect(slice, `${label} must name stderr`).toMatch(/stderr/i);
      expect(slice, `${label} must pin exit-1 on findings`).toMatch(/exit\s+(?:1|one)\b/i);
    }

    for (const skill of RUST_SKILLS) expect(readme).toContain(skill);
    expect(readme).toMatch(/crate[- ]boundary/i);
    expect(canon, "claim-to-gate mapping must name the Rust structural gate").toMatch(/Rust structural gate/i);
    expect(canon).toContain("rust-crate-architecture");
    expect(canon).toMatch(/crate[- ]boundary/i);

    // The claim-to-gate scan is a same-line rule: every new Rust claim that
    // obligates an agent must carry a gate reference on that very line.
    const rustClaims = [readme, architecture, canon]
      .flatMap((text) => text.split("\n"))
      .filter((line) => /deslop-please|rust-crate-architecture|cargo (?:metadata|tree|clippy|deny)/i.test(line))
      .filter((line) => /\b(?:must|must not|never|always)\b/i.test(line));
    expect(rustClaims.length).toBeGreaterThan(0);
    for (const line of rustClaims) expect(line).toMatch(/(?:gate:|`[^`]*\/[^`]*`)/);
  });

  test("test_rust_docs_baseline_ratchet", () => {
    const baseline = JSON.parse(read("scripts/docs-lint-baseline.json"));
    expect(baseline.generated_by).toBe("bash scripts/docs-lint.sh --write-baseline");
    expect(Object.keys(baseline.sections)).toEqual(["markdownlint-cli2", "lychee", "harper-cli"]);

    // Ceilings measured before the plan's doc edits. Regeneration may record
    // a lower debt; raising any per-file budget would hide new debt.
    const reference: Record<string, Record<string, number>> = {
      "markdownlint-cli2": { "README.md": 44, "docs/architecture.md": 28, "docs/canon.md": 0 },
      "lychee": { "README.md": 0, "docs/architecture.md": 0, "docs/canon.md": 0 },
      "harper-cli": { "README.md": 47, "docs/architecture.md": 0, "docs/canon.md": 0 },
    };
    for (const [name, ceilings] of Object.entries(reference)) {
      const section = baseline.sections[name];
      const keys = Object.keys(section.files);
      expect(keys, `${name} budgets must be sorted`).toEqual([...keys].sort());
      expect(section.total).toBe(Object.values(section.files).reduce((sum: number, n) => sum + Number(n), 0));
      for (const [file, ceiling] of Object.entries(ceilings)) {
        expect(section.files[file] ?? 0, `${name} budget for ${file} rose above the pre-change reference`)
          .toBeLessThanOrEqual(ceiling);
      }
    }

    const docs = [read("README.md"), read("docs/architecture.md"), read("docs/canon.md")].join("\n");
    expect(docs).toContain("Rust structural gate");
    expect(docs).toContain("rust-crate-architecture");

    // CHANGELOG is SHIP-only: the docs worker never touches history. The
    // release sweep may prepend the current version/plan entry to HEAD; any
    // other history edit still fails this ratchet.
    const changelog = read("CHANGELOG.md");
    const head = Bun.spawnSync(["git", "show", "HEAD:CHANGELOG.md"], {
      cwd: ROOT,
    }).stdout.toString();
    const entries = changelog.split(/(?=^## )/m).filter((part) => part.startsWith("## "));
    const entry = entries[0] ?? "";
    const version = (JSON.parse(read("package.json")) as { version: string }).version;
    const shipEntry = /^## \d{4}-\d{2}-\d{2} — v/.test(entry)
      && entry.includes(`v${version}:`)
      && /\bplan \d{8}-\d{3}\b/.test(entries.slice(0, 2).join("\n"));
    expect(
      changelog === head || (shipEntry && changelog === entry + head),
      "CHANGELOG changes must be the SHIP release entry only",
    ).toBe(true);
  });
});

// Loud ship-gate reason at registration (plan 20261201-089): name the env,
// never a silent skip. Fires only when the gate is off; the skipIf below
// carries the same condition.
const SHIP_GATES_SKIP_REASON = "SKIPPED unless PI_WORKFLOWS_SHIP_GATES=1 — run `mise run ship-check`";
if (process.env.PI_WORKFLOWS_SHIP_GATES !== "1") console.warn(SHIP_GATES_SKIP_REASON);

describe("mise tasks — final review integration gates (TASK 4, plan 20261124-081)", () => {
  test.skipIf(process.env.PI_WORKFLOWS_SHIP_GATES !== "1")("test_final_review_integration_gates", () => {
    // The Verify command runs the full suite; this test is inside that suite.
    // The marker prevents recursion without skipping any other test.
    const GUARD = "PI_WORKFLOWS_INTEGRATION_RECURSION_GUARD";
    if (process.env[GUARD] === "1") return;
    const env = { ...(process.env as Record<string, string>), [GUARD]: "1" };

    // Mirror the contract's Verify line: the pinned toolchain, not whatever
    // bun happens to be first on PATH in the caller's shell.
    const suite = Bun.spawnSync(["mise", "exec", "--", "bun", "test"], {
      cwd: ROOT,
      env,
      encoding: "utf8",
      timeout: 900_000,
    });
    const suiteOutput = `${textOf(suite.stdout)}${textOf(suite.stderr)}`;
    expect(
      suite.exitCode,
      `bun test failed:\n${suiteOutput.slice(-4000)}`,
    ).toBe(0);
    expect(suiteOutput).toMatch(/\b0 fail\b/);
    expect(suiteOutput).toMatch(/\b\d+ pass\b/);

    const docs = Bun.spawnSync(
      ["mise", "exec", "--", "bash", "scripts/docs-lint.sh"],
      {
        cwd: ROOT,
        env,
        encoding: "utf8",
        timeout: 120_000,
      },
    );
    expect(
      docs.exitCode,
      `docs-lint failed:\n${textOf(docs.stdout)}${textOf(docs.stderr)}`,
    ).toBe(0);

    const drift = Bun.spawnSync(["bash", "scripts/check-drift.sh"], {
      cwd: ROOT,
      env,
      encoding: "utf8",
      timeout: 120_000,
    });
    expect(
      drift.exitCode,
      `check-drift failed:\n${textOf(drift.stdout)}${textOf(drift.stderr)}`,
    ).toBe(0);

    // No budget rise: every committed budget still bounds the live baseline.
    const committed = Bun.spawnSync(
      ["git", "show", "HEAD:scripts/docs-lint-baseline.json"],
      { cwd: ROOT, encoding: "utf8" },
    );
    expect(committed.exitCode).toBe(0);
    const before = JSON.parse(textOf(committed.stdout));
    const after = JSON.parse(read("scripts/docs-lint-baseline.json"));
    for (const [name, beforeSection] of Object.entries(before.sections) as [
      string,
      { total: number; files: Record<string, number> },
    ][]) {
      const afterSection: { total: number; files: Record<string, number> } = after.sections[name]
        ?? { total: 0, files: {} };
      expect(
        Number(afterSection.total),
        `${name} total budget rose`,
      ).toBeLessThanOrEqual(Number(beforeSection.total));
      for (const [file, budget] of Object.entries(beforeSection.files)) {
        expect(
          Number(afterSection.files[file] ?? 0),
          `${name} budget for ${file} rose`,
        ).toBeLessThanOrEqual(Number(budget));
      }
      const newFiles = Object.keys(afterSection.files).filter(
        (file) => !Object.prototype.hasOwnProperty.call(beforeSection.files, file),
      );
      const activePlan = fs.existsSync(path.join(ROOT, ".workflows/plan.md"))
        ? read(".workflows/plan.md")
        : "";
      for (const file of newFiles) {
        const declared = activePlan.includes(file) || activePlan.includes(path.basename(file));
        expect(
          declared,
          `${name} gained an undeclared budget for ${file}`,
        ).toBe(true);
      }
      const allowedRise = newFiles.reduce(
        (sum, file) => sum + Number(afterSection.files[file] ?? 0),
        0,
      );
      expect(
        Number(afterSection.total),
        `${name} total budget rose beyond declared new files`,
      ).toBeLessThanOrEqual(Number(beforeSection.total) + allowedRise);
    }
  }, 900_000);
});

function textOf(stream: unknown): string {
  return stream == null ? "" : String(stream);
}

describe("mise tasks — repo format gate (plan 20261127-083 TASK 1)", () => {
  test("test_dprint_pin_and_config", () => {
    const mise = read("mise.toml");
    const toolsStart = mise.search(/^\[tools\]\s*$/m);
    expect(toolsStart, "mise.toml is missing [tools]").toBeGreaterThanOrEqual(0);
    const afterHeading = mise.slice(toolsStart + "[tools]".length);
    const nextSection = afterHeading.search(/^\[/m);
    const tools = nextSection < 0 ? afterHeading : afterHeading.slice(0, nextSection);
    const toolLines = tools
      .split("\n")
      .filter((line) => /^\s*dprint\s*=/i.test(line));
    expect(toolLines, "[tools] must pin dprint exactly once").toEqual([
      "dprint = \"0.65.0\"",
    ]);
    const allDprintLines = mise
      .split("\n")
      .filter((line) => /^\s*["']?dprint["']?\s*=/i.test(line));
    expect(allDprintLines, "no other dprint version assignment may exist").toEqual([
      "dprint = \"0.65.0\"",
    ]);

    const config = JSON.parse(read("dprint.json"));
    expect(config.includes).toEqual([
      "**/*.ts",
      "**/*.js",
      "**/*.mjs",
      "**/*.json",
    ]);
    expect(Object.prototype.hasOwnProperty.call(config, "typescript")).toBe(true);
    expect(Object.prototype.hasOwnProperty.call(config, "json")).toBe(true);
    expect(
      Object.keys(config).some((key) => /markdown/i.test(key)),
      "Markdown stays under docs-lint",
    ).toBe(false);

    const keysAndStrings: string[] = [];
    const collect = (value: unknown): void => {
      if (typeof value === "string") keysAndStrings.push(value);
      else if (Array.isArray(value)) value.forEach(collect);
      else if (value && typeof value === "object") {
        for (const [key, nested] of Object.entries(value)) {
          keysAndStrings.push(key);
          collect(nested);
        }
      }
    };
    collect(config);
    expect(
      keysAndStrings.filter((text) => /exec|process/i.test(text)),
      "no exec/process plugin key or value",
    ).toEqual([]);
    expect(JSON.stringify(config)).not.toContain("dprint-plugin-exec");
  });

  test("test_format_tasks_read_only", () => {
    const sources: Record<string, string> = {};
    for (const name of ["format-check", "format"]) {
      const file = path.join(TASKS_DIR, name);
      expect(fs.existsSync(file), `${name} must be a file task`).toBe(true);
      expect(fs.statSync(file).mode & 0o111, `${name} must be executable`).not.toBe(0);
      const source = fs.readFileSync(file, "utf8");
      expect(source.startsWith("#!/usr/bin/env bash\n")).toBe(true);
      expect(source).toContain("set -euo pipefail");
      expect(source).toMatch(/^#MISE description="[^"]+"$/m);
      expect(source).toMatch(new RegExp(`^# Usage: mise run ${name}$`, "m"));
      sources[name] = source;
    }

    const check = sources["format-check"];
    expect(check).toMatch(/dprint\s+check\s+--list-different/);
    expect(check).not.toMatch(/\bdprint\s+(?:fmt|format)\b|--write|--staged|--dirty/);

    const fmt = sources["format"];
    expect(fmt).toMatch(/\bdprint\s+fmt\b/);
    expect(fmt).not.toMatch(/--staged|--dirty/);
    expect(fmt).not.toContain("mise run format-check");
    expect(fmt).not.toContain("dprint check");
  });

  test("test_ci_chain_includes_format_check", () => {
    const at = (source: string, token: string, label: string): number => {
      const index = source.indexOf(token);
      expect(index, `${label} is missing ${token}`).toBeGreaterThanOrEqual(0);
      return index;
    };
    const ordered = (source: string, tokens: string[], label: string): void => {
      let previous = -1;
      for (const token of tokens) {
        const index = at(source, token, label);
        expect(index, `${label}: ${token} must follow ${tokens[tokens.indexOf(token) - 1]}`).toBeGreaterThan(previous);
        previous = index;
      }
    };

    for (const name of ["ci", "ci-lite"]) {
      const source = read(path.join(".mise", "tasks", name));
      const formatCheck = at(source, "mise run format-check", name);
      expect(formatCheck).toBeGreaterThan(at(source, "set -euo pipefail", name));
      expect(formatCheck).toBeLessThan(at(source, "./scripts/check-drift.sh", name));
      expect(source.split("\n")).not.toContain("mise run format");
      expect(source).not.toMatch(/dprint\s+(?:fmt|format)\b/);
    }

    const ci = read(path.join(".mise", "tasks", "ci"));
    const ciLite = read(path.join(".mise", "tasks", "ci-lite"));
    ordered(ci, [
      "./scripts/check-drift.sh",
      "./scripts/docs-lint.sh",
      "./scripts/agents-lint.sh AGENTS.md",
      "bun test",
    ], "ci");
    ordered(ciLite, [
      "./scripts/check-drift.sh",
      "./scripts/docs-lint.sh",
      "./scripts/agents-lint.sh AGENTS.md",
    ], "ci-lite");
    expect(ciLite).not.toContain("bun test");
  });

  test("test_precommit_staged_read_only", () => {
    const source = read(path.join(".githooks", "pre-commit"));
    const stagedLine = `staged="$(git diff --cached --name-only --diff-filter=ACMR -- '*.ts' '*.js' '*.mjs' '*.json')"`;
    const guardLine = "if [ -n \"$staged\" ]; then";
    expect(source.split("\n")).toContain(stagedLine);
    expect(source.split("\n")).toContain(guardLine);
    const checkAt = source.indexOf("dprint check --list-different");
    expect(checkAt, "staged check must run dprint check --list-different").toBeGreaterThanOrEqual(0);
    expect(checkAt).toBeGreaterThan(source.indexOf(guardLine));
    for (const forbidden of ["dprint fmt", "dprint format", "--staged", "--dirty", "--write"]) {
      expect(source, `pre-commit must not use ${forbidden}`).not.toContain(forbidden);
    }
    expect(source).toMatch(/scripts\/wf\.sh wip message/);
    expect(source.trimEnd().split("\n").at(-1)).toBe("exec \"$REPO_ROOT/scripts/check-drift.sh\"");
  });
});

// --- Plan 20261128-085 TASK 3: opt-in boundary + docs budget ---
// The benchmark stays out of every automatic surface; recorded replay is the
// only test path, and the docs budget is a ratchet, not a blank cheque.
describe("mise tasks — workflow-loop benchmark opt-in boundary (plan 20261128-085 TASK 3)", () => {
  const BENCH = "bench-workflow-loop";
  const DOC_PATHS = [
    "README.md",
    "docs/architecture.md",
    "docs/canon.md",
    "templates/DOCS-POLICY.md",
  ];

  test("test_no_benchmark_ci_gate", () => {
    for (const file of [
      path.join(".mise", "tasks", "ci"),
      path.join(".mise", "tasks", "ci-lite"),
      path.join(".mise", "tasks", "test"),
      path.join(".githooks", "pre-commit"),
    ]) {
      const source = read(file);
      expect(source, `${file} must not invoke ${BENCH}`).not.toContain(BENCH);
      expect(source, `${file} must not run owner record mode`).not.toContain("--record");
    }

    for (const file of [
      path.join("tests", "bench-workflow-loop.test.ts"),
      path.join("tests", "workflow-loop-fixture.test.ts"),
    ]) {
      const source = read(file);
      expect(source, `${file} must pin its hermetic seam`).toMatch(
        /pi-invoked|stub `pi`|stub pi|fetchCalls|network is forbidden|no model call|no network/i,
      );
      expect(source, `${file} must not spawn pi directly`).not.toMatch(
        /Bun\.spawnSync\(\s*\[\s*["']pi(?:-coding-agent)?["']/,
      );
      expect(source, `${file} must make no network call`).not.toMatch(
        /\bfetch\s*\(|\b(?:http|https)\.request\s*\(/,
      );
    }

    const boundary = DOC_PATHS.map(read).join("\n").toLowerCase();
    expect(boundary, "docs must pin the no-CI boundary").toMatch(
      /no ci gate|not a ci gate|benchmark[^.]{0,120}opt-in|opt-in[^.]{0,120}benchmark/,
    );
    expect(boundary, "docs must pin the no-model-call boundary").toMatch(
      /no model (?:call|invocation)|keyless|without (?:a )?model/,
    );
  });

  test("test_docs_baseline_clean", () => {
    const baseline = JSON.parse(read("scripts/docs-lint-baseline.json"));
    expect(baseline.generated_by).toBe("bash scripts/docs-lint.sh --write-baseline");
    expect(baseline.note).toContain("never hand-edit");
    expect(Object.keys(baseline.sections)).toEqual([
      "markdownlint-cli2",
      "lychee",
      "harper-cli",
    ]);

    // The docs changes are real, not a no-op, and the budget stays a ratchet.
    const docs = DOC_PATHS.map(read).join("\n");
    expect(docs, "docs must describe the benchmark command").toContain(BENCH);
    const committed = Bun.spawnSync(
      ["git", "show", "HEAD:scripts/docs-lint-baseline.json"],
      { cwd: ROOT, encoding: "utf8" },
    );
    expect(committed.exitCode, "HEAD baseline must be readable").toBe(0);
    const before = JSON.parse(textOf(committed.stdout));
    const activePlan = fs.existsSync(path.join(ROOT, ".workflows", "plan.md"))
      ? read(path.join(".workflows", "plan.md"))
      : "";
    for (const [name, beforeSection] of Object.entries(before.sections) as [
      string,
      { total: number; files: Record<string, number> },
    ][]) {
      const afterSection: { total: number; files: Record<string, number> } = baseline.sections[name]
        ?? { total: 0, files: {} };
      expect(
        Number(afterSection.total),
        `${name} total budget rose`,
      ).toBeLessThanOrEqual(Number(beforeSection.total));
      for (const [file, budget] of Object.entries(beforeSection.files)) {
        expect(
          Number(afterSection.files[file] ?? 0),
          `${name} budget for ${file} rose`,
        ).toBeLessThanOrEqual(Number(budget));
      }
      const newFiles = Object.keys(afterSection.files).filter(
        (file) => !Object.prototype.hasOwnProperty.call(beforeSection.files, file),
      );
      for (const file of newFiles) {
        const declared = activePlan.includes(file) || activePlan.includes(path.basename(file));
        expect(
          declared,
          `${name} gained an undeclared budget for ${file}`,
        ).toBe(true);
      }
      const allowedRise = newFiles.reduce(
        (sum, file) => sum + Number(afterSection.files[file] ?? 0),
        0,
      );
      expect(
        Number(afterSection.total),
        `${name} total budget rose beyond declared new files`,
      ).toBeLessThanOrEqual(Number(beforeSection.total) + allowedRise);
    }

    const guard = "PI_WORKFLOWS_INTEGRATION_RECURSION_GUARD";
    if (process.env[guard] !== "1") {
      const env = { ...(process.env as Record<string, string>), [guard]: "1" };
      const docsLint = Bun.spawnSync(
        ["mise", "exec", "--", "bash", "scripts/docs-lint.sh"],
        { cwd: ROOT, env, encoding: "utf8", timeout: 600_000 },
      );
      expect(
        docsLint.exitCode,
        `docs-lint must be clean:\n${textOf(docsLint.stdout)}${textOf(docsLint.stderr)}`,
      ).toBe(0);
      const drift = Bun.spawnSync(["bash", "scripts/check-drift.sh"], {
        cwd: ROOT,
        env,
        encoding: "utf8",
        timeout: 600_000,
      });
      expect(
        drift.exitCode,
        `check-drift must be clean:\n${textOf(drift.stdout)}${textOf(drift.stderr)}`,
      ).toBe(0);
    }
  }, 600_000);
});
