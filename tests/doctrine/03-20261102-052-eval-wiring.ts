import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

// T5 — plan 20261102-052: eval orchestration wiring + doctrine.
// Pins the mise eval file task, the .workflows/evals whitelist, and the
// Eval kaizen triggers section in agents/execution-doctrine.md.

const EVAL_TASK = fs.readFileSync(".mise/tasks/eval", "utf8");
export const CI_TASK = fs.readFileSync(".mise/tasks/ci", "utf8");
const GITIGNORE = fs.readFileSync(".gitignore", "utf8");
const DOCTRINE = fs.readFileSync("agents/execution-doctrine.md", "utf8");

describe("eval wiring + doctrine (T5, plan 20261102-052)", () => {
  test("mise eval file task runs eval-orchestration.mjs", () => {
    expect(EVAL_TASK).toContain("node scripts/eval-orchestration.mjs");
  });

  test("eval is NOT part of the ci file task (judge costs stay out of CI)", () => {
    expect(CI_TASK).toContain("./scripts/check-drift.sh");
    expect(CI_TASK).not.toContain("eval-orchestration");
  });

  test(".gitignore whitelists .workflows/evals/ right after the .workflows/* block", () => {
    expect(GITIGNORE).toContain("!.workflows/evals/");
    const ignoreLine = GITIGNORE.indexOf(".workflows/*");
    const whitelist = GITIGNORE.indexOf("!.workflows/evals/");
    expect(whitelist).toBeGreaterThan(ignoreLine);
    expect(GITIGNORE.slice(ignoreLine, whitelist)).not.toContain(".workflows/evals/");
  });

  test("execution-doctrine.md pins Eval kaizen triggers: both modes + autonomy boundary", () => {
    const m = DOCTRINE.indexOf("Eval kaizen triggers");
    expect(m).toBeGreaterThan(-1);
    const slice = DOCTRINE.slice(m, m + 1500).toLowerCase();
    expect(slice).toContain("daily-kaizen");
    expect(slice).toContain("single-dimension");
    expect(slice).toContain("kaizen-event");
    expect(slice).toContain("consecutive");
    expect(slice).toContain("10%");
    expect(slice).toContain("measurement autonomous");
    expect(slice).toContain("human approval");
    expect(slice).toContain("committed data");
  });
});
