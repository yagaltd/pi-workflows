import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { REVIEWER } from "./01-20261102-050-role-doctrine.ts";
import { CI_TASK } from "./03-20261102-052-eval-wiring.ts";

// --- T1 (plan 20261117-066): JS/TS gates + the whole web skill family ---
// Pins the vanilla-JS gate branch in skills/init/SKILL.md, the web family in
// agents/reviewer.md, and a FIXED installed-skill allowlist. The skills live
// on the authoring machine, not in CI, so the set is hardcoded here and never
// read from disk — a name outside it is doctrine citing a skill no agent can
// consult.

export const INIT_T1 = fs.readFileSync("skills/init/SKILL.md", "utf8");

export const INSTALLED_SKILLS = new Set([
  "rust-review",
  "rust-best-practices",
  "rust-port",
  "rust-crate-architecture",
  "modern-web-guidance",
  "web-perf",
  "audit",
  "harden",
  "distill",
  "normalize",
  "polish",
  "critique",
  "typeset",
  "security-audit",
  "workers-best-practices",
  "bug-hunter",
  "find-skills",
]);

function initDevEnvironmentSliceT1(): string {
  const m = INIT_T1.indexOf("**Dev environment (mise)**");
  expect(m).toBeGreaterThan(-1);
  return INIT_T1.slice(m, INIT_T1.indexOf("**Model policy**", m));
}

function reviewerDomainSkillsRuleT1(): string {
  const m = REVIEWER.indexOf("- Domain skills:");
  expect(m).toBeGreaterThan(-1);
  const rest = REVIEWER.slice(m);
  const nextTopBullet = rest.indexOf("\n- ", 1);
  return nextTopBullet === -1 ? rest : rest.slice(0, nextTopBullet);
}

describe("prompt doctrine — JS/TS gates (T1, plan 20261117-066)", () => {
  test("test_init_names_js_linters_and_a_vanilla_example", () => {
    const slice = initDevEnvironmentSliceT1();
    // the project's OWN linter and runner, detected from stack markers
    expect(slice).toContain("eslint");
    expect(slice).toContain("biome");
    expect(slice).toContain("vitest");
    expect(slice).toContain("node --test");
    expect(slice).toContain("bun test");
    // one worked vanilla-JS example beside the bun/TS and rust ones
    expect(slice).toContain("check = \"bunx eslint .\"");
    expect(slice).toContain("verify = \"node --test\"");
    // the real-commands rule stays explicit
    expect(slice).toContain("never placeholder filler");
    // nothing detectable → `check` is left absent, never invented
    expect(slice).toContain("no linter is detectable");
    expect(slice).toContain("`check` stays ABSENT");
  });

  test("test_init_keeps_existing_stack_examples", () => {
    const slice = initDevEnvironmentSliceT1();
    expect(slice).toContain("check = \"bunx tsc --noEmit\"");
    expect(slice).toContain("verify = \"bun test\"");
    // plan 20261124-081: the Rust check is a flat chain starting at metadata.
    expect(slice).toContain(
      "check = \"cargo metadata --no-deps --format-version 1",
    );
    expect(slice).toContain("verify = \"cargo test\"");
  });

  test("test_reviewer_names_web_family", () => {
    const rule = reviewerDomainSkillsRuleT1();
    // named FIRST for any client-side diff
    expect(rule).toContain("`modern-web-guidance` first");
    // CWV-sensitive diffs
    expect(rule).toContain("`web-perf`");
    expect(rule).toMatch(/LCP\/INP\/CLS/);
    // the impeccable set, by intent
    for (const verb of ["audit", "harden", "distill", "normalize", "polish"]) {
      expect(rule).toContain(`\`${verb}\``);
    }
    expect(rule).toMatch(/UI audit/);
    expect(rule).toMatch(/resilience/);
    expect(rule).toMatch(/density/);
    expect(rule).toMatch(/consistency/);
    expect(rule).toMatch(/finish/);
  });

  test("test_reviewer_names_only_installed_skills", () => {
    const rule = reviewerDomainSkillsRuleT1();
    const cited = [...rule.matchAll(/`([a-z0-9][a-z0-9-]*)`/g)].map(
      (m) => m[1],
    );
    expect(cited.length).toBeGreaterThan(0);
    expect(cited.filter((n) => !INSTALLED_SKILLS.has(n))).toEqual([]);
    // the installed Rust trio reads exactly
    expect(rule).toContain("`rust-review`");
    expect(rule).toContain("`rust-best-practices`");
    expect(rule).toContain("`rust-port`");
    // the phantom skill is gone from the doctrine at large
    expect(INSTALLED_SKILLS.has("unsafe-checker")).toBe(false);
    expect(REVIEWER).not.toContain("unsafe-checker");
    expect(INIT_T1).not.toContain("unsafe-checker");
  });

  test("test_gates_stay_green", () => {
    // Static pin of the gate wiring; the gates themselves run in the task
    // verify line (`bun test && bash scripts/check-drift.sh`).
    const ci = CI_TASK;
    expect(ci).toContain("./scripts/check-drift.sh");
    expect(ci).toContain("bun test");
    const rule = reviewerDomainSkillsRuleT1();
    expect(rule).toContain("notes which were consulted");
    expect(INIT_T1).toContain("**Dev environment (mise)**");
  });
});
