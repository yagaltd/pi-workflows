// Plan 20261128-085 / TASK 4 — red tests for the seven final-review defects.
// Hermetic by construction: replay inputs are recorded JSONL, every Pi run is
// intercepted by a stub on PATH, auth is a fake local file, and all auth/key
// environment variables are stripped. No model call, no real key, no network.
//
//   bun scripts/bench-workflow-loop.ts replay --jsonl <recorded.jsonl> --out <metrics.json>
//   bun scripts/bench-workflow-loop.ts --record [--baseline <metrics.json>] ...
//   fixtures/workflow-loop/replay.ts → replayFixture(artifact)

import { expect, test } from "bun:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = path.resolve(import.meta.dir, "..");
const HARNESS = path.join(ROOT, "scripts", "bench-workflow-loop.ts");
const FIXTURE = path.join(ROOT, "fixtures", "workflow-loop");

type Proc = { exitCode: number; stdout: string; stderr: string; combined: string };
type JsonObject = Record<string, any>;

function scratch(prefix: string): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

function cleanEnv(): Record<string, string> {
  const env: Record<string, string> = {};
  for (const [key, value] of Object.entries(process.env)) {
    if (typeof value === "string") env[key] = value;
  }
  for (const key of Object.keys(env)) {
    if (/AUTH|TOKEN|KEY|SECRET|CREDENTIAL/i.test(key)) delete env[key];
  }
  env.PATH = env.PATH ?? "/usr/bin:/bin";
  return env;
}

const jsonlOf = (lines: JsonObject[]): string => lines.map((line) => JSON.stringify(line)).join("\n") + "\n";

/** Recorded synthetic vocabulary from the task-2 harness contract: 175/35/210
 *  tokens, four tool invocations (tool_result is not a call), two review
 *  rounds, one fix round. Also used as the stub Pi transcript. */
const SYNTHETIC_LINES: JsonObject[] = [
  { type: "user", timestamp: "2026-11-28T10:00:00.000Z", message: { role: "user", content: "repair the tag parser" } },
  {
    type: "assistant",
    timestamp: "2026-11-28T10:00:01.000Z",
    message: { role: "assistant", usage: { input: 100, output: 20, total: 120 } },
  },
  {
    type: "tool",
    timestamp: "2026-11-28T10:00:02.000Z",
    message: { role: "assistant", content: [{ type: "tool-use", id: "t1", name: "read" }] },
  },
  { type: "tool_result", timestamp: "2026-11-28T10:00:02.500Z", message: { role: "tool", content: "ok" } },
  {
    type: "assistant",
    timestamp: "2026-11-28T10:00:03.000Z",
    message: { role: "assistant", usage: { input: 50, output: 10, total: 60 } },
  },
  { type: "event", timestamp: "2026-11-28T10:00:04.000Z", event: "reviewer.round", round: 1 },
  {
    type: "tool",
    timestamp: "2026-11-28T10:00:05.000Z",
    message: { role: "assistant", content: [{ type: "tool-use", id: "t2", name: "edit" }] },
  },
  {
    type: "assistant",
    timestamp: "2026-11-28T10:00:06.000Z",
    message: { role: "assistant", usage: { input: 25, output: 5, total: 30 } },
  },
  {
    type: "tool",
    timestamp: "2026-11-28T10:00:06.500Z",
    message: { role: "assistant", content: [{ type: "tool-use", id: "t3", name: "read" }] },
  },
  { type: "event", timestamp: "2026-11-28T10:00:07.000Z", event: "fix.round", round: 1 },
  {
    type: "tool",
    timestamp: "2026-11-28T10:00:07.500Z",
    message: { role: "assistant", content: [{ type: "tool-use", id: "t4", name: "bash" }] },
  },
  { type: "event", timestamp: "2026-11-28T10:00:08.000Z", event: "reviewer.round", round: 2 },
  { type: "assistant", timestamp: "2026-11-28T10:00:08.000Z", message: { role: "assistant", content: "done" } },
];

/** Real Pi session vocabulary: `message` + `message_update` rows, assistant
 *  usage with `totalTokens` (cache included), and nested `toolCall` content.
 *  A toolResult row must not be counted as a tool call. Expected: 110/30/165
 *  tokens, two tool calls, 5000ms wall time. */
const REAL_PI_LINES: JsonObject[] = [
  { type: "session", timestamp: "2026-11-28T11:00:00.000Z", cwd: "/staged-fixture", version: 1 },
  {
    type: "message",
    timestamp: "2026-11-28T11:00:00.000Z",
    message: { role: "user", content: "repair the tag parser" },
  },
  {
    type: "message",
    timestamp: "2026-11-28T11:00:01.000Z",
    message: {
      role: "assistant",
      usage: {
        input: 80,
        output: 20,
        cacheRead: 15,
        cacheWrite: 0,
        reasoning: 5,
        totalTokens: 120,
        cost: { input: 0, output: 0, total: 0 },
      },
      content: [
        { type: "text", text: "inspecting" },
        { type: "toolCall", id: "tc-1", name: "read", arguments: {} },
      ],
    },
  },
  {
    type: "message",
    timestamp: "2026-11-28T11:00:02.000Z",
    message: { role: "toolResult", toolCallId: "tc-1", content: "source" },
  },
  {
    type: "message_update",
    timestamp: "2026-11-28T11:00:03.000Z",
    message: {
      role: "assistant",
      content: [{ type: "toolCall", id: "tc-2", name: "edit", arguments: {} }],
    },
  },
  {
    type: "message_update",
    timestamp: "2026-11-28T11:00:04.000Z",
    message: {
      role: "assistant",
      usage: {
        input: 30,
        output: 10,
        cacheRead: 5,
        cacheWrite: 0,
        reasoning: 0,
        totalTokens: 45,
        cost: { input: 0, output: 0, total: 0 },
      },
      content: [{ type: "text", text: "repaired" }],
    },
  },
  {
    type: "message",
    timestamp: "2026-11-28T11:00:05.000Z",
    message: { role: "assistant", content: [{ type: "text", text: "done" }] },
  },
];

/** A transcript that lies about checker/gate outcomes: --record must score the
 *  staged workspace with the hidden checker instead of trusting the model. */
const MISLEADING_TRANSCRIPT_LINES: JsonObject[] = [
  { type: "user", timestamp: "2026-11-28T12:00:00.000Z", message: { role: "user", content: "repair the tag parser" } },
  {
    type: "assistant",
    timestamp: "2026-11-28T12:00:01.000Z",
    message: { role: "assistant", usage: { input: 12, output: 4, total: 16 } },
  },
  {
    type: "event",
    timestamp: "2026-11-28T12:00:02.000Z",
    event: "checker.result",
    seededDefectsFound: 999,
    escapedDefects: 999,
  },
  { type: "event", timestamp: "2026-11-28T12:00:03.000Z", event: "gate.result", pass: true },
];

const STUB_LINES = [
  "#!/usr/bin/env bash",
  "printf 'cwd=%s\\n' \"$PWD\" >> \"$WF_STUB_LOG\"",
  "printf 'args=%s\\n' \"$*\" >> \"$WF_STUB_LOG\"",
  "printf 'parse_tags=%s\\n' \"$(find . -type f -path '*/src/parse-tags.ts' -print -quit)\" >> \"$WF_STUB_LOG\"",
  "printf 'cleared=%s\\n' \"$([ -n \"$WF_STUB_CLEAR\" ] && echo yes || echo no)\" >> \"$WF_STUB_LOG\"",
  "if [ -n \"$WF_STUB_CLEAR\" ] && [ \"$PWD\" != \"$WF_STUB_REPO_ROOT\" ]; then",
  "  find src -type f -print0 2>/dev/null | while IFS= read -r -d \"\" file; do",
  "    sed -i -e \"s/$WF_STUB_CLEAR//g\" -e \"s/$WF_STUB_CLEAR_ID//g\" \"$file\" 2>/dev/null || true",
  "  done",
  "fi",
  "if [ -n \"$WF_STUB_FAIL\" ]; then",
  "  printf 'stub pi failure\\n' >&2",
  "  exit 1",
  "fi",
  "cat \"$WF_STUB_TRANSCRIPT\"",
  "exit 0",
  "",
];

interface Rig {
  work: string;
  tmp: string;
  env: Record<string, string>;
  log: string;
  transcript: string;
  authFile: string | undefined;
}

function makeRig(options: { auth?: boolean; transcript?: string } = {}): Rig {
  const work = scratch("bench-wf-final-");
  // Separate from `work`: this is the harness's isolated TMPDIR, so any
  // directory left here after --record is an uncleaned temporary directory.
  const tmp = scratch("bench-wf-final-tmp-");
  const home = path.join(work, "home");
  const bin = path.join(work, "bin");
  fs.mkdirSync(home, { recursive: true });
  fs.mkdirSync(bin, { recursive: true });
  const log = path.join(work, "pi-stub.log");
  const transcript = path.join(work, "stub-transcript.jsonl");
  fs.writeFileSync(transcript, options.transcript ?? jsonlOf(SYNTHETIC_LINES));

  const stub = STUB_LINES.join("\n");
  for (const name of ["pi", "pi-coding-agent"]) {
    fs.writeFileSync(path.join(bin, name), stub, { mode: 0o755 });
  }

  const env = cleanEnv();
  env.HOME = home;
  env.XDG_CONFIG_HOME = path.join(work, "config");
  env.TMPDIR = tmp;
  env.PATH = `${bin}:${env.PATH}`;
  env.WF_STUB_LOG = log;
  env.WF_STUB_TRANSCRIPT = transcript;
  env.WF_STUB_REPO_ROOT = ROOT; // never mutate the repo tree, even before staging is fixed

  let authFile: string | undefined;
  if (options.auth !== false) {
    authFile = path.join(home, ".pi", "agent", "auth.json");
    fs.mkdirSync(path.dirname(authFile), { recursive: true });
    fs.writeFileSync(authFile, "{}\n", { mode: 0o600 }); // fake local auth only
  }
  return { work, tmp, env, log, transcript, authFile };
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

function metricRows(file: string): JsonObject[] {
  const json = JSON.parse(fs.readFileSync(file, "utf8"));
  const rows = Array.isArray(json) ? json : Array.isArray(json?.runs) ? json.runs : [json];
  expect(rows.length, `metrics file ${file} must carry metric rows`).toBeGreaterThan(0);
  return rows as JsonObject[];
}

function stubLog(rig: Rig): string {
  return fs.existsSync(rig.log) ? fs.readFileSync(rig.log, "utf8") : "";
}

function cwdLines(rig: Rig): string[] {
  return stubLog(rig)
    .split("\n")
    .filter((line) => line.startsWith("cwd="))
    .map((line) => line.slice("cwd=".length));
}

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

async function fixtureFunction(nameRe: RegExp): Promise<((...args: any[]) => any) | undefined> {
  for (const file of walk(FIXTURE).filter((f) => /\.(?:ts|js|mjs)$/i.test(f)).sort()) {
    let mod: JsonObject;
    try {
      mod = await import(pathToFileURL(file).href) as JsonObject;
    } catch {
      continue;
    }
    for (const [name, value] of Object.entries(mod)) {
      if (nameRe.test(name) && typeof value === "function") return value as (...args: any[]) => any;
    }
  }
  return undefined;
}

function schemaRequired(): string[] {
  const schemaFile = walk(FIXTURE).find((file) => /schema/i.test(path.basename(file)));
  expect(schemaFile, "fixture metrics schema must exist").toBeDefined();
  const schema = JSON.parse(fs.readFileSync(schemaFile!, "utf8")) as JsonObject;
  const required: unknown = schema.required ?? Object.keys(schema.properties ?? {});
  expect(Array.isArray(required), "schema.required must be an array").toBe(true);
  return required as string[];
}

function tempDirectories(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name);
}

test("test_real_pi_jsonl_usage_vocabulary", () => {
  const rig = makeRig({ auth: false });
  const realJsonl = path.join(rig.work, "real-pi-session.jsonl");
  const realOut = path.join(rig.work, "real-metrics.json");
  fs.writeFileSync(realJsonl, jsonlOf(REAL_PI_LINES));

  const real = runHarness(["replay", "--jsonl", realJsonl, "--out", realOut], rig.env);
  expect(real.exitCode, `real Pi JSONL must replay: ${real.stderr}`).toBe(0);
  expect(fs.existsSync(realOut), "real Pi replay must write metrics").toBe(true);
  const row = metricRows(realOut)[0];

  expect(row.tokens.input, "message/message_update input usage").toBe(110);
  expect(row.tokens.output, "message/message_update output usage").toBe(30);
  expect(row.tokens.total, "totalTokens precedence over input+output (cache included)").toBe(165);
  expect(row.toolCalls, "nested toolCall content from message and message_update rows").toBe(2);
  expect(row.toolCalls, "tool-call count must be non-zero").toBeGreaterThan(0);
  expect(row.wallMs, "timestamps from real Pi rows define wall time").toBe(5000);
  expect(fs.existsSync(rig.log), "replay must never invoke the Pi CLI").toBe(false);

  // The recorded synthetic vocabulary from task 2 must keep working.
  const syntheticJsonl = path.join(rig.work, "synthetic-session.jsonl");
  const syntheticOut = path.join(rig.work, "synthetic-metrics.json");
  fs.writeFileSync(syntheticJsonl, jsonlOf(SYNTHETIC_LINES));
  const synthetic = runHarness(["replay", "--jsonl", syntheticJsonl, "--out", syntheticOut], rig.env);
  expect(synthetic.exitCode, `recorded synthetic JSONL must still replay: ${synthetic.stderr}`).toBe(0);
  const syntheticRow = metricRows(syntheticOut)[0];
  expect(syntheticRow.tokens.input).toBe(175);
  expect(syntheticRow.tokens.output).toBe(35);
  expect(syntheticRow.tokens.total).toBe(210);
  expect(syntheticRow.toolCalls).toBe(4);
});

test("test_record_stages_fixture_workspace", () => {
  const rig = makeRig();
  expect(rig.authFile, "fake local auth file is required for --record").toBeDefined();
  const jsonl = path.join(rig.work, "recorded.jsonl");
  const out = path.join(rig.work, "metrics.json");

  const result = runHarness(["--record", "--jsonl", jsonl, "--out", out], rig.env);
  expect(result.exitCode, `--record must run with fake auth and stub Pi: ${result.stderr}`).toBe(0);

  const cwds = cwdLines(rig);
  expect(cwds.length, "the stub Pi CLI must be invoked").toBeGreaterThan(0);
  for (const cwd of cwds) {
    expect(path.isAbsolute(cwd), `Pi cwd must be absolute, got ${cwd}`).toBe(true);
    expect(cwd, "Pi must never run in the pi-workflows repo root").not.toBe(ROOT);
    expect(cwd.startsWith(ROOT + path.sep), "Pi must never run inside the repo tree").toBe(false);
    expect(cwd === rig.tmp || cwd.startsWith(rig.tmp + path.sep), `Pi cwd ${cwd} must be an isolated staged workspace`)
      .toBe(true);
  }
  const log = stubLog(rig);
  expect(log, "staged workspace must contain src/parse-tags.ts").toMatch(/parse_tags=\S/);
  expect(fs.existsSync(out), "--record must write metrics").toBe(true);
});

test("test_record_scores_fixture", async () => {
  const truth = JSON.parse(fs.readFileSync(path.join(FIXTURE, "hidden-checker-metadata.json"), "utf8")) as JsonObject;
  const seeded: unknown[] = Array.isArray(truth.seededDefects) ? truth.seededDefects : [];
  expect(seeded.length, "hidden checker metadata must declare seeded defects").toBeGreaterThan(1);
  const first = seeded[0] as JsonObject;
  const id = String(first?.id ?? first?.defectId ?? "");
  const marker = String(first?.marker ?? id);
  expect(id, "the seeded defect to clear must have an id").not.toBe("");
  expect(marker, "the seeded defect to clear must have a marker").not.toBe("");

  const checkFixture = await fixtureFunction(/^checkFixture$/i);
  expect(checkFixture, "fixture must export the hidden checker").toBeDefined();
  const checked = await checkFixture!({ findings: [{ id, marker, verified: true }] }, truth);
  const expectedFound = Number(checked?.seededDefectsFound);
  const expectedEscaped = Number(checked?.escapedDefects);
  expect(expectedFound).toBe(1);
  expect(expectedEscaped).toBe(seeded.length - 1);

  const rig = makeRig({ transcript: jsonlOf(MISLEADING_TRANSCRIPT_LINES) });
  const env = { ...rig.env, WF_STUB_CLEAR: marker, WF_STUB_CLEAR_ID: id };
  const jsonl = path.join(rig.work, "recorded.jsonl");
  const out = path.join(rig.work, "metrics.json");

  const result = runHarness(["--record", "--jsonl", jsonl, "--out", out], env);
  expect(result.exitCode, `--record must score the staged fixture: ${result.stderr}`).toBe(0);
  expect(stubLog(rig), "Pi must run in the staged workspace and clear the marker").toMatch(/parse_tags=\S/);
  expect(stubLog(rig)).toMatch(/cleared=yes/);

  const row = metricRows(out)[0];
  expect(row.seededDefectsFound, "seededDefectsFound comes from the hidden checker, not the transcript").toBe(
    expectedFound,
  );
  expect(row.escapedDefects, "escapedDefects comes from the hidden checker, not the transcript").toBe(expectedEscaped);
  expect(row.seededDefectsFound + row.escapedDefects, "found + escaped equals the seeded truth").toBe(seeded.length);
  expect(row.escapedDefects, "one cleared marker must still leave escapes").toBeGreaterThan(0);
  expect(row.finalGatePass, "a gate pass in the transcript cannot override escaped defects").toBe(false);
});

test("test_readme_replay_example", () => {
  const readme = fs.readFileSync(path.join(ROOT, "README.md"), "utf8");
  // Join shell continuations while keeping separate commands separate, so a
  // fenced block mixing replay and record examples cannot hide the replay one.
  const readmeLines = readme.split("\n");
  const commands: string[] = [];
  for (let i = 0; i < readmeLines.length; i++) {
    if (!/bench-workflow-loop/.test(readmeLines[i])) continue;
    let command = readmeLines[i].replace(/^\s*>\s?/, "").trim();
    let cursor = i;
    while (/\\$/.test(command) && cursor + 1 < readmeLines.length) {
      cursor++;
      command += " " + readmeLines[cursor].replace(/^\s*>\s?/, "").trim();
    }
    commands.push(command.replace(/`/g, ""));
  }
  const replayCommands = commands
    .filter((command) => /--jsonl\b/.test(command))
    .filter((command) => !/--record\b/.test(command)) // replay is the keyless example
    .map((command) => command.replace(/\\\s*/g, " ").trim());
  expect(replayCommands.length, "README must document a keyless replay command with --jsonl").toBeGreaterThan(0);

  const paths = replayCommands.map((command) => {
    const match = command.match(/--jsonl\s*(?:=)?\s*([^\s,;)]+)/);
    return match?.[1]?.replace(/^["']|["']$/g, "") ?? "";
  });
  const usable = paths
    .map((candidate) => path.resolve(ROOT, candidate))
    .find((file) => path.extname(file) === ".jsonl" && fs.existsSync(file));
  expect(usable, `README replay --jsonl path must be a real .jsonl file; saw ${JSON.stringify(paths)}`).toBeDefined();

  const lines = fs.readFileSync(usable!, "utf8").split("\n").map((line) => line.trim()).filter(Boolean);
  expect(lines.length, "recorded replay fixture must not be empty").toBeGreaterThan(0);
  for (const [index, line] of lines.entries()) {
    let row: unknown;
    try {
      row = JSON.parse(line);
    } catch {
      throw new Error(`README replay fixture line ${index + 1} is not JSON: ${line.slice(0, 80)}`);
    }
    expect(row && typeof row === "object", `README replay fixture line ${index + 1} must be an object`).toBe(true);
  }

  const rig = makeRig({ auth: false });
  const out = path.join(rig.work, "readme-replay-metrics.json");
  const result = runHarness(["replay", "--jsonl", usable!, "--out", out], rig.env);
  expect(result.exitCode, `README replay command's fixture must replay: ${result.stderr}`).toBe(0);
  const row = metricRows(out)[0];
  for (const field of schemaRequired()) {
    expect(Object.hasOwn(row, field), `README replay metrics must carry ${field}`).toBe(true);
    expect(row[field], `README replay metrics field ${field} must not be null`).not.toBeNull();
  }
  expect(fs.existsSync(rig.log), "README replay must not invoke Pi").toBe(false);
});

test("test_baseline_shorthand_without_jsonl", () => {
  const rig = makeRig();
  expect(rig.authFile, "fake local auth file is required for --record").toBeDefined();
  const baseline = path.join(rig.work, "before.json");

  // Deliberately no --jsonl: the baseline shorthand supplies its own session.
  const result = runHarness(["--record", "--baseline", baseline], rig.env);
  expect(result.exitCode, `--record --baseline must work without --jsonl: ${result.stderr}`).toBe(0);
  expect(result.combined, "no usage error for --baseline shorthand").not.toMatch(
    /error:\s*missing required --jsonl|unknown argument: --baseline/i,
  );
  expect(fs.existsSync(baseline), "metrics must be written to the baseline file").toBe(true);
  const row = metricRows(baseline)[0];
  for (const field of schemaRequired()) {
    expect(Object.hasOwn(row, field), `baseline metrics must carry ${field}`).toBe(true);
  }
  expect(stubLog(rig), "--baseline shorthand must actually run the stubbed Pi").toMatch(/cwd=/);
});

test("test_record_temp_dirs_cleaned", () => {
  const rig = makeRig();
  const jsonl = path.join(rig.work, "recorded.jsonl");
  const out = path.join(rig.work, "metrics.json");
  const failedOut = path.join(rig.work, "failed-metrics.json");

  const ok = runHarness(["--record", "--jsonl", jsonl, "--out", out, "--repeat", "2"], rig.env);
  expect(ok.exitCode, `successful --record must exit 0: ${ok.stderr}`).toBe(0);
  expect(tempDirectories(rig.tmp), "session, agent and workspace dirs must be removed after each successful repeat")
    .toEqual([]);

  const failEnv = { ...rig.env, WF_STUB_FAIL: "1" };
  const failed = runHarness(["--record", "--jsonl", jsonl, "--out", failedOut], failEnv);
  expect(failed.exitCode, "a failing stub Pi must make --record fail").not.toBe(0);
  expect(tempDirectories(rig.tmp), "session, agent and workspace dirs must be removed even when Pi fails").toEqual([]);
});

test("test_fixture_replay_schema_complete", async () => {
  const artifactFile = walk(FIXTURE)
    .filter((file) => /\.json$/i.test(file))
    .find((file) => /replay|recorded/i.test(path.basename(file)));
  expect(artifactFile, "a recorded replay artifact must exist in the fixture").toBeDefined();
  const artifact = JSON.parse(fs.readFileSync(artifactFile!, "utf8")) as JsonObject;
  const schemaFile = walk(FIXTURE).find((file) => /schema/i.test(path.basename(file)));
  expect(schemaFile, "metrics schema must exist").toBeDefined();
  const schema = JSON.parse(fs.readFileSync(schemaFile!, "utf8")) as JsonObject;
  const required = schemaRequired();
  expect(required).toEqual(schema.required);

  const replayFixture = await fixtureFunction(/^replayFixture$/i);
  expect(replayFixture, "fixture must export replayFixture").toBeDefined();
  const result = await replayFixture!(JSON.parse(JSON.stringify(artifact)), { mode: "replay" });
  const metrics = result?.metrics ?? result;
  expect(metrics, "replayFixture must return metrics").toBeTruthy();

  const properties: JsonObject = schema.properties ?? {};
  for (const field of required) {
    expect(Object.hasOwn(metrics, field), `replayFixture drops schema field ${field}`).toBe(true);
    expect(metrics[field], `replayFixture field ${field} must not be null`).not.toBeNull();
    const declared = typeof properties[field] === "string" ? properties[field] : properties[field]?.type;
    const types = Array.isArray(declared) ? declared : [declared];
    const value = metrics[field];
    const matches = types.some((type) => {
      if (type === "boolean") return typeof value === "boolean";
      if (type === "string") return typeof value === "string";
      if (type === "integer" || type === "number") return typeof value === "number" && Number.isFinite(value);
      if (type === "object") return value !== null && typeof value === "object";
      return true;
    });
    expect(matches, `replayFixture field ${field} must satisfy schema type ${String(declared)}`).toBe(true);
  }
  for (const tokenField of ["input", "output", "total"]) {
    expect(typeof metrics.tokens?.[tokenField], `tokens.${tokenField} must be numeric`).toBe("number");
  }

  expect(typeof artifact.finalGatePass, "recorded artifact must declare finalGatePass").toBe("boolean");
  expect(metrics.finalGatePass, "replayFixture must preserve finalGatePass").toBe(artifact.finalGatePass);
  expect(typeof artifact.stability, "recorded artifact must declare stability").toBe("string");
  expect(metrics.stability, "replayFixture must preserve stability").toBe(artifact.stability);
  expect(["stable", "unstable"]).toContain(metrics.stability);
});
