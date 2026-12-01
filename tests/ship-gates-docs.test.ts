/**
 * Plan 20261201-089 TASK 3 — docs surface (tests-only red contract).
 * Contract: .workflows/specs/task-3.spec
 *
 * Selectors carried here:
 *   test_readme_ship_check
 *   test_architecture_split_sentence
 *   test_docs_clean
 *
 * RED-for-new-selectors is the success signal for this tester wave: neither
 * doc names ship-check yet, so the two content tests fail until the worker
 * writes them. This file reads docs and runs read-only gates only — it never
 * writes README.md, docs/architecture.md or scripts/docs-lint-baseline.json,
 * and it never weakens a lint.
 *
 * Run: bun test tests/ship-gates-docs.test.ts
 */

import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";

const ROOT = path.resolve(import.meta.dir, "..");
const read = (rel: string): string => fs.readFileSync(path.join(ROOT, rel), "utf8");

function output(proc: { stdout: unknown; stderr: unknown }): string {
  return `${String(proc.stdout ?? "")}${String(proc.stderr ?? "")}`;
}

/** The README section under `## <title>`, up to the next level-1 section. */
function section(readme: string, title: string): string {
  const at = readme.indexOf(`\n## ${title}\n`);
  expect(at, `README.md has no "## ${title}" section`).toBeGreaterThanOrEqual(0);
  const from = at + 1;
  const end = readme.indexOf("\n## ", from + 3);
  return readme.slice(from, end < 0 ? readme.length : end);
}

/** Sentence-ish fragments: whitespace collapsed, then split on sentence ends. */
function sentences(block: string): string[] {
  return block
    .replace(/\s+/g, " ")
    .split(/(?<=[.!?])\s+/);
}

describe("ship-check docs surface (plan 20261201-089 TASK 3)", () => {
  test("test_readme_ship_check", () => {
    const readme = read("README.md");
    const gates = section(readme, "Gates");

    // Given the README Gates section, when it is read: it contains the
    // documented ship-check command — inside the Gates section, not somewhere
    // else in the file.
    expect(gates, "README Gates section must contain `mise run ship-check`")
      .toContain("mise run ship-check");

    // And one sentence says reviewer dispatches carry the recorded gate
    // outputs — the recorded-evidence review flow, stated where readers look.
    const recorded = sentences(gates).filter(
      (sentence) => /recorded/i.test(sentence) && /gate outputs?/i.test(sentence),
    );
    expect(
      recorded.length,
      "README Gates section must describe recorded gate outputs",
    ).toBeGreaterThan(0);
    expect(
      recorded.some((sentence) => /dispatch/i.test(sentence)),
      "README Gates section must say recorded gate outputs ride dispatch packs",
    ).toBe(true);
  });

  test("test_architecture_split_sentence", () => {
    const architecture = read("docs/architecture.md");
    const at = architecture.indexOf("**Repo gate chain**");
    expect(at, "docs/architecture.md has no **Repo gate chain** paragraph")
      .toBeGreaterThanOrEqual(0);
    const paragraphEnd = architecture.indexOf("\n\n", at);
    const paragraph = architecture.slice(
      at,
      paragraphEnd < 0 ? architecture.length : paragraphEnd,
    );
    const lines = sentences(paragraph);

    // The paragraph states the split: the default suite skips ship-only gates.
    expect(
      lines.some(
        (line) =>
          /default/i.test(line)
          && /\bsuite\b/i.test(line)
          && /\bskips?\b/i.test(line)
          && /ship-only/i.test(line),
      ),
      "repo gate chain paragraph must state the default suite skips ship-only gates",
    ).toBe(true);

    // And ship-check runs them.
    expect(
      lines.some(
        (line) => /ship-check/i.test(line) && /\bruns?\b/i.test(line),
      ),
      "repo gate chain paragraph must state ship-check runs the ship-only gates",
    ).toBe(true);
  }, 60_000);

  test("test_docs_clean", () => {
    // The docs changes keep both read-only docs gates green. All three probes
    // run first so one failure never hides the state of the others.
    const docsLint = Bun.spawnSync(
      ["mise", "exec", "--", "bash", "scripts/docs-lint.sh"],
      {
        cwd: ROOT,
        env: process.env,
        encoding: "utf8",
        timeout: 300_000,
      },
    );
    const drift = Bun.spawnSync(["bash", "scripts/check-drift.sh"], {
      cwd: ROOT,
      env: process.env,
      encoding: "utf8",
      timeout: 300_000,
    });
    // The baseline changes only through the gate (`bash scripts/docs-lint.sh
    // --write-baseline`), never by hand — for this test's purposes the diff
    // must be empty. If the worker later regenerates through the gate, this
    // assertion documents that intent.
    const diff = Bun.spawnSync(
      ["git", "diff", "--", "scripts/docs-lint-baseline.json"],
      {
        cwd: ROOT,
        env: process.env,
        encoding: "utf8",
        timeout: 60_000,
      },
    );

    const problems: string[] = [];
    if (docsLint.exitCode !== 0) {
      problems.push(
        `docs-lint exited ${docsLint.exitCode}:\n${output(docsLint).slice(-3000)}`,
      );
    }
    if (drift.exitCode !== 0) {
      problems.push(
        `check-drift exited ${drift.exitCode}:\n${output(drift).slice(-3000)}`,
      );
    }
    if (diff.exitCode !== 0) {
      problems.push(`git diff exited ${diff.exitCode}:\n${output(diff)}`);
    }
    const baselineDiff = String(diff.stdout ?? "");
    if (baselineDiff !== "") {
      problems.push(`scripts/docs-lint-baseline.json changed:\n${baselineDiff}`);
    }
    expect(
      problems,
      "docs-lint, check-drift and the baseline diff must all be clean",
    ).toEqual([]);
  }, 600_000);
});
