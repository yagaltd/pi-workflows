// flow-gates — resolve flow gate names to the repo's existing command sets
// (plan 20261025-022, D4). Gates are reused, never rebuilt:
//   contract     → agent-spec guard   (the agent-spec mechanical checks)
//   test-quality → tdd-guard lint    (the test-quality checks over the code)
//   review       → check-drift + docs-lint (the repo-wide guards /review runs)
//   evidence     → proof-ledger verdict (independence + replayable-kind rules
//                  ported from kwant: src/server/missions/mod.rs:359, foundry.rs:636 —
//                  the verdict functions themselves live in T1's proof-ledger.mjs,
//                  imported here, never re-implemented)
// Absent toolchain ⇒ loud `skipped` with the binary named — never a silent pass.
// No matching proofs for the evidence gate ⇒ loud fail ("not_checked").

import { spawnSync } from "node:child_process";
import { copyFileSync, mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { evidenceVerdict, readProofs } from "./proof-ledger.mjs";

const PROOF_LEDGER = ".workflows/proofs/proofs.jsonl";

// evidence gate (plan 20261031-048): reads the task's recorded proof rows and
// computes the verdict via proof-ledger's pure evidenceVerdict("worker", ...).
// Owner is "worker" — the dispatcher-recorded author. Rows are scoped to the
// task's plan AND id (BUG-2 fix): a plan-NEW task never borrows plan-OLD rows
// from the shared ledger. Empty/missing rows fail loudly with "not_checked":
// never a silent pass.
export function evidenceGate(taskId, { ledger = PROOF_LEDGER, planId } = {}) {
  if (!taskId) {
    return { status: "fail", reason: "evidence: not_checked — no taskId given for the evidence gate", results: [] };
  }
  const rows = readProofs(ledger).filter((r) => r.taskId === taskId && r.planId === planId);
  if (rows.length === 0) {
    return {
      status: "fail",
      reason: `evidence: not_checked — no proofs recorded for task ${taskId}${planId ? ` under plan ${planId}` : ""}`,
      results: [],
    };
  }
  const checks = rows.map((row) => ({
    runner: row.runner ?? "worker",
    status: row.exit === 0 ? "passed" : "failed",
    replayable: row.replayable !== false,
  }));
  const verdict = evidenceVerdict("worker", checks);
  if (verdict === "passed") return { status: "pass", reason: null, results: checks };
  if (verdict === "not_independent") {
    return {
      status: "fail",
      reason: `evidence: not_independent — task ${taskId} has no independent replayable proof (owner-run only)`,
      results: checks,
    };
  }
  if (verdict === "not_checked") {
    return { status: "fail", reason: `evidence: not_checked — task ${taskId} has no counted proofs`, results: checks };
  }
  const bad = rows.find((row, i) => checks[i].status !== "passed" || checks[i].replayable === false);
  return {
    status: "fail",
    reason: `evidence: failed — task ${taskId} failing proof: ${bad?.command ?? "(unknown)"}`,
    results: checks,
  };
}

// Version tolerance - follow-up item 2: the per-spec loop needs
// `guard --spec <file>`, but agent-spec 0.2.7 rejects --spec (only --spec-dir
// exists) and the toolchain can change mid-plan. Probe once per process; a
// --spec-less binary stages one spec into its own temp dir and guards that
// dir — the same mechanism as extensions/index.ts auto-gate. An aggregate
// --spec-dir guard would judge one task's diff against every other task's
// spec, so it is never used. The cost is one temp dir + copy + guard run per
// spec, and skip-only scenarios still need reviewer judgment: both are
// named in the loud warning.
const SPEC_GUARD_DEGRADED = "contract gate: agent-spec lacks --spec — staging each spec in a temp dir "
  + "and guarding it separately (one temp dir + guard run per spec; skip-only scenarios still need reviewer judgment)";
// Empty/missing specs dir: an empty staged dir would pass guard silently, so
// fail loudly instead. The shell guard keeps `agent-spec` as the first token
// so runGate's toolchain-absent skip stays loud and never guesses.
const NO_SPECS_GUARD =
  "agent-spec --version >/dev/null && { echo 'contract gate: no specs found under .workflows/specs — refusing to guard an empty staged dir' >&2; exit 1; }";
const stagedSpecDirs = new Set();
function cleanupStagedSpecs() {
  for (const dir of stagedSpecDirs) {
    try {
      rmSync(dir, { recursive: true, force: true });
    } catch {
      // best-effort cleanup; never mask the gate result
    }
    stagedSpecDirs.delete(dir);
  }
}
process.once("exit", cleanupStagedSpecs);

let specFlagSupport; // memo: "supported" | "unsupported" | "absent"
function specGuardSupport() {
  if (specFlagSupport) return specFlagSupport;
  const help = spawnSync("bash", ["-c", "agent-spec guard --help 2>&1"], {
    encoding: "utf8",
    // env pinned: Bun's spawnSync resolves against the process-STARTUP env/PATH snapshot when env is omitted, silently ignoring later PATH mutations.
    env: process.env,
  });
  const text = help.stdout ?? "";
  // `--spec ` (trailing space) won't match `--spec-dir`; a failed help means the
  // binary itself is absent/broken → caller keeps the loud toolchain-absent skip.
  specFlagSupport = text.includes("--spec ") ? "supported" : help.status === 0 ? "unsupported" : "absent";
  return specFlagSupport;
}

// Same shape as auto-gate in extensions/index.ts: stage one spec file into a
// temp dir, then guard that dir with worktree change detection. No aggregate
// multi-spec guard — that is the false-alarm source.
function stagedSpecGuardCommands() {
  const specs = listSpecs();
  if (specs.length === 0 || (specs.length === 1 && specs[0] === ".workflows/specs")) {
    return [NO_SPECS_GUARD];
  }
  return specs.map((spec) => {
    const dir = mkdtempSync(join(tmpdir(), "pi-workflows-gate-"));
    stagedSpecDirs.add(dir);
    copyFileSync(spec, join(dir, basename(spec)));
    // These commands are executed through `bash -c` (runGate), so the staged
    // temp path must be quoted — TMPDIR may contain spaces or shell syntax.
    const quoted = `'${dir.replace(/'/g, "'\\''")}'`;
    return `agent-spec guard --spec-dir ${quoted} --code . --change-scope worktree`;
  });
}

let degradationWarned = false;
function contractGateCommands() {
  if (specGuardSupport() === "unsupported") {
    if (!degradationWarned) {
      degradationWarned = true;
      process.stderr.write(`warning: ${SPEC_GUARD_DEGRADED}\n`);
    }
    return stagedSpecGuardCommands();
  }
  // supported → per-spec (plan 20261031-047); absent (help failed) → legacy
  // per-spec shape, runGate's toolchain-absent skip stays loud.
  return listSpecs().map((f) => `agent-spec guard --spec ${f} --code .`);
}

export function gateCommands(name, dir = ".") {
  switch (name) {
    // Per-spec scoping - plan 20261031-047: guard each spec file individually so
    // in-scope files are not failed by other tasks' skipped lifecycle verdicts.
    // Any failing spec fails the gate; outputs incl. skip verdicts are kept.
    // Version tolerance: --spec-less agent-spec stages one spec per dir, loudly
    // (see specGuardSupport); --spec-capable binaries keep the per-spec loop.
    case "contract":
      return contractGateCommands();
    case "test-quality":
      return testQualityCommands(dir);
    case "review":
      return ["bash scripts/check-drift.sh", "bash scripts/docs-lint.sh"];
    case "evidence":
      return []; // handled by evidenceGate in runGate — no shell commands
    default:
      return null;
  }
}

// Missing spec dir is loud, not silent: guard fails on the nonexistent --spec path.
function listSpecs() {
  try {
    return readdirSync(".workflows/specs")
      .filter((f) => f.endsWith(".spec"))
      .sort()
      .map((f) => join(".workflows/specs", f));
  } catch {
    return [".workflows/specs"];
  }
}

const firstToken = (cmd) => cmd.split(/\s+/)[0];

// Executable charter (plan 20261104-060 T1): a repo whose mise.toml defines
// [tasks] check/verify gets those tasks run as part of the test-quality gate
// — the charter's commands are executable, not prose. Parse is deliberately
// minimal (flat `key = "value"` lines under [tasks]); mise itself stays the
// executor. Both tasks must be defined — one alone is not a contract.
export function miseTasks(text) {
  const section = text.match(/^\[tasks\]$/m);
  if (!section) return null;
  const rest = text.slice(section.index + section[0].length);
  const next = rest.indexOf("\n[");
  const body = next === -1 ? rest : rest.slice(0, next);
  const read = (key) => {
    const m = body.match(new RegExp(`^\\s*${key}\\s*=\\s*"([^"]+)"`, "m"));
    return m ? m[1] : undefined;
  };
  const check = read("check");
  const verify = read("verify");
  return check && verify ? { check, verify } : null;
}

const MISE_TASK_SKIP =
  "test-quality gate: mise.toml defines [tasks] check/verify but the mise binary is absent — skipping the executable-charter tasks LOUDLY";

// Absent tdd-guard is a loud skip that names the binary AND the install hint —
// never a silent pass (DEC-003).
const TEST_QUALITY_INSTALL =
  "install it with: git clone https://github.com/yagaltd/tdd-guard && npm install && npm run build && npm link";

export function testQualityCommands(dir = ".") {
  const base = ["tdd-guard lint"];
  let text;
  try {
    text = readFileSync(join(dir, "mise.toml"), "utf8");
  } catch {
    return base;
  }
  return miseTasks(text) ? [...base, "mise run check", "mise run verify"] : base;
}

export function runGate(name, {
  exec = (cmd) => spawnSync("bash", ["-c", cmd], {
    encoding: "utf8",
    // env pinned: Bun's spawnSync resolves against the process-STARTUP env/PATH snapshot when env is omitted, silently ignoring later PATH mutations.
    env: process.env,
    // bounded: a hung check/verify task must not wedge the gate (T10)
    timeout: 120_000,
  }),
  present,
  taskId,
  task,
  ledger,
  planId,
  dir,
} = {}) {
  if (name === "evidence") return evidenceGate(taskId ?? task, { ledger, planId });
  const commands = gateCommands(name, dir);
  if (!commands) return { status: "fail", reason: `unknown gate: ${name}`, results: [] };

  const bin = firstToken(commands[0]);
  const here = present
    ?? ((b) => b === "bash" || spawnSync("bash", ["-c", `command -v ${b}`], { env: process.env }).status === 0);
  if (!here(bin)) {
    const reason = name === "test-quality"
      ? `toolchain absent: ${bin} — ${TEST_QUALITY_INSTALL}; the test-quality gate is skipped, never a pass`
      : `toolchain absent: ${bin}`;
    return { status: "skipped", reason, results: [] };
  }
  // mise tasks appended by testQualityCommands need the mise binary; absent →
  // loud skip, not a silent pass (same doctrine as the toolchain check above).
  if (commands.some((c) => firstToken(c) === "mise") && !here("mise")) {
    return { status: "skipped", reason: MISE_TASK_SKIP, results: [] };
  }

  const results = [];
  // Degraded contract gate is never silent: the warning line leads the first
  // result's output (before the sliced stdout tail) so reports carry it.
  const degraded = name === "contract" && specGuardSupport() === "unsupported";
  try {
    for (const command of commands) {
      const s = exec(command);
      let output = (s.stdout ?? "").slice(-400);
      if (degraded && results.length === 0) output = `${SPEC_GUARD_DEGRADED}\n${output}`;
      results.push({ command, exit: s.status ?? 1, output });
      if ((s.status ?? 1) !== 0) {
        return { status: "fail", reason: `gate "${name}" failed at: ${command}`, results };
      }
    }
    return { status: "pass", results };
  } finally {
    if (name === "contract") cleanupStagedSpecs();
  }
}
