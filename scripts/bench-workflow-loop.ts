// bench-workflow-loop — repeatable workflow-loop benchmark over one fixed task.
//
// Modes:
//   replay (default)  parse a recorded session JSONL, no model, key or network
//   --record          opt-in owner run through Pi with pinned model/thinking
//                     and per-repeat isolated session/agent dirs
//   report            compare two metrics JSON files by median + spread
//
// Usage:
//   bun scripts/bench-workflow-loop.ts replay --jsonl <file> --out <metrics.json> [--repeat N]
//   bun scripts/bench-workflow-loop.ts --jsonl <file> --out <metrics.json>
//   bun scripts/bench-workflow-loop.ts --record --jsonl <session.jsonl> --out <metrics.json>
//   bun scripts/bench-workflow-loop.ts --record --baseline <metrics.json> [--repeat N]
//   bun scripts/bench-workflow-loop.ts report --before <metrics.json> --after <metrics.json>
//   bun scripts/bench-workflow-loop.ts --help
//
// Exit: modes 0 on success · usage/auth/parse errors 2. Report is descriptive,
// never a pass/fail gate; replay is the keyless, deterministic test path.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { scoreWorkspace } from "../fixtures/workflow-loop/checker.ts";

const ROOT = path.resolve(import.meta.dir, "..");
const PINNED_MODEL = "anthropic/claude-sonnet-4-5";
const PINNED_THINKING = "medium";
const FIXTURE_DIR = path.join(ROOT, "fixtures", "workflow-loop");
const DEFAULT_PROMPT = path.join(FIXTURE_DIR, "prompt.md");
const WORKSPACE_FIXTURE = path.join(FIXTURE_DIR, "workspace");
const CHECKER_TRUTH = path.join(FIXTURE_DIR, "hidden-checker-metadata.json");
const TEMP_ROOT = process.env.TMPDIR || os.tmpdir();
const AUTH_FILE = path.join(os.homedir(), ".pi", "agent", "auth.json");

const USAGE = `bench-workflow-loop — workflow-loop benchmark (replay is the keyless default)
usage: bun scripts/bench-workflow-loop.ts [replay|--record|report] [flags]

modes:
  replay            parse recorded session JSONL into metrics (default; no model/network)
  --record          run the fixed fixture prompt through Pi (requires local Pi auth)
  report            compare two metrics JSON files by median and spread

flags:
  --jsonl <file>    replay: session JSONL to read · --record: session JSONL to write
  --out <file>      metrics JSON to write (alias: --baseline for --record)
  --repeat N        number of runs (default 1); unstable outcomes are reported
  --prompt <file>   --record: fixture prompt (default fixtures/workflow-loop/prompt.md)
  --before <file>   report: baseline metrics JSON
  --after <file>    report: comparison metrics JSON
  --help, -h        show this help
`;

interface SessionStats {
  wallMs: number;
  tokens: { input: number; output: number; total: number };
  toolCalls: number;
  reviewerRounds: number;
  fixRounds: number;
  seededDefectsFound: number;
  escapedDefects: number;
  finalGatePass: boolean;
}

interface Metric extends SessionStats {
  runId: string;
  commit: string;
  model: string;
  thinking: string;
  repeat: number;
  stability: string;
}

type Flags = Record<string, string>;

function numeric(value: unknown): number {
  return typeof value === "number" && Number.isFinite(value) ? value : 0;
}

/** Parse timestamped session JSONL into the fixed metrics vocabulary. Both
 *  the recorded synthetic vocabulary and real Pi `message`/`message_update`
 *  rows are accepted; tool result rows are never tool calls. */
function parseSessionJsonl(text: string): SessionStats {
  const stats: SessionStats = {
    wallMs: 0,
    tokens: { input: 0, output: 0, total: 0 },
    toolCalls: 0,
    reviewerRounds: 0,
    fixRounds: 0,
    seededDefectsFound: 0,
    escapedDefects: 0,
    finalGatePass: false,
  };
  let first: number | null = null;
  let last: number | null = null;
  const seenToolCalls = new Set<string>();

  for (const [index, line] of text.split("\n").entries()) {
    if (!line.trim()) continue;
    let row: any;
    try {
      row = JSON.parse(line);
    } catch {
      throw new Error(`invalid session JSONL line: ${line.slice(0, 80)}`);
    }
    if (!row || typeof row !== "object") continue;

    const timestamp = Date.parse(row.timestamp);
    if (Number.isFinite(timestamp)) {
      first = first === null ? timestamp : Math.min(first, timestamp);
      last = last === null ? timestamp : Math.max(last, timestamp);
    }
    const message = row.message ?? row;
    const role = typeof message?.role === "string" ? message.role : undefined;
    if (role === undefined || role === "assistant") {
      const usage = message?.usage;
      if (usage && typeof usage === "object") {
        stats.tokens.input += numeric(usage.input);
        stats.tokens.output += numeric(usage.output);
        stats.tokens.total += numeric(
          usage.totalTokens ?? usage.total ?? numeric(usage.input) + numeric(usage.output),
        );
      }
    }
    if (row.type === "tool") {
      stats.toolCalls++;
    } else if (Array.isArray(message?.content)) {
      for (const [blockIndex, block] of message.content.entries()) {
        if (block?.type !== "toolCall") continue;
        const id = typeof block.id === "string" && block.id ? block.id : `${index}:${blockIndex}`;
        if (seenToolCalls.has(id)) continue;
        seenToolCalls.add(id);
        stats.toolCalls++;
      }
    }
    if (row.type === "event") {
      const name = String(row.event ?? row.name ?? "");
      if (name === "reviewer.round") stats.reviewerRounds++;
      else if (name === "fix.round") stats.fixRounds++;
      else if (name === "checker.result") {
        stats.seededDefectsFound = numeric(row.seededDefectsFound ?? row.found);
        stats.escapedDefects = numeric(row.escapedDefects ?? row.escaped);
      } else if (name === "gate.result") {
        stats.finalGatePass = row.pass === true || row.finalGatePass === true;
      }
    }
  }
  if (first !== null && last !== null) stats.wallMs = last - first;
  return stats;
}

function metricRow(stats: SessionStats, runId: string, repeat: number): Metric {
  const commit = Bun.spawnSync(["git", "rev-parse", "--short", "HEAD"], {
    cwd: ROOT,
    encoding: "utf8",
  });
  return {
    runId,
    commit: commit.exitCode === 0 ? String(commit.stdout).trim() : "unknown",
    model: PINNED_MODEL,
    thinking: PINNED_THINKING,
    repeat,
    stability: "stable",
    ...stats,
  };
}

/** Only defect and gate results define an outcome; cost variance is reported
 *  by the before/after report instead of changing stability. */
function outcomeKey(row: Metric): string {
  return JSON.stringify([row.finalGatePass, row.seededDefectsFound, row.escapedDefects]);
}

function withStability(rows: Metric[]): Metric[] {
  const stability = new Set(rows.map(outcomeKey)).size === 1 ? "stable" : "unstable";
  return rows.map((row) => ({ ...row, stability }));
}

function writeMetrics(out: string, rows: Metric[]): void {
  const target = path.resolve(out);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, `${JSON.stringify(rows, null, 2)}\n`);
}

function parseFlags(argv: string[]): { mode: string; flags: Flags; repeat: number } {
  const modes = ["replay", "record", "report"];
  let mode = "replay";
  let args = argv;
  if (args[0] && modes.includes(args[0])) {
    mode = args.shift()!;
  } else if (args[0] === "--record") {
    mode = "record";
    args.shift();
  }
  const flags: Flags = {};
  let repeat = 1;
  for (let i = 0; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--help" || arg === "-h") return { mode: "help", flags, repeat };
    if (arg === "--record") {
      mode = "record";
      continue;
    }
    if (arg === "--repeat") {
      repeat = Number(args[++i]);
      if (!Number.isInteger(repeat) || repeat < 1) throw new Error("--repeat needs a positive integer");
      continue;
    }
    if (!arg.startsWith("--") || !["--jsonl", "--out", "--baseline", "--prompt", "--before", "--after"].includes(arg)) {
      throw new Error(`unknown argument: ${arg}`);
    }
    const value = args[++i];
    if (!value || value.startsWith("--")) throw new Error(`${arg} needs a file argument`);
    flags[arg] = value;
  }
  return { mode, flags, repeat };
}

function requireFlag(flags: Flags, name: string, ...aliases: string[]): string {
  const value = flags[name] ?? aliases.map((alias) => flags[alias]).find(Boolean);
  if (!value) throw new Error(`missing required ${name} <file>`);
  return value;
}

function cmdReplay(flags: Flags, repeat: number): number {
  const jsonl = path.resolve(requireFlag(flags, "--jsonl"));
  const out = requireFlag(flags, "--out");
  const stats = parseSessionJsonl(fs.readFileSync(jsonl, "utf8"));
  const base = path.basename(jsonl, path.extname(jsonl));
  const rows = withStability(
    Array.from({ length: repeat }, (_, i) => metricRow(stats, `${base}-${i + 1}`, i + 1)),
  );
  writeMetrics(out, rows);
  console.log(`bench-workflow-loop replay: ${rows.length} run(s), outcomes ${rows[0].stability} → ${out}`);
  return 0;
}

function hasLocalPiAuth(): boolean {
  if (fs.existsSync(AUTH_FILE)) return true;
  return Object.entries(process.env).some(([key, value]) => {
    if (!value || /^(SSH_AUTH_SOCK|KEYBOARD|TOKENIZER)/i.test(key)) return false;
    return /(?:API_KEY|ACCESS_TOKEN|BEARER_TOKEN|AUTH_TOKEN|CLIENT_SECRET|CREDENTIAL)/i.test(key);
  });
}

function tempDir(prefix: string): string {
  return fs.mkdtempSync(path.join(TEMP_ROOT, prefix));
}

function copyTree(source: string, target: string): void {
  fs.mkdirSync(target, { recursive: true });
  for (const entry of fs.readdirSync(source, { withFileTypes: true })) {
    const from = path.join(source, entry.name);
    const to = path.join(target, entry.name);
    if (entry.isDirectory()) copyTree(from, to);
    else fs.copyFileSync(from, to);
  }
}

/** --record is owner-only: refuse before touching the CLI when no auth is
 *  available, so a denied run cannot spawn a model or write metrics. */
function cmdRecord(flags: Flags, repeat: number): number {
  if (!hasLocalPiAuth()) {
    console.error(
      "error: --record requires local Pi auth (API key env or ~/.pi/agent/auth.json); replay is the keyless default",
    );
    return 2;
  }
  const out = requireFlag(flags, "--out", "--baseline");
  // --baseline supplies its own output file, so --jsonl is optional shorthand.
  const jsonl = flags["--jsonl"]
    ? path.resolve(flags["--jsonl"])
    : path.resolve(out.replace(/\.json$/i, ".jsonl"));
  const promptFile = path.resolve(flags["--prompt"] ?? DEFAULT_PROMPT);
  const prompt = fs.readFileSync(promptFile, "utf8").trim();
  if (!prompt) throw new Error(`fixture prompt is empty: ${promptFile}`);
  const truth = JSON.parse(fs.readFileSync(CHECKER_TRUTH, "utf8"));

  const rows: Metric[] = [];
  for (let i = 1; i <= repeat; i++) {
    const dirs = [tempDir("bench-wf-session-"), tempDir("bench-wf-agent-"), tempDir("bench-wf-workspace-")];
    const [sessionDir, agentDir, workspaceDir] = dirs;
    try {
      copyTree(WORKSPACE_FIXTURE, workspaceDir);
      if (fs.existsSync(AUTH_FILE)) fs.copyFileSync(AUTH_FILE, path.join(agentDir, "auth.json"));
      const run = Bun.spawnSync(
        [
          "pi",
          "--print",
          "--mode",
          "json",
          "--model",
          PINNED_MODEL,
          "--thinking",
          PINNED_THINKING,
          "--session-dir",
          sessionDir,
          "--agent-dir",
          agentDir,
          "--",
          prompt,
        ],
        { cwd: workspaceDir, encoding: "utf8", maxBuffer: 16 * 1024 * 1024 },
      );
      if (run.exitCode !== 0) {
        throw new Error(`pi exited ${run.exitCode} on repeat ${i}: ${String(run.stderr).trim()}`);
      }
      const transcript = String(run.stdout ?? "");
      const stats = parseSessionJsonl(transcript);
      const scored = scoreWorkspace(workspaceDir, truth);
      stats.seededDefectsFound = numeric(scored.seededDefectsFound);
      stats.escapedDefects = numeric(scored.escapedDefects);
      stats.finalGatePass = stats.escapedDefects === 0;
      const sessionPath = repeat === 1 ? jsonl : jsonl.replace(/\.jsonl$/, `.${i}.jsonl`);
      fs.writeFileSync(sessionPath, transcript);
      rows.push(metricRow(stats, `recorded-${i}`, i));
    } finally {
      for (const dir of dirs) fs.rmSync(dir, { recursive: true, force: true });
    }
  }
  const stable = withStability(rows);
  writeMetrics(out, stable);
  console.log(`bench-workflow-loop record: ${stable.length} run(s), outcomes ${stable[0].stability} → ${out}`);
  return 0;
}

function loadMetrics(file: string): Metric[] {
  const json = JSON.parse(fs.readFileSync(path.resolve(file), "utf8"));
  const rows = Array.isArray(json) ? json : Array.isArray(json?.runs) ? json.runs : [json];
  if (!rows.length || !rows.every((row) => row && typeof row === "object")) {
    throw new Error(`metrics file has no metric rows: ${file}`);
  }
  return rows as Metric[];
}

function median(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function summarize(values: number[]): { median: number; spread: number } {
  if (!values.length) return { median: 0, spread: 0 };
  return { median: median(values), spread: Math.max(...values) - Math.min(...values) };
}

function fmt(value: number): string {
  return String(Number(value.toFixed(3)));
}

function compareLine(label: string, before: number[], after: number[]): string {
  const b = summarize(before);
  const a = summarize(after);
  return `${label.padEnd(16)} before median ${fmt(b.median)} spread ${fmt(b.spread)} | after median ${
    fmt(a.median)
  } spread ${fmt(a.spread)}`;
}

function precision(row: Metric): number {
  const total = row.seededDefectsFound + row.escapedDefects;
  return total > 0 ? row.seededDefectsFound / total : 0;
}

/** Descriptive analytics only: no pass/fail verdict, no gate, no model call. */
function cmdReport(flags: Flags): number {
  const before = loadMetrics(requireFlag(flags, "--before"));
  const after = loadMetrics(requireFlag(flags, "--after"));
  const value = (rows: Metric[], pick: (row: Metric) => number) => rows.map(pick);
  const totalTokens = (row: Metric) => numeric(row.tokens?.total);
  console.log(`workflow-loop report — before ${before.length} run(s), after ${after.length} run(s); descriptive only`);
  console.log(
    compareLine("wall time (ms)", value(before, (r) => numeric(r.wallMs)), value(after, (r) => numeric(r.wallMs))),
  );
  console.log(compareLine("tokens (total)", value(before, totalTokens), value(after, totalTokens)));
  console.log(
    compareLine(
      "review rounds",
      value(before, (r) => numeric(r.reviewerRounds)),
      value(after, (r) => numeric(r.reviewerRounds)),
    ),
  );
  console.log(compareLine("precision", value(before, precision), value(after, precision)));
  return 0;
}

function main(): number {
  try {
    const { mode, flags, repeat } = parseFlags(process.argv.slice(2));
    if (mode === "help") {
      console.log(USAGE);
      return 0;
    }
    if (mode === "report") return cmdReport(flags);
    if (mode === "record") return cmdRecord(flags, repeat);
    return cmdReplay(flags, repeat);
  } catch (error) {
    console.error(`error: ${error instanceof Error ? error.message : String(error)}`);
    return 2;
  }
}

process.exit(main());
