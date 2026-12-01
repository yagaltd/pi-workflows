import { describe, expect, test } from "bun:test";
import fs from "node:fs";

/* ── plan 20261201-089 TASK 2: recorded-evidence review contract ──
 * Source: .workflows/specs/task-2.spec (present only in the main checkout —
 * .workflows/specs/ is live state and absent from this worktree).
 * Contract: recorded gate outputs ride the dispatch pack; reviewers rerun only
 * fast checks; the full suite reruns only when recorded output is missing or
 * stale (staleness noted in the verdict); reviewer re-runs scale by tier;
 * Stage 1 invokes the judge content-fact ask or records a loud mechanical-only
 * fallback; no history-rewrite or forced-push command in any touched file.
 * This file is TESTS-ONLY: it pins prose the Wave B worker must write. */

const read = (rel: string) => fs.readFileSync(rel, "utf8");
const norm = (text: string) => text.replace(/\s+/g, " ");

/** Slice one `## heading` section out of a raw markdown document. */
function section(raw: string, heading: string): string {
  const start = raw.indexOf(heading);
  expect(start).toBeGreaterThanOrEqual(-1);
  const end = raw.indexOf("\n## ", start + heading.length);
  return norm(raw.slice(start, end === -1 ? raw.length : end));
}

const REVIEWER = norm(read("agents/reviewer.md"));
const REGISTRY_RAW = read("agents/registry.md");
const REVIEW_PROMPT = norm(read("prompts/review.md"));

/** The three files this task edits, plus this test itself. */
const SCANNED = [
  "agents/reviewer.md",
  "agents/registry.md",
  "prompts/review.md",
  "tests/review-evidence.test.ts",
];

describe("task 2 — recorded-evidence review contract (plan 20261201-089)", () => {
  test("test_recorded_outputs_rule", () => {
    /* Recorded gate outputs arrive in the dispatch pack … */
    expect(REVIEWER).toMatch(/recorded gate outputs/i);
    expect(REVIEWER).toMatch(/dispatch pack/i);

    /* … re-runs limited to fast checks (exact Verify line, targeted greps,
       dprint) … */
    expect(REVIEWER).toMatch(/fast checks?/i);
    expect(REVIEWER).toMatch(/verify line/i);
    expect(REVIEWER).toMatch(/targeted grep/i);
    expect(REVIEWER).toMatch(/dprint/i);

    /* … full bun test only when recorded output is missing or stale, with the
       staleness noted in the verdict. */
    expect(REVIEWER).toMatch(/missing[^.]{0,60}stale/i);
    expect(REVIEWER).toMatch(/staleness/i);
    expect(REVIEWER).toMatch(/verdict/i);
  });

  test("test_registry_tier_scaled_reruns", () => {
    const policy = section(REGISTRY_RAW, "## Verification policy");

    /* Allowed reviewer re-runs scale by tier … */
    expect(policy).toMatch(/re-?runs?/i);
    expect(policy).toMatch(/tier/i);

    /* … docs-tier = recorded evidence + fast checks + diff skim. */
    expect(policy).toMatch(/docs-tier/i);
    expect(policy).toMatch(/recorded/i);
    expect(policy).toMatch(/fast checks?/i);
    expect(policy).toMatch(/diff skim/i);
  });

  test("test_judge_invocation_and_fallback", () => {
    const stage1 = REVIEW_PROMPT.search(/Stage 1/);
    expect(stage1).toBeGreaterThanOrEqual(0);
    const rest = REVIEW_PROMPT.slice(stage1);
    const stage2 = rest.search(/Stage 2/);
    const stage = stage2 === -1 ? rest : rest.slice(0, stage2);

    /* Stage 1 invokes the judge content-fact ask … */
    expect(stage).toMatch(/judge/i);
    expect(stage).toMatch(/content-fact/i);

    /* … records a loud mechanical-only fallback when the tool fails … */
    expect(stage).toMatch(/tool[^.]{0,40}fail|fail[^.]{0,40}tool/i);
    expect(stage).toMatch(/loud/i);
    expect(stage).toMatch(/mechanical-only/i);

    /* … and requires deep-read for high-risk tasks despite the skip. */
    expect(stage).toMatch(/skip/i);
    expect(stage).toMatch(/deep-read/i);
    expect(stage).toMatch(/high-risk|🔴/);
  });

  test("test_no_rewrite_side_effects", () => {
    /* Forbidden invocation tokens assembled from fragments: this file must not
       flag itself, and it is one of the four scanned files. */
    const forbidden = [
      ["git", "filter", "repo"].join("-"),
      ["filter", "repo"].join("-"),
      ["filter", "branch"].join("-"),
      ["force", "push"].join("-"),
      ["force", "push"].join(" "),
      ["re", "base"].join(""),
    ];

    const offenders: string[] = [];
    for (const file of SCANNED) {
      const body = read(file).toLowerCase();
      for (const token of forbidden) {
        if (body.includes(token.toLowerCase())) offenders.push(`${file}: ${token}`);
      }
    }
    expect(offenders).toEqual([]);
  });
});
