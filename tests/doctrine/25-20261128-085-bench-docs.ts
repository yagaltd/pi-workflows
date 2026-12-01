import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { dm084Flat } from "./24-20261128-084-design-matrix.ts";
import { dm084ReadmeProse } from "./24-20261128-084-design-matrix.ts";

// --- Plan 20261128-085 TASK 3: docs surface for the opt-in benchmark ---
// The contract's docs-impact paths must describe the benchmark without
// promoting an experimental measurement into a gate (spec scenario 1).
const BENCH085 = "bench-workflow-loop";
function bench085Section(text: string, label: string): string {
  const lines = text.split("\n");
  const start = lines.findIndex(
    (line) => /^#{2,3} /.test(line) && /workflow[- ]loop|benchmark/i.test(line),
  );
  expect(start, `${label} needs a dedicated benchmark heading`).toBeGreaterThanOrEqual(0);
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^#{1,3} /.test(lines[i])) {
      end = i;
      break;
    }
  }
  return lines.slice(start, end).join("\n");
}

function bench085Ordered(text: string, patterns: RegExp[], label: string): void {
  let cursor = -1;
  for (const pattern of patterns) {
    const hit = text.slice(cursor + 1).search(pattern);
    expect(hit, `${label}: missing or out of order: ${pattern}`).toBeGreaterThanOrEqual(0);
    cursor += hit + 1;
  }
}

describe("prompt doctrine — workflow-loop benchmark docs (plan 20261128-085 TASK 3)", () => {
  test("test_benchmark_docs_surface", () => {
    const readme = dm084Flat(dm084ReadmeProse()).toLowerCase();
    const first = readme.indexOf(BENCH085);
    expect(first, "README prose must name the benchmark command").toBeGreaterThanOrEqual(0);
    expect(readme).toContain(`mise run ${BENCH085}`);
    // Replay is the default; real recording is an explicit owner action.
    const window = readme.slice(first, first + 1400);
    expect(window).toContain("replay");
    expect(window).toContain("--record");
    expect(window).toMatch(/owner|local pi auth/);
    expect(readme).toContain("--baseline");
    // Report consumes two metrics files, never a pass/fail verdict.
    expect(readme).toMatch(/--before[\s\S]{0,240}--after/);
    expect(readme).toMatch(/report[\s\S]{0,240}--before|--before[\s\S]{0,240}report/);

    const architecture = bench085Section(
      fs.readFileSync("docs/architecture.md", "utf8"),
      "docs/architecture.md",
    ).toLowerCase();
    bench085Ordered(
      architecture,
      [
        /fixture/,
        /checker/,
        /pi\s+(?:runner|cli)|runner/,
        /jsonl/,
        /parser/,
        /metrics/,
        /median/,
        /spread/,
        /report/,
      ],
      "architecture pipeline",
    );
    expect(architecture).toContain("replay");
    expect(architecture).toMatch(/--record|owner[- ]run|local pi auth/);
    expect(architecture).toMatch(/no (?:model|network|key)|keyless|hermetic/);

    const canon = fs.readFileSync("docs/canon.md", "utf8");
    expect(canon).toContain(BENCH085);
    expect(canon).toContain("fixtures/workflow-loop");
    expect(canon).toMatch(/not a gate|no ci gate|descriptive|opt-in/i);

    const policy = fs.readFileSync("templates/DOCS-POLICY.md", "utf8");
    expect(policy).toContain(BENCH085);
    expect(policy.toLowerCase()).toContain("gen-docs");
    expect(policy).toContain(".mise/tasks");
    expect(policy).toMatch(/not a gate|no ci gate|opt-in/i);

    const gateLike = /\b(?:is|becomes|acts as|adds?)\s+(?:a\s+)?(?:blocking|required|mandatory|ci)\s+(?:ci\s+)?gate\b/i;
    for (
      const [label, text] of [
        ["README.md", readme],
        ["docs/architecture.md", architecture],
        ["docs/canon.md", canon],
        ["templates/DOCS-POLICY.md", policy],
      ] as const
    ) {
      expect(
        gateLike.test(text),
        `${label} must not turn the benchmark into a gate`,
      ).toBe(false);
    }
  });
});
