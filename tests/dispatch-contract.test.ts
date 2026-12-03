import { afterEach, describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  dispatchNext,
  type DispatchPolicy,
  lintPlan,
  type NextInput,
  parsePlan,
  resolveNext,
} from "../extensions/index.ts";

// Follow-up items 4+5: plan bullets/tag lint and HEAD-tracked contracts.
// resolveNext stays pure: the HEAD checker is injected, never implemented
// with fs/git inside the selector.

const tempDirs: string[] = [];

afterEach(() => {
  while (tempDirs.length) {
    fs.rmSync(tempDirs.pop()!, { recursive: true, force: true });
  }
});

const POLICY: DispatchPolicy = {
  model: "@model:standard",
  thinking: "medium",
  role: "worker",
};

const REGISTRY = `# Role registry — fixture

| Bottleneck | Tier | model | thinking | extra |
|---|---|---|---|---|
| 🟠 VERIFICATION_HEAVY | B | \`@model:standard\` | medium | full suite |
| 🔴 BLOCKING | C or B (per plan) | \`@model:strong\` | xhigh | human review after |
| 🟡 RISKY | B | \`@model:strong\` | high | prototype first |
`;

const TASK_BULLETS = `- **Status**: ⬜ PENDING
- **Wave**: 1
- **Depends On**: none
- **tdd**: false
- **Allowed**: src/a.ts, tests/a.test.ts
- **Verify**: bun test
`;

function goodPlan(header = "### TASK 1 (Tier B, 🟠): good task"): string {
  return `# Plan: dispatch contract fixture

> Plan ID: 20260101-999
> Status: APPROVED 2026-01-01 (owner)

## Tasks

${header}
${TASK_BULLETS}`;
}

function input(plan: string, overrides: Partial<NextInput> = {}): NextInput {
  return {
    plan,
    registry: { "task-1": POLICY },
    reviewFiles: [],
    readSpec: () => "spec: fixture\n",
    ...overrides,
  };
}

describe("plan lint (item 4) — blocking before dispatch", () => {
  test("(a) missing Wave / Depends On / Allowed / Verify bullets produce BLOCKING findings that name task id and field", () => {
    const plan = `### TASK 10 (Tier A): incomplete task
- **Status**: ⬜ PENDING
- **tdd**: false
`;
    const findings = lintPlan(plan);
    const blocking = findings.filter((f) => f.severity === "BLOCKING");
    expect(blocking.map((f) => f.field)).toEqual([
      "Wave",
      "Depends On",
      "Allowed",
      "Verify",
    ]);
    for (const finding of blocking) {
      expect(finding.task).toBe("task-10");
      expect(finding.detail).toContain("task-10");
      expect(finding.detail).toContain(finding.field);
      expect(finding.detail).toMatch(/missing the \*\*/);
    }
    // parsePlan's tolerant defaults are untouched: no field here silently
    // disappears from the data view, but the lint makes the default loud.
    expect(parsePlan(plan)[0]).toMatchObject({
      id: "task-10",
      wave: 1,
      deps: [],
      allowed: [],
      verify: "",
    });
    expect(lintPlan(goodPlan())).toEqual([]);
  });

  test("(b) a decorated bottleneck tag is BLOCKING; the bare registry emoji passes", () => {
    const decorated = lintPlan(
      goodPlan("### TASK 3 (Tier B, 🟠 VERIFICATION_HEAVY): decorated tag"),
    );
    expect(decorated).toEqual([
      expect.objectContaining({
        severity: "BLOCKING",
        task: "task-3",
        field: "tag",
      }),
    ]);
    expect(decorated[0].detail).toContain("🟠 VERIFICATION_HEAVY");
    expect(decorated[0].detail).toContain("task-3");

    // Two emoji in one header used to leak decorative text into the policy
    // lookup too (`🔴 · 🟡 RISKY` != either registry row).
    const multi = lintPlan(
      goodPlan("### TASK 3 (Tier B 🔴 · 🟡 RISKY): two tags"),
    );
    expect(multi.some((f) => f.field === "tag" && f.severity === "BLOCKING")).toBe(
      true,
    );

    for (const header of [
      "### TASK 3 (Tier B, 🟠): bare comma form",
      "### TASK 3 (Tier B 🟠): bare form",
      "### TASK 3 (Tier B): tier overlay, no tag",
    ]) {
      expect(lintPlan(goodPlan(header))).toEqual([]);
    }
  });
});

describe("contract at HEAD (item 5) — injected checker, pure selector", () => {
  test("(c) checker=false blocks dispatch with the task id and contract path in the reason", () => {
    const result = resolveNext(
      input(goodPlan(), { contractAtHead: () => false }),
    );
    expect(result).toMatchObject({
      ok: false,
      blocked: "contract-not-at-head",
    });
    if (!result.ok) {
      expect(result.reason).toContain("task-1");
      expect(result.reason).toContain("TASK 1");
      expect(result.reason).toContain(".workflows/specs/task-1.spec");
      expect(result.reason).toMatch(/HEAD|commit/i);
    }
    // The checker receives the task's contract path, not a guessed name.
    const seen: string[] = [];
    resolveNext(
      input(goodPlan(), {
        contractAtHead: (p: string) => {
          seen.push(p);
          return true;
        },
      }),
    );
    expect(seen).toEqual([".workflows/specs/task-1.spec"]);
  });

  test("(d) legacy path without a checker still dispatches", () => {
    const result = resolveNext(input(goodPlan()));
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.task.id).toBe("task-1");
      expect(result.gateCommands[0]).toContain(".workflows/specs/task-1.spec");
    }
  });
});

function tempRepo(plan: string, commitSpec: boolean): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dispatch-contract-"));
  tempDirs.push(dir);
  fs.mkdirSync(path.join(dir, ".workflows", "specs"), { recursive: true });
  fs.mkdirSync(path.join(dir, "agents"), { recursive: true });
  fs.writeFileSync(path.join(dir, ".workflows", "plan.md"), plan);
  fs.writeFileSync(path.join(dir, "agents", "registry.md"), REGISTRY);
  fs.writeFileSync(
    path.join(dir, ".workflows", "specs", "task-1.spec"),
    "spec: fixture\nname: task-1\n",
  );
  const git = (args: string[]): void => {
    const r = spawnSync("git", ["-C", dir, ...args], { stdio: "pipe" });
    expect(r.error).toBeUndefined();
    expect(r.status).toBe(0);
  };
  git(["init", "-q"]);
  git(["config", "user.email", "fixture@example.test"]);
  git(["config", "user.name", "Fixture"]);
  git(["add", ".workflows/plan.md", "agents/registry.md"]);
  if (commitSpec) git(["add", ".workflows/specs/task-1.spec"]);
  git(["commit", "-qm", "fixture"]);
  return dir;
}

describe("dispatch_next tool wiring — blocking findings instead of silent dispatch", () => {
  test("plan-lint blocks before selection and names the task and each missing field", () => {
    const dir = tempRepo(
      `### TASK 10 (Tier A): incomplete task
- **Status**: ⬜ PENDING
`,
      true,
    );
    // plan has no task-1; write the lint-failing plan over the committed one
    fs.writeFileSync(
      path.join(dir, ".workflows", "plan.md"),
      `### TASK 10 (Tier A): incomplete task
- **Status**: ⬜ PENDING
`,
    );
    const result = dispatchNext({ cwd: dir });
    expect(result).toMatchObject({ ok: false, blocked: "plan-lint" });
    if (!result.ok) {
      expect(result.reason).toContain("task-10");
      for (const field of ["Wave", "Depends On", "Allowed", "Verify"]) {
        expect(result.reason).toContain(field);
      }
    }
    expect(result.eligible).toEqual([]);
  });

  test("an untracked contract present on disk still blocks dispatch", () => {
    const dir = tempRepo(goodPlan(), false);
    // readSpec sees the untracked file, but worker worktrees branch from HEAD.
    expect(fs.existsSync(path.join(dir, ".workflows/specs/task-1.spec"))).toBe(
      true,
    );
    const result = dispatchNext({ cwd: dir });
    expect(result).toMatchObject({
      ok: false,
      blocked: "contract-not-at-head",
    });
    if (!result.ok) {
      expect(result.reason).toContain("task-1");
      expect(result.reason).toContain(".workflows/specs/task-1.spec");
    }
  });

  test("a committed contract dispatches normally", () => {
    const dir = tempRepo(goodPlan(), true);
    const result = dispatchNext({ cwd: dir });
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.task.id).toBe("task-1");
  });
});
