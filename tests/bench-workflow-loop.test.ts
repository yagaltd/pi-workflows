// Plan 20261128-085 / TASK 2 — red tests for the workflow-loop harness.
// Contract seams exercised here (all hermetic, recorded JSONL only):
//   bun scripts/bench-workflow-loop.ts replay --jsonl <file> --out <metrics.json> [--repeat N]
//   bun scripts/bench-workflow-loop.ts --jsonl <file> --out <metrics.json>   (no mode => replay)
//   bun scripts/bench-workflow-loop.ts --record --jsonl <file> --out <metrics.json>  (needs local Pi auth)
//   bun scripts/bench-workflow-loop.ts report --before <metrics.json> --after <metrics.json>
//   bash scripts/wf.sh bench-workflow-loop --help
// The replay input is inline recorded session JSONL. Every subprocess runs with
// key-like env vars stripped and a stub `pi` on PATH that records any attempt
// to invoke a model; no test here calls a model, reads a real key, or uses network.

import { expect, test } from "bun:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ROOT = path.resolve(import.meta.dir, "..");
const HARNESS = path.join(ROOT, "scripts", "bench-workflow-loop.ts");

type Proc = { exitCode: number; stdout: string; stderr: string; combined: string };

/** Recorded session JSONL: first timestamp 09:00:00Z, last 09:00:08Z (8000ms).
 *  Assistant usage totals: 100+50+25 input = 175, 20+10+5 output = 35, total 210.
 *  Four `tool` invocations (the `tool_result` is not a call), two reviewer
 *  rounds, one fix round. */
const RECORDED_LINES: Record<string, unknown>[] = [
  { type: "user", timestamp: "2026-11-28T09:00:00.000Z", message: { role: "user", content: "Fix the seeded defect" } },
  {
    type: "assistant",
    timestamp: "2026-11-28T09:00:01.000Z",
    message: { role: "assistant", usage: { input: 100, output: 20, total: 120 } },
  },
  {
    type: "tool",
    timestamp: "2026-11-28T09:00:02.000Z",
    message: { role: "assistant", content: [{ type: "tool-use", id: "t1", name: "bash" }] },
  },
  { type: "tool_result", timestamp: "2026-11-28T09:00:02.500Z", message: { role: "tool", content: "ok" } },
  {
    type: "assistant",
    timestamp: "2026-11-28T09:00:03.000Z",
    message: { role: "assistant", usage: { input: 50, output: 10, total: 60 } },
  },
  { type: "event", timestamp: "2026-11-28T09:00:04.000Z", event: "reviewer.round", round: 1 },
  {
    type: "tool",
    timestamp: "2026-11-28T09:00:05.000Z",
    message: { role: "assistant", content: [{ type: "tool-use", id: "t2", name: "edit" }] },
  },
  {
    type: "assistant",
    timestamp: "2026-11-28T09:00:06.000Z",
    message: { role: "assistant", usage: { input: 25, output: 5, total: 30 } },
  },
  {
    type: "tool",
    timestamp: "2026-11-28T09:00:06.500Z",
    message: { role: "assistant", content: [{ type: "tool-use", id: "t3", name: "read" }] },
  },
  { type: "event", timestamp: "2026-11-28T09:00:07.000Z", event: "fix.round", round: 1 },
  {
    type: "tool",
    timestamp: "2026-11-28T09:00:07.500Z",
    message: { role: "assistant", content: [{ type: "tool-use", id: "t4", name: "bash" }] },
  },
  { type: "event", timestamp: "2026-11-28T09:00:08.000Z", event: "reviewer.round", round: 2 },
  { type: "assistant", timestamp: "2026-11-28T09:00:08.000Z", message: { role: "assistant", content: "done" } },
];
const RECORDED_JSONL = RECORDED_LINES.map((line) => JSON.stringify(line)).join("\n") + "\n";

const REQUIRED_METRIC_FIELDS = [
  "runId",
  "commit",
  "model",
  "thinking",
  "repeat",
  "wallMs",
  "tokens",
  "toolCalls",
  "reviewerRounds",
  "fixRounds",
  "seededDefectsFound",
  "escapedDefects",
  "finalGatePass",
  "stability",
] as const;

function scratch(prefix: string): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function writeRecordedJsonl(dir: string): string {
  const file = path.join(dir, "recorded-session.jsonl");
  fs.writeFileSync(file, RECORDED_JSONL);
  return file;
}

/** No key, no auth file, and a `pi` stub that records any model invocation. */
function hermeticEnv(): { env: Record<string, string>; marker: string; dir: string } {
  const dir = scratch("bench-wf-env-");
  const bin = path.join(dir, "bin");
  fs.mkdirSync(bin, { recursive: true });
  const marker = path.join(dir, "pi-invoked");
  const stub = `#!/usr/bin/env bash\nprintf '%s\\n' "$*" >> "${marker}"\nexit 1\n`;
  for (const name of ["pi", "pi-coding-agent"]) {
    fs.writeFileSync(path.join(bin, name), stub, { mode: 0o755 });
  }
  const env: Record<string, string> = {};
  for (const [key, value] of Object.entries(process.env)) {
    if (typeof value === "string") env[key] = value;
  }
  for (const key of Object.keys(env)) {
    if (/AUTH|TOKEN|KEY|SECRET|CREDENTIAL/i.test(key)) delete env[key];
  }
  env.HOME = dir;
  env.XDG_CONFIG_HOME = path.join(dir, "config");
  env.PATH = `${bin}:${env.PATH ?? ""}`;
  return { env, marker, dir };
}

function runHarness(args: string[], env: Record<string, string>): Proc {
  const proc = Bun.spawnSync([process.execPath, HARNESS, ...args], {
    cwd: ROOT,
    env,
    encoding: "utf8",
    maxBuffer: 8 * 1024 * 1024,
  });
  const stdout = typeof proc.stdout === "string" ? proc.stdout : String(proc.stdout ?? "");
  const stderr = typeof proc.stderr === "string" ? proc.stderr : String(proc.stderr ?? "");
  return { exitCode: proc.exitCode, stdout, stderr, combined: `${stdout}\n${stderr}` };
}

function runBash(args: string[], env: Record<string, string>): Proc {
  const proc = Bun.spawnSync(["bash", ...args], {
    cwd: ROOT,
    env,
    encoding: "utf8",
    maxBuffer: 8 * 1024 * 1024,
  });
  const stdout = typeof proc.stdout === "string" ? proc.stdout : String(proc.stdout ?? "");
  const stderr = typeof proc.stderr === "string" ? proc.stderr : String(proc.stderr ?? "");
  return { exitCode: proc.exitCode, stdout, stderr, combined: `${stdout}\n${stderr}` };
}

function metricRows(file: string): Record<string, any>[] {
  const json = JSON.parse(fs.readFileSync(file, "utf8"));
  const rows = Array.isArray(json) ? json : Array.isArray(json?.runs) ? json.runs : [json];
  if (rows.length === 0 || typeof rows[0] !== "object" || rows[0] === null) {
    throw new Error(`metrics file ${file} carries no metric objects`);
  }
  return rows;
}

function replayMetrics(jsonl: string, out: string, env: Record<string, string>): Proc {
  return runHarness(["replay", "--jsonl", jsonl, "--out", out], env);
}

function metricsRow(overrides: Record<string, unknown>): Record<string, unknown> {
  return {
    runId: "recorded-replay",
    commit: "recorded",
    model: "recorded",
    thinking: "recorded",
    repeat: 1,
    wallMs: 1000,
    tokens: { input: 80, output: 20, total: 100 },
    toolCalls: 2,
    reviewerRounds: 1,
    fixRounds: 0,
    seededDefectsFound: 3,
    escapedDefects: 1,
    finalGatePass: true,
    stability: "stable",
    ...overrides,
  };
}

test("test_replay_parser_metrics", () => {
  const dir = scratch("bench-wf-replay-");
  const jsonl = writeRecordedJsonl(dir);
  const out = path.join(dir, "metrics.json");
  const { env, marker } = hermeticEnv();

  const result = replayMetrics(jsonl, out, env);
  expect(result.exitCode, `replay must succeed on recorded JSONL: ${result.stderr}`).toBe(0);
  expect(fs.existsSync(out), "replay must write metrics JSON").toBe(true);

  const row = metricRows(out)[0];
  for (const field of REQUIRED_METRIC_FIELDS) {
    expect(Object.hasOwn(row, field), `metrics JSON is missing schema field ${field}`).toBe(true);
    expect(row[field], `schema field ${field} must not be null`).not.toBeNull();
  }
  expect(typeof row.runId).toBe("string");
  expect(typeof row.model).toBe("string");
  expect(typeof row.repeat).toBe("number");
  expect(typeof row.wallMs).toBe("number");
  expect(typeof row.tokens).toBe("object");
  for (const field of ["input", "output", "total"] as const) {
    expect(typeof row.tokens[field], `tokens.${field} must be numeric`).toBe("number");
  }
  expect(typeof row.toolCalls).toBe("number");
  expect(typeof row.reviewerRounds).toBe("number");
  expect(typeof row.fixRounds).toBe("number");
  expect(typeof row.seededDefectsFound).toBe("number");
  expect(typeof row.escapedDefects).toBe("number");
  expect(typeof row.finalGatePass).toBe("boolean");
  expect(row.stability !== undefined, "stability must be reported").toBe(true);

  expect(fs.existsSync(marker), "replay must never invoke the pi model CLI").toBe(false);
});

test("test_record_mode_requires_auth", () => {
  const dir = scratch("bench-wf-record-");
  const jsonl = writeRecordedJsonl(dir);
  const defaultOut = path.join(dir, "default.json");
  const recordOut = path.join(dir, "record.json");
  const { env, marker } = hermeticEnv();

  // No mode flag means replay, which works with no key and no Pi auth.
  const defaultRun = runHarness(["--jsonl", jsonl, "--out", defaultOut], env);
  expect(defaultRun.exitCode, `default invocation must use replay: ${defaultRun.stderr}`).toBe(0);
  expect(fs.existsSync(defaultOut), "default replay must write metrics").toBe(true);
  expect(fs.existsSync(marker), "default replay must not invoke pi").toBe(false);

  // An explicit --record in a key-less, auth-less local environment is refused.
  const recordRun = runHarness(["--record", "--jsonl", jsonl, "--out", recordOut], env);
  expect(recordRun.exitCode, "--record without local Pi auth must fail").not.toBe(0);
  expect(recordRun.combined, "--record must explain that local Pi auth is required").toMatch(
    /auth|credential|local pi/i,
  );
  expect(fs.existsSync(recordOut), "refused --record must not produce metrics").toBe(false);
  expect(fs.existsSync(marker), "refused --record must not spawn the pi CLI").toBe(false);
});

test("test_jsonl_usage_parsing", () => {
  const dir = scratch("bench-wf-jsonl-");
  const jsonl = writeRecordedJsonl(dir);
  const out = path.join(dir, "metrics.json");
  const { env, marker } = hermeticEnv();

  const result = replayMetrics(jsonl, out, env);
  expect(result.exitCode, `recorded JSONL must replay: ${result.stderr}`).toBe(0);
  const row = metricRows(out)[0];

  expect(row.tokens.input, "input tokens come from assistant usage objects").toBe(175);
  expect(row.tokens.output, "output tokens come from assistant usage objects").toBe(35);
  expect(row.tokens.total, "total tokens are summed once, not double counted").toBe(210);
  expect(row.toolCalls, "tool_result is not a tool call").toBe(4);
  expect(row.wallMs, "wall time is last timestamp minus first timestamp").toBe(8000);
  expect(row.reviewerRounds, "reviewer rounds come from recorded events").toBe(2);
  expect(row.fixRounds, "fix rounds come from recorded events").toBe(1);
  expect(fs.existsSync(marker), "JSONL parsing must not invoke pi").toBe(false);
});

test("test_report_median_spread", () => {
  const dir = scratch("bench-wf-report-");
  const before = path.join(dir, "before.json");
  const after = path.join(dir, "after.json");
  fs.writeFileSync(
    before,
    JSON.stringify([
      metricsRow({ wallMs: 1000, tokens: { input: 60, output: 40, total: 100 }, reviewerRounds: 1 }),
      metricsRow({ wallMs: 2000, tokens: { input: 120, output: 80, total: 200 }, reviewerRounds: 2 }),
      metricsRow({ wallMs: 3000, tokens: { input: 180, output: 120, total: 300 }, reviewerRounds: 3 }),
    ]),
  );
  fs.writeFileSync(
    after,
    JSON.stringify([
      metricsRow({
        wallMs: 800,
        tokens: { input: 48, output: 32, total: 80 },
        reviewerRounds: 1,
        seededDefectsFound: 2,
        escapedDefects: 2,
      }),
      metricsRow({
        wallMs: 1600,
        tokens: { input: 96, output: 64, total: 160 },
        reviewerRounds: 1,
        seededDefectsFound: 2,
        escapedDefects: 2,
      }),
      metricsRow({
        wallMs: 2400,
        tokens: { input: 144, output: 96, total: 240 },
        reviewerRounds: 2,
        seededDefectsFound: 2,
        escapedDefects: 2,
      }),
    ]),
  );
  const { env, marker } = hermeticEnv();

  const result = runHarness(["report", "--before", before, "--after", after], env);
  expect(result.exitCode, `report must compare two metrics files: ${result.stderr}`).toBe(0);
  expect(result.stdout.trim().length, "report must print a comparison").toBeGreaterThan(0);
  expect(result.stdout).toMatch(/median/i);
  expect(result.stdout).toMatch(/spread/i);

  const sectionFor = (label: RegExp): string => {
    const section = result.stdout
      .split("\n")
      .filter((line) => label.test(line))
      .join("\n");
    expect(section.length, `report must print a ${String(label)} section`).toBeGreaterThan(0);
    return section;
  };
  const numbers = (section: string) => section.match(/\d+(?:\.\d+)?/g) ?? [];

  const time = sectionFor(/\b(?:wall|time)\b/i);
  expect(time, "before/after wall median").toContain("2000");
  expect(time, "before/after wall median").toContain("1600");
  expect(numbers(time).length, "time must print median and spread").toBeGreaterThanOrEqual(2);

  const tokens = sectionFor(/token/i);
  expect(tokens, "before/after token median").toContain("200");
  expect(tokens, "before/after token median").toContain("160");
  expect(numbers(tokens).length, "tokens must print median and spread").toBeGreaterThanOrEqual(2);

  const rounds = sectionFor(/round/i);
  expect(rounds, "before round median").toMatch(/(?:^|\D)2(?:\D|$)/);
  expect(rounds, "after round median").toMatch(/(?:^|\D)1(?:\D|$)/);
  expect(numbers(rounds).length, "rounds must print median and spread").toBeGreaterThanOrEqual(2);

  const precision = sectionFor(/precision/i);
  expect(precision, "before precision median").toMatch(/0\.75|75(?:\.0+)?%/);
  expect(precision, "after precision median").toMatch(/0\.5(?:0+)?|50(?:\.0+)?%/);
  expect(numbers(precision).length, "precision must print median and spread").toBeGreaterThanOrEqual(2);

  const verdictLine = result.stdout.split("\n").find((line) => {
    return /^\s*(?:verdict|result|status)\b.*\b(?:pass|fail)\b/i.test(line) || /^\s*(?:pass|fail)\s*$/i.test(line);
  });
  expect(verdictLine, "report is descriptive, never a pass/fail gate").toBeUndefined();
  expect(fs.existsSync(marker), "report must not invoke pi").toBe(false);
});

test("test_wf_and_mise_wiring", () => {
  const { env } = hermeticEnv();

  const help = runBash([path.join(ROOT, "scripts", "wf.sh"), "bench-workflow-loop", "--help"], env);
  expect(help.exitCode, `wf.sh must dispatch bench-workflow-loop: ${help.stderr}`).toBe(0);
  expect(help.combined, "help must name the command").toMatch(/bench-workflow-loop/i);

  const taskPath = path.join(ROOT, ".mise", "tasks", "bench-workflow-loop");
  expect(fs.existsSync(taskPath), "mise task file must exist").toBe(true);
  const task = fs.readFileSync(taskPath, "utf8");
  expect(task.startsWith("#!/usr/bin/env bash\n")).toBe(true);
  expect(task).toContain("set -euo pipefail");
  expect(task).toMatch(/^#MISE description="[^"]+"$/m);
  expect(task).toMatch(/^# Usage: mise run bench-workflow-loop/m);
  expect(task, "mise task must forward all args to the launcher").toMatch(
    /scripts\/wf\.sh bench-workflow-loop "\$@"/,
  );

  const forwarded = runBash([taskPath, "--help"], env);
  expect(forwarded.exitCode, `mise task must forward --help: ${forwarded.stderr}`).toBe(0);
  expect(forwarded.combined, "forwarded help must name the command").toMatch(/bench-workflow-loop/i);
});
