// Plan 20261201-090 / TASK 1 — red tests for the gates timing harness.
// Contract seams exercised here (all hermetic: stubbed gates only — no real
// docs-lint/check-drift run, no model call, no network, no keys):
//   bun scripts/bench-gates.ts [--out <file>] [--suite]
//   BENCH_GATES='[{"name":"<gate>","cmd":"<shell command>"}]'
// When BENCH_GATES is set, the script must run exactly that injected gate list
// (each `cmd` executed via a shell) instead of the default dprint / docs-lint /
// check-drift chain — the seam that keeps these tests hermetic, since a real
// docs-lint would touch the network. The `--suite` flag is never used here: it
// would run the full bun test suite from inside the suite.
//
// Selectors:
//   Test: test_bench_gates_schema_pinned
//   Test: test_bench_gates_exit_propagation
//   Test: test_bench_gates_no_side_effects

import { expect, test } from "bun:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const ROOT = path.resolve(import.meta.dir, "..");
const SCRIPT = path.join(ROOT, "scripts", "bench-gates.ts");
const TASK = path.join(ROOT, ".mise", "tasks", "bench-gates");

type GateSpec = { name: string; cmd: string };
type Proc = { exitCode: number | null; stdout: string; stderr: string };

/** Token scan shared by the script and the mise task: a timing harness has no
 *  business opening a socket, shelling out to curl, or reading a credential. */
const FORBIDDEN_CALLS: Array<{ pattern: RegExp; label: string }> = [
  { pattern: /\bfetch\s*\(/, label: "fetch()" },
  { pattern: /\b(?:http|https|net|tls)\.request\s*\(/, label: "http(s)/net request()" },
  { pattern: /\bXMLHttpRequest\b/, label: "XMLHttpRequest" },
  { pattern: /\bWebSocket\b/, label: "WebSocket" },
  { pattern: /\bnode:(?:http|https|net|tls|dgram|dns)\b/, label: "node network module" },
  { pattern: /(?:^|[\s"'`(])curl\s/, label: "curl" },
  { pattern: /(?:^|[\s"'`(])wget\s/, label: "wget" },
  { pattern: /\b(?:axios|node-fetch|undici|superagent)\b/i, label: "HTTP client library" },
  { pattern: /Bun\.spawnSync\(\s*\[\s*["']pi(?:-coding-agent)?["']/, label: "pi model CLI" },
  { pattern: /\b(?:anthropic|openai|deepseek|mistralai)\b/i, label: "model provider" },
  { pattern: /\bclaude-\d|\bgpt-\d/i, label: "model id" },
  { pattern: /API_KEY|AUTH_TOKEN|ACCESS_TOKEN|BEARER_TOKEN|CLIENT_SECRET|CREDENTIAL/i, label: "credential env var" },
];

function scratch(prefix: string): string {
  return fs.mkdtempSync(path.join(os.tmpdir(), prefix));
}

/** No key, no auth file, and a `pi` stub that records any model invocation. */
function hermeticEnv(): { env: Record<string, string>; marker: string; dir: string } {
  const dir = scratch("bench-gates-env-");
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

function readScript(): string {
  expect(fs.existsSync(SCRIPT), "scripts/bench-gates.ts must exist (Wave B implements it)").toBe(true);
  return fs.readFileSync(SCRIPT, "utf8");
}

/** Guard before every spawn: without the seam the script would run the real
 *  gate chain (network-capable docs-lint) instead of failing fast. */
function requireInjectedGateSeam(script: string): void {
  expect(
    script,
    "bench-gates must read BENCH_GATES (JSON [{name,cmd}]) so tests can inject stub gates hermetically",
  ).toContain("BENCH_GATES");
}

function runBenchGates(args: string[], env: Record<string, string>, gates: GateSpec[]): Proc {
  const proc = Bun.spawnSync([process.execPath, SCRIPT, ...args], {
    cwd: ROOT,
    env: { ...env, BENCH_GATES: JSON.stringify(gates) },
    encoding: "utf8",
    maxBuffer: 8 * 1024 * 1024,
    timeout: 60_000,
  });
  const stdout = typeof proc.stdout === "string" ? proc.stdout : String(proc.stdout ?? "");
  const stderr = typeof proc.stderr === "string" ? proc.stderr : String(proc.stderr ?? "");
  return { exitCode: proc.exitCode, stdout, stderr };
}

function parseJson(text: string, what: string): Record<string, any> {
  try {
    return JSON.parse(text);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`${what} must be JSON (${reason})\n---\n${text}`);
  }
}

function gitPorcelain(): string {
  const proc = Bun.spawnSync(["git", "status", "--porcelain"], {
    cwd: ROOT,
    encoding: "utf8",
    timeout: 30_000,
  });
  expect(proc.exitCode, "git status must run").toBe(0);
  return String(proc.stdout ?? "");
}

test("test_bench_gates_schema_pinned", () => {
  const script = readScript();
  requireInjectedGateSeam(script);

  const dir = scratch("bench-gates-schema-");
  const out = path.join(dir, "gates.json");
  const { env, marker } = hermeticEnv();
  const gates: GateSpec[] = [
    { name: "stub-sleep", cmd: "sleep 0.15" },
    { name: "stub-pass", cmd: "true" },
  ];

  const result = runBenchGates(["--out", out], env, gates);
  expect(result.exitCode, `stubbed gates must succeed: ${result.stderr}`).toBe(0);

  // stdout carries the same JSON as the --out artifact (spec decision).
  const fromStdout = parseJson(result.stdout.trim(), "stdout");
  expect(fs.existsSync(out), "--out must write the artifact").toBe(true);
  const artifact = parseJson(fs.readFileSync(out, "utf8"), "artifact");
  expect(fromStdout, "stdout must carry the same JSON as --out").toEqual(artifact);

  // Exactly runAt, gates, totalMs — no extra top-level fields.
  expect(Object.keys(artifact).sort()).toEqual(["gates", "runAt", "totalMs"]);
  expect(typeof artifact.runAt, "runAt must be a timestamp string").toBe("string");
  expect(Number.isFinite(Date.parse(artifact.runAt)), "runAt must parse as a date").toBe(true);
  expect(Array.isArray(artifact.gates), "gates must be an array").toBe(true);
  expect(typeof artifact.totalMs, "totalMs must be a number").toBe("number");
  expect(Number.isFinite(artifact.totalMs)).toBe(true);

  // Exactly the injected gates, in order, each with name/ms/exit.
  expect(artifact.gates.length, "the injected gate list must run, not the default chain").toBe(gates.length);
  expect(artifact.gates.map((gate: any) => gate.name)).toEqual(gates.map((gate) => gate.name));
  for (const [index, gate] of (artifact.gates as any[]).entries()) {
    for (const field of ["name", "ms", "exit"] as const) {
      expect(Object.hasOwn(gate, field), `gate ${index} is missing ${field}`).toBe(true);
      expect(gate[field], `gate ${index} field ${field} must not be null`).not.toBeNull();
    }
    expect(typeof gate.name, "gate name must be a string").toBe("string");
    expect(typeof gate.ms, "gate ms must be a number").toBe("number");
    expect(Number.isFinite(gate.ms)).toBe(true);
    expect(gate.ms).toBeGreaterThanOrEqual(0);
    expect(typeof gate.exit, "gate exit must be a number").toBe("number");
    expect(Number.isInteger(gate.exit)).toBe(true);
  }
  expect(artifact.gates[0].exit, "the passing gate records exit 0").toBe(0);

  // totalMs ≈ Σ(gate ms) within tolerance; the sleep gate proves ms is really
  // measured wall time, not a constant.
  const sum = (artifact.gates as any[]).reduce((total: number, gate: any) => total + gate.ms, 0);
  expect(artifact.gates[0].ms, "wall time must be really measured (sleep 0.15 gate)").toBeGreaterThanOrEqual(100);
  expect(sum).toBeGreaterThanOrEqual(100);
  expect(Math.abs(artifact.totalMs - sum), `totalMs ${artifact.totalMs} must track the gate sum ${sum}`)
    .toBeLessThanOrEqual(500);

  expect(fs.existsSync(marker), "bench-gates must never invoke the pi model CLI").toBe(false);
});

test("test_bench_gates_exit_propagation", () => {
  const script = readScript();
  requireInjectedGateSeam(script);

  const dir = scratch("bench-gates-exit-");
  const out = path.join(dir, "gates.json");
  const { env, marker } = hermeticEnv();
  const gates: GateSpec[] = [
    { name: "stub-pass", cmd: "true" },
    { name: "stub-fail", cmd: "exit 3" },
  ];

  const result = runBenchGates(["--out", out], env, gates);
  expect(result.exitCode, "a failing gate must propagate to a non-zero script exit").not.toBe(0);

  // The JSON artifact is still emitted: to --out and on stdout.
  expect(fs.existsSync(out), "--out artifact must still be written on failure").toBe(true);
  const artifact = parseJson(fs.readFileSync(out, "utf8"), "artifact");
  expect(parseJson(result.stdout.trim(), "stdout"), "stdout must still carry the JSON").toEqual(artifact);
  expect(Object.keys(artifact).sort()).toEqual(["gates", "runAt", "totalMs"]);

  // Both injected gates are recorded, the failing one with its non-zero exit.
  expect(artifact.gates.length, "both injected gates are recorded").toBe(2);
  expect(artifact.gates[0].name).toBe("stub-pass");
  expect(artifact.gates[0].exit).toBe(0);
  const failing = (artifact.gates as any[]).find((gate) => gate.name === "stub-fail");
  expect(failing, "the failing gate must appear in the artifact").toBeDefined();
  expect(typeof failing.exit, "the failing gate records its exit as a number").toBe("number");
  expect(failing.exit, "the failing gate records its non-zero exit").not.toBe(0);

  expect(fs.existsSync(marker), "bench-gates must never invoke the pi model CLI").toBe(false);
});

test("test_bench_gates_no_side_effects", () => {
  const script = readScript();
  requireInjectedGateSeam(script);
  expect(fs.existsSync(TASK), ".mise/tasks/bench-gates must exist").toBe(true);
  const task = fs.readFileSync(TASK, "utf8");

  // (a) No model or network call exists in the script or the mise task.
  const surfaces: Array<[string, string]> = [
    ["scripts/bench-gates.ts", script],
    [".mise/tasks/bench-gates", task],
  ];
  for (const [label, source] of surfaces) {
    for (const { pattern, label: forbidden } of FORBIDDEN_CALLS) {
      expect(pattern.test(source), `${label} must not contain ${forbidden} (${String(pattern)})`).toBe(false);
    }
  }

  // (b) The default chain and its --suite extension are named in the script
  //     (spec decisions) — static check only, never executed here.
  expect(script, "the default chain must include dprint").toContain("dprint");
  expect(script, "the default chain must include docs-lint").toContain("docs-lint");
  expect(script, "the default chain must include check-drift").toContain("check-drift");
  expect(script, "--suite must be an offered flag").toContain("--suite");

  // (c) The mise task follows the file-task pattern and forwards to the script.
  expect(task.startsWith("#!/usr/bin/env bash\n"), "file task must start with the bash shebang").toBe(true);
  expect(task, "strict shell mode").toContain("set -euo pipefail");
  expect(task, "#MISE description").toMatch(/^#MISE description="[^"]+"$/m);
  expect(task, "usage comment").toMatch(/^# Usage: mise run bench-gates\b/m);
  expect(task, "the task must forward \"$@\" to scripts/bench-gates.ts").toMatch(
    /^.*scripts\/bench-gates\.ts.*"\$@"$/m,
  );
  expect(fs.statSync(TASK).mode & 0o111, "the file task must be executable").not.toBe(0);

  // (d) Running with stubbed gates leaves the repo byte-for-byte untouched.
  const dir = scratch("bench-gates-side-effects-");
  const { env, marker } = hermeticEnv();
  const before = gitPorcelain();
  const result = runBenchGates(["--out", path.join(dir, "gates.json")], env, [
    { name: "stub-pass", cmd: "true" },
  ]);
  const after = gitPorcelain();
  expect(result.exitCode, `stubbed run must succeed: ${result.stderr}`).toBe(0);
  expect(after, "bench-gates must not mutate the repo").toBe(before);
  expect(fs.existsSync(marker), "bench-gates must never invoke the pi model CLI").toBe(false);
});
