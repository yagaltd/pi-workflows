// Deterministic settle default (plan 20261201-090 TASK 2).
//
// The default `closeout.mjs judge` path derives findings mechanically from the
// report's own sections and must never import the ask module
// (scripts/judge.mjs); `--model-settle` re-enables the typesafe ask path.
// Fixtures are embedded here and written to mkdtemp dirs — no repo fixture
// files, no network. The subprocess runs register a loader that swaps
// scripts/judge.mjs for a module that throws on import, so "the ask module is
// not imported on this path" is pinned by construction; JUDGE_AUDIT and the
// TYPESAFE_* env vars are poisoned as a second line of defense.
import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";
import { main, parseArgs } from "../scripts/closeout.mjs";

const ROOT = path.resolve(import.meta.dir, "..");
const CLOSEOUT = path.join(ROOT, "scripts", "closeout.mjs");
const ASK_IMPORT_MARKER = "ASK MODULE IMPORTED ON DEFAULT SETTLE PATH";

const PLAN = `# Plan: fixture deterministic settle (090)

> Plan ID: 20261201-090
> Status: APPROVED

## Tasks

### TASK 1 (Tier B, 🟡): fixture shipped task — src/a.ts
- **Status**: ✅ DONE
- **Wave**: 1

## Execution Notes

- TASK 1 ✅ context: no changes
- DEVIATION: fixture state lives in temp dirs — because hermeticity — implication: no repo writes
- DISCOVERY: settle selectors bind to bun test names
- DEFERRED: model settle stays opt-in — because determinism first — implication: default path never asks
`;

const REPORT = `## Close-out — 20261201-090

### Shipped
- task-1 (B) fixture shipped task

### Deviations
- fixture state lives in temp dirs — because hermeticity — implication: no repo writes

### Discoveries
- settle selectors bind to bun test names

### Deferred
- model settle stays opt-in — because determinism first — implication: default path never asks

### Watch
- open dispatches: none
- proofs recorded: 1
- lessons from_untrusted: 0
- golden cases: 11

### Next moves
- queue empty — nothing open
`;

// Same canonical report, but the Deferred section carries no content at all —
// neither an item nor the "none declared" placeholder.
const REPORT_MISSING_DEFERRED = REPORT.replace(
  /### Deferred\n[^\n]*\n/,
  "### Deferred\n",
);

const HOOK = `import { register } from "node:module";
register("./loader.mjs", import.meta.url);
`;

// Any resolution of scripts/judge.mjs (any importer) is swapped for the
// blocked module; the blocked module's own star-import of the real judge is
// exempt so linking succeeds and evaluation — not linking — raises the marker.
const LOADER = `export async function resolve(specifier, context, nextResolve) {
  const parent = context.parentURL || "";
  const resolved = await nextResolve(specifier, context);
  if (
    typeof resolved.url === "string"
    && resolved.url.endsWith("/scripts/judge.mjs")
    && !parent.endsWith("/ask-module-blocked.mjs")
  ) {
    return { ...resolved, url: new URL("./ask-module-blocked.mjs", import.meta.url).href, shortCircuit: true };
  }
  return resolved;
}
`;

// Re-exports every name the real judge provides (so any static import links),
// then throws during evaluation: importing the ask module on the default path
// is a loud, greppable failure instead of a silent link error.
const BLOCKED = `export * from ${JSON.stringify(pathToFileURL(path.join(ROOT, "scripts", "judge.mjs")).href)};
throw new Error(${JSON.stringify(ASK_IMPORT_MARKER)});
`;

const fixture = () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "settle-"));
  const planPath = path.join(dir, "plan.md");
  const reportPath = path.join(dir, "report.md");
  const missingPath = path.join(dir, "report-missing-deferred.md");
  fs.writeFileSync(planPath, PLAN);
  fs.writeFileSync(reportPath, REPORT);
  fs.writeFileSync(missingPath, REPORT_MISSING_DEFERRED);
  fs.writeFileSync(path.join(dir, "hook.mjs"), HOOK);
  fs.writeFileSync(path.join(dir, "loader.mjs"), LOADER);
  fs.writeFileSync(path.join(dir, "ask-module-blocked.mjs"), BLOCKED);
  return { dir, planPath, reportPath, missingPath };
};

const spawnJudge = (dir: string, planPath: string, reportPath: string) =>
  spawnSync(
    "node",
    [
      "--import",
      path.join(dir, "hook.mjs"),
      CLOSEOUT,
      "judge",
      "--plan",
      planPath,
      "--report-file",
      reportPath,
    ],
    {
      cwd: dir,
      encoding: "utf8",
      timeout: 30_000,
      env: {
        ...process.env,
        JUDGE_AUDIT: path.join(dir, "judge-audit.jsonl"),
        TYPESAFE_API_KEY: "bait",
        TYPESAFE_BASE_URL: "http://127.0.0.1:9",
      },
    },
  );

/** First complete JSON object in the text, or null. */
const verdictJson = (text: string): string | null => {
  const start = text.indexOf("{");
  if (start < 0) return null;
  let depth = 0;
  let inString = false;
  let escaped = false;
  for (let i = start; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (escaped) escaped = false;
      else if (ch === "\\") escaped = true;
      else if (ch === "\"") inString = false;
      continue;
    }
    if (ch === "\"") inString = true;
    else if (ch === "{") depth++;
    else if (ch === "}") {
      depth--;
      if (depth === 0) {
        const candidate = text.slice(start, i + 1);
        try {
          JSON.parse(candidate);
          return candidate;
        } catch {
          return null;
        }
      }
    }
  }
  return null;
};

const runMain = async (argv: string[], opts: Record<string, unknown>) => {
  const lines: string[] = [];
  const orig = console.log;
  console.log = (...a: unknown[]) => lines.push(a.map(String).join(" "));
  try {
    return { code: await main(argv, opts), stdout: lines.join("\n") };
  } finally {
    console.log = orig;
  }
};

/** Point the judge client's network knobs at an unreachable endpoint + audit sink. */
const poisonJudgeEnv = (dir: string) => {
  const keys = ["TYPESAFE_API_KEY", "TYPESAFE_BASE_URL", "JUDGE_AUDIT"] as const;
  const saved: Record<string, string | undefined> = {};
  for (const k of keys) saved[k] = process.env[k];
  process.env.TYPESAFE_API_KEY = "bait";
  process.env.TYPESAFE_BASE_URL = "http://127.0.0.1:9";
  process.env.JUDGE_AUDIT = path.join(dir, "judge-audit.jsonl");
  return () => {
    for (const k of keys) {
      if (saved[k] === undefined) delete process.env[k];
      else process.env[k] = saved[k]!;
    }
  };
};

describe("deterministic settle default (plan 20261201-090)", () => {
  test("test_mechanical_settle_no_network", () => {
    const { dir, planPath, reportPath } = fixture();
    const r = spawnJudge(dir, planPath, reportPath);
    expect(r.error).toBeUndefined();
    // Mechanical settle exits 0 (no findings) or 1 (findings) — never a crash.
    expect([0, 1]).toContain(r.status);
    // The ask module (scripts/judge.mjs) is not imported on this path: the
    // registered loader swaps it for a module that throws on import.
    expect(r.stderr).not.toContain(ASK_IMPORT_MARKER);
    // No ask run in-process or via a spawned judge either.
    expect(r.stderr).not.toContain("JUDGE SKIPPED");
    expect(fs.existsSync(path.join(dir, "judge-audit.jsonl"))).toBe(false);
  });

  test("test_settle_byte_identical", () => {
    const { dir, planPath, reportPath } = fixture();
    const first = spawnJudge(dir, planPath, reportPath);
    const second = spawnJudge(dir, planPath, reportPath);
    expect([0, 1]).toContain(first.status);
    expect([0, 1]).toContain(second.status);
    const v1 = verdictJson(first.stdout ?? "");
    const v2 = verdictJson(second.stdout ?? "");
    expect(v1, `no verdict JSON in stdout:\n${first.stdout}`).not.toBeNull();
    expect(v2, `no verdict JSON in stdout:\n${second.stdout}`).not.toBeNull();
    // Same input twice ⇒ byte-identical verdict JSON.
    expect(v2).toBe(v1);
  });

  test("test_missing_section_finding", () => {
    const { dir, planPath, missingPath } = fixture();
    const r = spawnJudge(dir, planPath, missingPath);
    expect(r.stderr).not.toContain(ASK_IMPORT_MARKER);
    // Findings present ⇒ exit 1 (0 = no findings, 2 = usage).
    expect(r.status).toBe(1);
    const findings = (r.stdout ?? "").split("\n").filter((l) => l.startsWith("FINDING:"));
    expect(findings.length).toBeGreaterThan(0);
    // The finding names the section that lacks content.
    expect(findings.some((l) => /deferred/i.test(l))).toBe(true);
  });

  test("test_model_settle_flag_preserved", async () => {
    const source = fs.readFileSync(CLOSEOUT, "utf8");
    // The model-settle flag survives in the CLI surface…
    expect(source).toContain("--model-settle");
    expect(parseArgs(["judge", "--plan", "plan.md", "--model-settle"]).error).toBeUndefined();
    // …and the model ask path is still wired to scripts/judge.mjs.
    expect(source).toMatch(/(?:from\s+|import\(\s*)["']\.\/judge\.mjs["']/);

    const { dir, planPath, reportPath } = fixture();
    const calls: number[] = [];
    const askSpy = async () => {
      calls.push(1);
      return { status: 0, verdict: [] };
    };
    const restore = poisonJudgeEnv(dir);
    try {
      // Default path contains no ask invocation.
      const def = await runMain(["judge", "--plan", planPath, "--report-file", reportPath], { ask: askSpy });
      expect(calls.length).toBe(0);
      expect([0, 1]).toContain(def.code);
      // --model-settle re-enables the ask path behind the flag.
      const mod = await runMain(
        ["judge", "--plan", planPath, "--report-file", reportPath, "--model-settle"],
        { ask: askSpy },
      );
      expect(calls.length).toBe(1);
      expect([0, 1]).toContain(mod.code);
    } finally {
      restore();
    }
  });
});
