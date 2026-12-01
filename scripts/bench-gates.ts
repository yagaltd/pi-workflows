// bench-gates — wall-clock timing harness for the mechanical gate chain.
//
// Runs each gate sequentially, measures real wall time per gate, and emits a
// schema-pinned JSON artifact with exactly runAt, gates[{name,ms,exit}],
// totalMs. The JSON goes to stdout always; --out <file> writes the same
// artifact. A non-zero gate exit still emits the JSON, then the script exits
// with the failing gate's code. Read-only gates: the script never mutates
// the repo.
//
// Usage:
//   bun scripts/bench-gates.ts [--out <file>] [--suite]
//
// BENCH_GATES='[{"name":"<gate>","cmd":"<shell command>"}]' replaces the
// default chain (dprint, docs-lint, check-drift; --suite adds the full bun
// test suite) with an injected gate list — the hermetic seam for tests.
import fs from "node:fs";
import path from "node:path";

type GateSpec = { name: string; cmd: string };
type GateResult = { name: string; ms: number; exit: number };

const ROOT = path.resolve(import.meta.dir, "..");

const USAGE = `bench-gates — time the mechanical gate chain
usage: bun scripts/bench-gates.ts [--out <file>] [--suite]

flags:
  --out <file>   write the JSON artifact to <file> (stdout always carries it)
  --suite        additionally time the full bun test suite
  --help, -h     show this help

env:
  BENCH_GATES    JSON [{name,cmd}] gate list replacing the default chain
`;

function fail(message: string): never {
  process.stderr.write(`bench-gates: ${message}\n`);
  process.exit(2);
}

/** Default chain: the mechanical gates, sequential; --suite adds the tests. */
function defaultGates(suite: boolean): GateSpec[] {
  const gates: GateSpec[] = [
    { name: "dprint", cmd: "dprint check" },
    { name: "docs-lint", cmd: "bash scripts/docs-lint.sh" },
    { name: "check-drift", cmd: "bash scripts/check-drift.sh" },
  ];
  if (suite) gates.push({ name: "test", cmd: "bun test" });
  return gates;
}

function injectedGates(): GateSpec[] | undefined {
  const raw = process.env.BENCH_GATES;
  if (raw === undefined || raw === "") return undefined;
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch (error) {
    const reason = error instanceof Error ? error.message : String(error);
    return fail(`BENCH_GATES must be JSON: ${reason}`);
  }
  if (!Array.isArray(parsed)) return fail("BENCH_GATES must be a JSON array");
  return parsed.map((entry, index) => {
    if (typeof entry !== "object" || entry === null) {
      return fail(`BENCH_GATES[${index}] must be an object`);
    }
    const { name, cmd } = entry as Partial<GateSpec>;
    if (typeof name !== "string" || typeof cmd !== "string") {
      return fail(`BENCH_GATES[${index}] needs string name and cmd`);
    }
    return { name, cmd };
  });
}

function parseArgs(argv: string[]): { out?: string; suite: boolean } {
  let out: string | undefined;
  let suite = false;
  for (let index = 0; index < argv.length; index++) {
    const arg = argv[index];
    if (arg === "--help" || arg === "-h") {
      process.stdout.write(USAGE);
      process.exit(0);
    } else if (arg === "--suite") {
      suite = true;
    } else if (arg === "--out") {
      const value = argv[++index];
      if (value === undefined) fail("missing value for --out");
      out = value;
    } else {
      fail(`unknown argument: ${arg}`);
    }
  }
  return { out, suite };
}

/** One gate, timed by wall clock; gate output is relayed on failure only so
 *  stdout stays pure JSON. */
function runGate(gate: GateSpec): GateResult {
  const started = performance.now();
  const proc = Bun.spawnSync(["bash", "-c", gate.cmd], {
    cwd: ROOT,
    stdout: "pipe",
    stderr: "pipe",
    encoding: "utf8",
  });
  const ms = performance.now() - started;
  const exit = proc.exitCode ?? 1;
  if (exit !== 0) {
    process.stderr.write(String(proc.stdout ?? ""));
    process.stderr.write(String(proc.stderr ?? ""));
  }
  return { name: gate.name, ms, exit };
}

function main(): void {
  const { out, suite } = parseArgs(process.argv.slice(2));
  const gates = injectedGates() ?? defaultGates(suite);

  const runAt = new Date().toISOString();
  const started = performance.now();
  const results = gates.map(runGate);
  const totalMs = performance.now() - started;

  const json = `${JSON.stringify({ runAt, gates: results, totalMs }, null, 2)}\n`;
  process.stdout.write(json);
  if (out !== undefined) fs.writeFileSync(out, json);

  const failed = results.find((gate) => gate.exit !== 0);
  if (failed !== undefined) process.exitCode = failed.exit;
}

main();
