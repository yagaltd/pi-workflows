/**
 * Lean-flow doctrine (plan 20261201-091 TASK 1) — content-fact pins.
 *
 * Run: bun test tests/lean-flow.test.ts
 */

import { describe, expect, test } from "bun:test";
import fs from "node:fs";

const read = (p: string) => fs.readFileSync(p, "utf8");

const SHAPES = read("agents/dispatch-shapes.md");
const REVIEWER = read("agents/reviewer.md");
const REVIEW_SKILL = read("skills/review/SKILL.md");

/** Slice one `## heading` section up to the next `## heading`. */
function section(raw: string, heading: string): string {
  const start = raw.indexOf(heading);
  expect(start).toBeGreaterThanOrEqual(0);
  const end = raw.indexOf("\n## ", start + heading.length);
  return raw.slice(start, end === -1 ? raw.length : end);
}

/** Blank-line-separated paragraph containing `needle`. */
function paragraph(raw: string, needle: string): string {
  const block = raw.split(/\n\s*\n/).find((b) => b.includes(needle));
  if (block === undefined) throw new Error(`no paragraph contains ${needle}`);
  return block;
}

/** Every "tester wave" line must carry its tier condition. */
const CONDITIONED = /RED\/RISKY|no tester wave|⚪/;

describe("lean flow doctrine (plan 20261201-091 TASK 1)", () => {
  test("test_tester_wave_conditional", () => {
    // (a) The TDD shape states the tier condition …
    // harper de-lint reword (plan 091): "applies to" → "covers", and the
    // tier phrase wraps across lines — match the concept, not the bytes.
    expect(SHAPES).toMatch(/tester wave covers RED\/RISKY\s+tiers/);
    // … and the ⚪ path: the worker writes the spec's named selectors
    // red-first instead of dispatching a tester.
    expect(SHAPES).toContain(
      "worker writes the spec's exact `Test:` selectors red-first",
    );
    // The old unconditional phrasing is gone: no "tester wave" line
    // lacks its tier condition.
    const unconditioned = SHAPES.split("\n").filter(
      (l) => l.includes("tester wave") && !CONDITIONED.test(l),
    );
    expect(unconditioned).toEqual([]);
  });

  test("test_post_merge_reviewer_rule", () => {
    // (b) Both doctrine files state the post-merge dispatch rule …
    for (
      const [name, src] of [
        ["dispatch-shapes.md", SHAPES],
        ["reviewer.md", REVIEWER],
      ] as const
    ) {
      expect(src, name).toContain(
        "separate call after the worker branch merges",
      );
      // … and the recorded-outputs rule (hyphen optional: harper de-lint
      // reworded dispatch-shapes to "rerun", reviewer.md keeps "re-run").
      expect(src, name).toMatch(/never re-?run recorded outputs/);
    }
  });

  test("test_review_skill_integration_scope", () => {
    // (c) Stage 0 scopes /review to integration-level review …
    const stage0 = section(REVIEW_SKILL, "## Stage 0");
    expect(stage0).toContain("integration-level");
    // … and assigns per-task verdicts to the task reviewer.
    expect(stage0).toContain("task reviewer");
  });

  test("test_three_rule_check_constraint", () => {
    // (d) The check-law paragraph carries all three rules.
    const law = paragraph(REVIEWER, "Check law");
    expect(law).toMatch(/decision-traced/);
    expect(law).toMatch(/repo-gate duplication/);
    expect(law).toMatch(/necessity read/);
  });
});
