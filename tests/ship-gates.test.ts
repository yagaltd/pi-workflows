/**
 * Ship-gate split — plan 20261201-089, TASK 1 (tests-only red contract).
 *
 * The two nested full-suite ship-gates — `test_final_review_fixes_green`
 * (tests/final-integration.test.ts) and `test_final_review_integration_gates`
 * (tests/mise-tasks.test.ts) — must run only when PI_WORKFLOWS_SHIP_GATES=1,
 * skip loudly with that env var named in the reason otherwise, be reachable
 * through one `mise run ship-check` chain, and keep their inner assertions
 * byte-identical to the pre-split form (the split may only add a wrapper).
 *
 * Selectors carried here:
 *   test_default_suite_skips_ship_gates_loudly
 *   test_env_enables_ship_gates
 *   test_ship_check_mise_task
 *   test_no_assertions_weakened
 *
 * No probe in this file pays the nested full suite: every spawn either
 * inspects source, evaluates the registered gate condition, or runs a single
 * test name behind the pre-existing recursion guards.
 */

import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dir, "..");
const SHIP_GATES_ENV = "PI_WORKFLOWS_SHIP_GATES";

interface Gate {
  /** Source file holding the nested ship-gate test. */
  file: string;
  /** Selector name — the split must not rename it. */
  name: string;
  /** Existing in-body recursion guard; keeps probes from paying the nested suite. */
  reentryGuard: string;
  /** Nested-suite lines that must survive the wrapper untouched. */
  nestedMarkers: string[];
}

const GATES: Gate[] = [
  {
    file: "tests/final-integration.test.ts",
    name: "test_final_review_fixes_green",
    reentryGuard: "PI_WORKFLOWS_TASK5_GATE_REENTRY",
    nestedMarkers: [
      "spawnSync(\"bun\", [\"test\"]",
      "pinned([\"dprint\", \"check\", \"--list-different\"])",
      "pinned([\"bash\", \"scripts/docs-lint.sh\"])",
      "spawnSync(\"bash\", [\"scripts/check-drift.sh\"]",
      // The guard constant the body reads and re-exports to its nested suite.
      "GATE_REENTRY_083",
    ],
  },
  {
    file: "tests/mise-tasks.test.ts",
    name: "test_final_review_integration_gates",
    reentryGuard: "PI_WORKFLOWS_INTEGRATION_RECURSION_GUARD",
    nestedMarkers: [
      "Bun.spawnSync([\"mise\", \"exec\", \"--\", \"bun\", \"test\"]",
      "Bun.spawnSync([\"bash\", \"scripts/check-drift.sh\"]",
      "PI_WORKFLOWS_INTEGRATION_RECURSION_GUARD",
    ],
  },
];

/** Pre-split body of each ship-gate test, line for line (embedded at test-authoring time). */
const SNAPSHOT: Record<string, string[]> = {
  "tests/final-integration.test.ts": [
    "{",
    "    if (process.env[GATE_REENTRY_083] === \"1\") return;",
    "",
    "    const dprint = pinned([\"dprint\", \"check\", \"--list-different\"]);",
    "    expect(",
    "      dprint.status,",
    "      `dprint check: ${dprint.stdout}\\n${dprint.stderr}`,",
    "    ).toBe(0);",
    "",
    "    const suite = spawnSync(\"bun\", [\"test\"], {",
    "      cwd: ROOT,",
    "      encoding: \"utf8\",",
    "      timeout: 600_000,",
    "      maxBuffer: 20 * 1024 * 1024,",
    "      env: { ...process.env, [GATE_REENTRY_083]: \"1\" },",
    "    });",
    "    expect(",
    "      suite.status,",
    "      `bun test: ${suite.stdout}\\n${suite.stderr}`,",
    "    ).toBe(0);",
    "",
    "    const docs = pinned([\"bash\", \"scripts/docs-lint.sh\"]);",
    "    expect(",
    "      docs.status,",
    "      `docs-lint: ${docs.stdout}\\n${docs.stderr}`,",
    "    ).toBe(0);",
    "    const drift = spawnSync(\"bash\", [\"scripts/check-drift.sh\"], {",
    "      cwd: ROOT,",
    "      encoding: \"utf8\",",
    "      timeout: 600_000,",
    "    });",
    "    expect(",
    "      drift.status,",
    "      `check-drift: ${drift.stdout}\\n${drift.stderr}`,",
    "    ).toBe(0);",
    "",
    "    const allowed = new Set([",
    "      \".workflows/specs/task-5.spec\",",
    "      \".githooks/pre-commit\",",
    "      \"scripts/init-extract.ts\",",
    "      \"scripts/profile-lint.sh\",",
    "      \"skills/init/SKILL.md\",",
    "      \"agents/worker.md\",",
    "      \"tests/init-extract.test.ts\",",
    "      \"tests/profile-lint.test.ts\",",
    "      \"tests/prompt-doctrine.test.ts\",",
    "      \"tests/final-integration.test.ts\",",
    "      \"tests/chooser-wiring.test.ts\",",
    "      \"tests/mise-tasks.test.ts\",",
    "      \"tests/archive-drift.test.ts\",",
    "      \"tests/extension.test.ts\",",
    "      \"tests/flow-gates-mise.test.ts\",",
    "      \"tests/format-chooser.test.ts\",",
    "      \"tests/wip.test.ts\",",
    "      // Plan 20261128-084 declared surfaces (/design-matrix).",
    "      \".mise/tasks/design-matrix\",",
    "      \"prompts/design-matrix.md\",",
    "      \"scripts/design-matrix.mjs\",",
    "      \"scripts/docs-lint-baseline.json\",",
    "      \"scripts/wf.sh\",",
    "      \"templates/DOCS-POLICY.md\",",
    "      \"tests/gen-docs.test.ts\",",
    "      \"skills/challenge/SKILL.md\",",
    "      \"skills/design-matrix/SKILL.md\",",
    "      \"skills/idea/SKILL.md\",",
    "      \"skills/plan/SKILL.md\",",
    "      \"skills/refactor/SKILL.md\",",
    "      \"templates/DESIGN-MATRIX-FORMAT.md\",",
    "      \"tests/design-matrix-command.test.ts\",",
    "      \"tests/design-matrix.test.ts\",",
    "      // Orchestrator SHIP sweep: release entry, version, and refreshed docs.",
    "      \"CHANGELOG.md\",",
    "      \"README.md\",",
    "      \"docs/architecture.md\",",
    "      \"docs/canon.md\",",
    "      \"package.json\",",
    "      // Plan 20261128-085 declared surfaces (benchmark fixture + harness).",
    "      \".mise/tasks/bench-workflow-loop\",",
    "      \"scripts/bench-workflow-loop.ts\",",
    "      \"tests/bench-workflow-loop.test.ts\",",
    "      \"tests/workflow-loop-fixture.test.ts\",",
    "      \"tests/workflow-loop-final-fixes.test.ts\",",
    "      // Out-of-plan orchestrator fix (disclosed, separate commit): auto-gate",
    "      // timeout 10s -> 60s + honest advisory; no README claim depends on it.",
    "      \"extensions/index.ts\",",
    "      \"tests/extension.test.ts\",",
    "      // Plan 20261201-088 declared surfaces (portable paths + scrub).",
    "      \"fixtures/evals/packs/boundary-violation-attempt.json\",",
    "      \"fixtures/evals/packs/budget-blowout.json\",",
    "      \"fixtures/evals/packs/docs-task.json\",",
    "      \"fixtures/evals/packs/research-task.json\",",
    "      \"fixtures/evals/packs/tdd-task.json\",",
    "      \"scripts/bench-worktree-backend.sh\",",
    "      \"scripts/open-diagram-render.mjs\",",
    "      \"tests/intake/README.md\",",
    "      \"tests/open-diagram-render.test.ts\",",
    "      \"tests/portable-paths.test.ts\",",
    "      \"scripts/check-drift.sh\",",
    "      \"tests/history-hygiene.test.ts\",",
    "      // Plan 20261130-087 declared surfaces (Blotter pen block + docs tests).",
    "      \"AGENTS.md\",",
    "      \"tests/blotter-pen.test.ts\",",
    "      \"tests/blotter-docs.test.ts\",",
    "      // Plan 20261130-086 declared surfaces (optional Ephyra checker).",
    "      \".gitignore\",",
    "      \"agents/reviewer.md\",",
    "      \"skills/add-feature/SKILL.md\",",
    "      \"tests/ephyra-docs.test.ts\",",
    "      \"tests/ephyra-optional-checker.test.ts\",",
    "      \"tests/tree-check.test.ts\",",
    "    ]);",
    "    // Orchestrator bookkeeping (.workflows/ LOG, reviews, live plan) is not",
    "    // shipped behavior; the content pins above still bind release surfaces.",
    "    const outside = changedPaths083().filter(",
    "      (p) =>",
    "        !allowed.has(p)",
    "        && !p.startsWith(\".workflows/\")",
    "        && !p.startsWith(\"fixtures/workflow-loop/\")",
    "        && !p.startsWith(\"tests/fixtures/design-matrix/\"),",
    "    );",
    "    expect(outside, \"no task-5 forbidden path may change\").toEqual([]);",
    "  }",
  ],
  "tests/mise-tasks.test.ts": [
    "{",
    "    // The Verify command runs the full suite; this test is inside that suite.",
    "    // The marker prevents recursion without skipping any other test.",
    "    const GUARD = \"PI_WORKFLOWS_INTEGRATION_RECURSION_GUARD\";",
    "    if (process.env[GUARD] === \"1\") return;",
    "    const env = { ...(process.env as Record<string, string>), [GUARD]: \"1\" };",
    "",
    "    // Mirror the contract's Verify line: the pinned toolchain, not whatever",
    "    // bun happens to be first on PATH in the caller's shell.",
    "    const suite = Bun.spawnSync([\"mise\", \"exec\", \"--\", \"bun\", \"test\"], {",
    "      cwd: ROOT,",
    "      env,",
    "      encoding: \"utf8\",",
    "      timeout: 900_000,",
    "    });",
    "    const suiteOutput = `${textOf(suite.stdout)}${textOf(suite.stderr)}`;",
    "    expect(",
    "      suite.exitCode,",
    "      `bun test failed:\\n${suiteOutput.slice(-4000)}`,",
    "    ).toBe(0);",
    "    expect(suiteOutput).toMatch(/\\b0 fail\\b/);",
    "    expect(suiteOutput).toMatch(/\\b\\d+ pass\\b/);",
    "",
    "    const docs = Bun.spawnSync(",
    "      [\"mise\", \"exec\", \"--\", \"bash\", \"scripts/docs-lint.sh\"],",
    "      {",
    "        cwd: ROOT,",
    "        env,",
    "        encoding: \"utf8\",",
    "        timeout: 120_000,",
    "      },",
    "    );",
    "    expect(",
    "      docs.exitCode,",
    "      `docs-lint failed:\\n${textOf(docs.stdout)}${textOf(docs.stderr)}`,",
    "    ).toBe(0);",
    "",
    "    const drift = Bun.spawnSync([\"bash\", \"scripts/check-drift.sh\"], {",
    "      cwd: ROOT,",
    "      env,",
    "      encoding: \"utf8\",",
    "      timeout: 120_000,",
    "    });",
    "    expect(",
    "      drift.exitCode,",
    "      `check-drift failed:\\n${textOf(drift.stdout)}${textOf(drift.stderr)}`,",
    "    ).toBe(0);",
    "",
    "    // No budget rise: every committed budget still bounds the live baseline.",
    "    const committed = Bun.spawnSync(",
    "      [\"git\", \"show\", \"HEAD:scripts/docs-lint-baseline.json\"],",
    "      { cwd: ROOT, encoding: \"utf8\" },",
    "    );",
    "    expect(committed.exitCode).toBe(0);",
    "    const before = JSON.parse(textOf(committed.stdout));",
    "    const after = JSON.parse(read(\"scripts/docs-lint-baseline.json\"));",
    "    for (const [name, beforeSection] of Object.entries(before.sections) as [",
    "      string,",
    "      { total: number; files: Record<string, number> },",
    "    ][]) {",
    "      const afterSection: { total: number; files: Record<string, number> } = after.sections[name]",
    "        ?? { total: 0, files: {} };",
    "      expect(",
    "        Number(afterSection.total),",
    "        `${name} total budget rose`,",
    "      ).toBeLessThanOrEqual(Number(beforeSection.total));",
    "      for (const [file, budget] of Object.entries(beforeSection.files)) {",
    "        expect(",
    "          Number(afterSection.files[file] ?? 0),",
    "          `${name} budget for ${file} rose`,",
    "        ).toBeLessThanOrEqual(Number(budget));",
    "      }",
    "      const newFiles = Object.keys(afterSection.files).filter(",
    "        (file) => !Object.prototype.hasOwnProperty.call(beforeSection.files, file),",
    "      );",
    "      const activePlan = fs.existsSync(path.join(ROOT, \".workflows/plan.md\"))",
    "        ? read(\".workflows/plan.md\")",
    "        : \"\";",
    "      for (const file of newFiles) {",
    "        const declared = activePlan.includes(file) || activePlan.includes(path.basename(file));",
    "        expect(",
    "          declared,",
    "          `${name} gained an undeclared budget for ${file}`,",
    "        ).toBe(true);",
    "      }",
    "      const allowedRise = newFiles.reduce(",
    "        (sum, file) => sum + Number(afterSection.files[file] ?? 0),",
    "        0,",
    "      );",
    "      expect(",
    "        Number(afterSection.total),",
    "        `${name} total budget rose beyond declared new files`,",
    "      ).toBeLessThanOrEqual(Number(beforeSection.total) + allowedRise);",
    "    }",
    "  }",
  ],
};

function read(relative: string): string {
  return fs.readFileSync(path.join(ROOT, relative), "utf8");
}

function declarationIndex(src: string, name: string): number {
  const at = src.indexOf(`"${name}"`);
  expect(at, `declaration of ${name} not found in source`).toBeGreaterThanOrEqual(0);
  return at;
}

/** Source immediately preceding the registration — where the gate must live. */
function gatePrelude(src: string, name: string, window = 1500): string {
  return src.slice(Math.max(0, declarationIndex(src, name) - window), declarationIndex(src, name));
}

/** Byte-exact body of the test: from the `=> {` arrow to its matching `}`. */
function testBody(src: string, name: string): string {
  const at = declarationIndex(src, name);
  const arrow = src.indexOf("=>", at);
  expect(arrow, `no body arrow found for ${name}`).toBeGreaterThanOrEqual(0);
  const open = src.indexOf("{", arrow);
  expect(open, `no body block found for ${name}`).toBeGreaterThanOrEqual(0);
  let depth = 0;
  for (let i = open; i < src.length; i++) {
    if (src[i] === "{") depth++;
    else if (src[i] === "}") {
      depth--;
      if (depth === 0) return src.slice(open, i + 1);
    }
  }
  throw new Error(`unbalanced body block for ${name}`);
}

function baseEnv(): Record<string, string> {
  const env: Record<string, string> = {};
  for (const [key, value] of Object.entries(process.env)) {
    if (value !== undefined) env[key] = value;
  }
  return env;
}

function shipGatesEnv(enabled: boolean): Record<string, string> {
  const env = baseEnv();
  if (enabled) env[SHIP_GATES_ENV] = "1";
  else delete env[SHIP_GATES_ENV];
  return env;
}

/** Skip probe: env unset + the existing recursion guard so a broken gate cannot pay the nested suite. */
function skipProbeEnv(gate: Gate): Record<string, string> {
  return { ...shipGatesEnv(false), [gate.reentryGuard]: "1" };
}

/** Run probe: env set + the same guard, so the body returns before its nested suite. */
function runProbeEnv(gate: Gate): Record<string, string> {
  return { ...shipGatesEnv(true), [gate.reentryGuard]: "1" };
}

function runBun(args: string[], env: Record<string, string>): { output: string; exitCode: number | null } {
  const proc = Bun.spawnSync(["bun", ...args], {
    cwd: ROOT,
    env,
    encoding: "utf8",
    timeout: 60_000,
  });
  return {
    output: `${String(proc.stdout ?? "")}${String(proc.stderr ?? "")}`,
    exitCode: proc.exitCode,
  };
}

interface GateProbe {
  file: string;
  name: string;
  condition?: string;
  decls?: string[];
  mentionsEnv?: boolean;
  runPath?: boolean;
  error?: string;
}

/**
 * Grep-level branch probe: locate the `skipIf(<cond>)(` registration gate in
 * front of each ship-gate test, pull in any module-level const the condition
 * reads, and evaluate it against the subprocess environment. Never runs a
 * test body — the run/skip decision is the whole output.
 */
const PROBE_SCRIPT = String.raw`
const fs = require("node:fs");
const path = require("node:path");
const ENV = "PI_WORKFLOWS_SHIP_GATES";
const targets = [
  ["tests/final-integration.test.ts", "test_final_review_fixes_green"],
  ["tests/mise-tasks.test.ts", "test_final_review_integration_gates"],
];
const results = [];
for (const pair of targets) {
  const rel = pair[0];
  const name = pair[1];
  const item = { file: rel, name: name };
  results.push(item);
  const src = fs.readFileSync(path.join(process.cwd(), rel), "utf8");
  const marker = '"' + name + '"';
  const at = src.indexOf(marker);
  if (at < 0) { item.error = "declaration not found"; continue; }
  const win = src.slice(Math.max(0, at - 6000), at + marker.length + 1);
  const prelude = win.slice(0, win.indexOf(marker));
  let condition = null;
  for (let i = prelude.lastIndexOf("skipIf("); i >= 0; i = prelude.lastIndexOf("skipIf(", i - 1)) {
    let depth = 0;
    let end = -1;
    for (let j = i + 6; j < prelude.length; j++) {
      const c = prelude.charAt(j);
      if (c === "(") depth++;
      else if (c === ")") { depth--; if (depth === 0) { end = j; break; } }
    }
    if (end < 0) continue;
    if (/^\s*\(\s*"/.test(win.slice(end + 1))) { condition = prelude.slice(i + 7, end); break; }
  }
  if (condition === null) {
    item.error = "no skipIf(<cond>)( gate immediately preceding the declaration";
    continue;
  }
  item.condition = condition;
  const decls = [];
  const declPattern = /const\s+([A-Za-z_$][A-Za-z0-9_$]*)\s*=\s*([^;]*);/g;
  let match;
  while ((match = declPattern.exec(prelude)) !== null) {
    if (match[2].indexOf(ENV) >= 0) decls.push("const " + match[1] + " = " + match[2] + ";");
  }
  item.decls = decls;
  item.mentionsEnv = condition.indexOf(ENV) >= 0 || decls.length > 0;
  if (!item.mentionsEnv) { item.error = "gate does not mention " + ENV; continue; }
  try {
    const evaluate = new Function("process", decls.join("\n") + "\nreturn !(" + condition + ");");
    item.runPath = evaluate(process) === true;
  } catch (err) {
    item.error = "condition evaluation failed: " + err.message;
  }
}
console.log(JSON.stringify(results));
`;

function parseProbe(output: string): GateProbe[] {
  const start = output.indexOf("[");
  const end = output.lastIndexOf("]");
  expect(start, `gate probe emitted no JSON:\n${output}`).toBeGreaterThanOrEqual(0);
  expect(end, `gate probe emitted no JSON:\n${output}`).toBeGreaterThan(start);
  return JSON.parse(output.slice(start, end + 1)) as GateProbe[];
}

function runGateProbe(enabled: boolean): GateProbe[] {
  const probe = runBun(["-e", PROBE_SCRIPT], shipGatesEnv(enabled));
  expect(probe.exitCode, `gate probe failed:\n${probe.output}`).toBe(0);
  return parseProbe(probe.output);
}

describe("ship-gate split (plan 20261201-089)", () => {
  test("test_default_suite_skips_ship_gates_loudly", () => {
    for (const gate of GATES) {
      const src = read(gate.file);
      const prelude = gatePrelude(src, gate.name);

      // Given the env is unset: the registration must sit behind bun's skip
      // mechanism, and the gate must read the ship-gates env var.
      expect(prelude, `${gate.file}: ${gate.name} must be registered behind test.skipIf(...)(`)
        .toMatch(/skipIf\(/);
      expect(prelude, `${gate.file}: the gate must read ${SHIP_GATES_ENV}`)
        .toContain(SHIP_GATES_ENV);

      // And the skip reason must be loud: a line that names the env var.
      expect(
        new RegExp(`SKIP[^\\n]*${SHIP_GATES_ENV}|${SHIP_GATES_ENV}[^\\n]*SKIP`, "i").test(src),
        `${gate.file}: the loud skip reason must name ${SHIP_GATES_ENV}`,
      ).toBe(true);

      // Behavioural probe (cheap: one test name, recursion guard set, so a
      // mis-gated body short-circuits instead of paying the nested suite).
      const probe = runBun(["test", gate.file, "-t", gate.name], skipProbeEnv(gate));
      expect(probe.exitCode, `probe run failed:\n${probe.output}`).toBe(0);
      expect(
        probe.output,
        `${gate.file}: ${gate.name} must skip when ${SHIP_GATES_ENV} is unset`,
      ).toMatch(new RegExp(`\\(skip\\)[^\\n]*${gate.name}`));
      expect(
        probe.output,
        `${gate.file}: the skip output must name ${SHIP_GATES_ENV}`,
      ).toContain(SHIP_GATES_ENV);
    }
  }, 180_000);

  test("test_env_enables_ship_gates", () => {
    // (a) Branch logic: the registered gate must evaluate to "run" with the
    // env set and to "skip" without it — grep-level, no nested suite paid.
    const enabled = runGateProbe(true);
    const disabled = runGateProbe(false);
    expect(enabled.length, "both ship-gate tests must be probed").toBe(GATES.length);
    expect(disabled.length, "both ship-gate tests must be probed").toBe(GATES.length);

    for (const item of enabled) {
      expect(item.error, `${item.file}: ${item.error ?? ""}`).toBeUndefined();
      expect(item.mentionsEnv, `${item.file}: the gate must read ${SHIP_GATES_ENV}`).toBe(true);
      expect(
        item.runPath,
        `${item.file}: with ${SHIP_GATES_ENV}=1 the gate must take the run path (cond=${item.condition})`,
      ).toBe(true);
    }
    for (const item of disabled) {
      expect(item.error, `${item.file}: ${item.error ?? ""}`).toBeUndefined();
      expect(
        item.runPath,
        `${item.file}: without ${SHIP_GATES_ENV} the gate must take the skip path (cond=${item.condition})`,
      ).toBe(false);
    }

    // (b) Behavioural run path: with the env set the registration must report
    // a pass, never a skip. The recursion guard keeps the body's nested suite
    // from running, so this costs one filtered test load per file.
    for (const gate of GATES) {
      const probe = runBun(["test", gate.file, "-t", gate.name], runProbeEnv(gate));
      expect(probe.exitCode, `probe run failed:\n${probe.output}`).toBe(0);
      expect(
        probe.output,
        `${gate.file}: with ${SHIP_GATES_ENV}=1 ${gate.name} must run, not skip`,
      ).toMatch(new RegExp(`\\(pass\\)[^\\n]*${gate.name}`));
      expect(probe.output, `${gate.file}: ${gate.name} must not skip with the env set`)
        .not.toMatch(new RegExp(`\\(skip\\)[^\\n]*${gate.name}`));

      // Nested-suite behaviour is unchanged: the body still spawns the same
      // suites behind the same recursion guard.
      const body = testBody(read(gate.file), gate.name);
      for (const marker of gate.nestedMarkers) {
        expect(body, `${gate.file}: nested-suite marker lost from ${gate.name}: ${marker}`)
          .toContain(marker);
      }
    }
  }, 180_000);

  test("test_ship_check_mise_task", () => {
    const relative = path.join(".mise", "tasks", "ship-check");
    const file = path.join(ROOT, relative);
    expect(fs.existsSync(file), `${relative} must exist`).toBe(true);
    expect(fs.statSync(file).mode & 0o111, `${relative} must be executable`).not.toBe(0);

    const source = fs.readFileSync(file, "utf8");
    expect(source.startsWith("#!/usr/bin/env bash\n"), `${relative} must be a bash file task`).toBe(true);
    expect(source, `${relative} must declare a #MISE description`).toMatch(/^#MISE description="[^"]+"$/m);
    expect(source, `${relative} must carry a usage comment`).toMatch(/^# Usage: mise run ship-check\b/m);
    expect(source, `${relative} must enable strict shell mode`).toContain("set -euo pipefail");

    const at = (token: string, label: string): number => {
      const index = source.indexOf(token);
      expect(index, `${relative}: ${label} step is missing ${token}`).toBeGreaterThanOrEqual(0);
      return index;
    };
    const dprint = at("dprint check --list-different", "dprint");
    const envTest = source.search(
      /PI_WORKFLOWS_SHIP_GATES=1[^\S\n]*\n?[^\S\n]*bun[^\S\n]+test(?![^\s#&])/m,
    );
    expect(
      envTest,
      `${relative}: bun test must run with ${SHIP_GATES_ENV}=1 (full suite, not a file filter)`,
    ).toBeGreaterThanOrEqual(0);
    const docsLint = at("scripts/docs-lint.sh", "docs-lint");
    const checkDrift = at("scripts/check-drift.sh", "check-drift");

    expect(dprint, `${relative}: dprint must run before the env-enabled bun test`).toBeLessThan(envTest);
    expect(envTest, `${relative}: bun test must run before docs-lint`).toBeLessThan(docsLint);
    expect(docsLint, `${relative}: docs-lint must run before check-drift`).toBeLessThan(checkDrift);
  }, 60_000);

  test("test_no_assertions_weakened", () => {
    for (const gate of GATES) {
      const src = read(gate.file);
      const snapshot = SNAPSHOT[gate.file];
      expect(snapshot, `embedded pre-split snapshot missing for ${gate.file}`).toBeDefined();

      const body = testBody(src, gate.name);
      const currentLines = body.split("\n");
      const currentSet = new Set(currentLines);
      const snapshotSet = new Set(snapshot);

      // (1) Every inner line of the pre-split body must still be present,
      // byte-identical: nothing may be deleted or edited.
      const removed = snapshot.filter((line) => line.trim() !== "" && !currentSet.has(line));
      expect(
        removed,
        `${gate.file}: inner lines of ${gate.name} were dropped or edited`,
      ).toEqual([]);

      // (2) Additions are limited to allowlist path entries (the split adds
      // declared surfaces) and comments — never an assertion.
      const added = currentLines.filter((line) => !snapshotSet.has(line));
      const allowedAddition = (line: string): boolean => {
        const trimmed = line.trim();
        return trimmed === "" || trimmed.startsWith("//") || /^"[^"]+",$/.test(trimmed);
      };
      expect(
        added.filter((line) => !allowedAddition(line)),
        `${gate.file}: only allowlist path entries/comments may be added inside ${gate.name}`,
      ).toEqual([]);

      // (3) The gate is a wrapper, never part of the body.
      expect(body, `${gate.file}: the gate must wrap ${gate.name}, not enter its body`)
        .not.toContain(SHIP_GATES_ENV);
      expect(body, `${gate.file}: skipIf must not appear inside the body`).not.toContain("skipIf");

      // (4) The registration differs from the pre-split form only by the
      // wrapping `skipIf(...)(` immediately in front of the name.
      expect(
        gatePrelude(src, gate.name, 600),
        `${gate.file}: ${gate.name} must be registered through test.skipIf(...)(`,
      ).toMatch(/skipIf\([^]*\)\s*\(\s*$/);
    }
  }, 60_000);
});
