import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { PRE_TASK_REF } from "./16-20261117-071-status-vocabulary.ts";
import { readBaseline } from "./16-20261117-071-status-vocabulary.ts";

/* ── TASK 3 (plan 20261127-083): gate-timing doctrine + docs ─────────────
 * The five selectors below come verbatim from .workflows/specs/task-3.spec.
 * Every assertion is a read or a read-only child gate; no `--write-baseline`
 * appears in the verification leg, and no production/doc file is edited.
 */
const read083 = (p: string) => fs.readFileSync(p, "utf8");
const flat083 = (s: string) => s.replace(/\s+/g, " ");
const slice083 = (s: string, start: string, end?: string): string => {
  const a = s.indexOf(start);
  if (a < 0) return "";
  const b = end ? s.indexOf(end, a + start.length) : -1;
  return b < 0 ? s.slice(a) : s.slice(a, b);
};

// Co-location check: one alternative from each group must appear in the same
// window. It proves a sentence-level doctrine instead of a whole-file grep.
const near083 = (
  s: string,
  groups: string[][],
  size = 360,
): boolean => {
  const lower = s.toLowerCase();
  const anchors = groups[0] ?? [];
  for (const anchor of anchors) {
    let from = 0;
    for (;;) {
      const at = lower.indexOf(anchor.toLowerCase(), from);
      if (at < 0) break;
      const window = lower.slice(
        Math.max(0, at - size),
        at + anchor.length + size,
      );
      if (
        groups.every((group) => group.some((alt) => window.includes(alt.toLowerCase())))
      ) {
        return true;
      }
      from = at + anchor.length;
    }
  }
  return false;
};

const INIT_083 = read083("skills/init/SKILL.md");
const README_083 = read083("README.md");
const CANON_083 = read083("docs/canon.md");
const ARCH_083 = read083("docs/architecture.md");
const REVIEWER_083 = read083("agents/reviewer.md");
const REVIEW_SKILL_083 = read083("skills/review/SKILL.md");

describe(
  "prompt doctrine — gate timing + docs authority (TASK 3, plan 20261127-083)",
  () => {
    test("test_worker_verify_scoped_check", () => {
      const init = flat083(INIT_083);
      const gates = flat083(slice083(README_083, "## Gates", "## Flows"));

      expect(gates, "README ## Gates slice is missing").not.toBe("");
      // Worker Verify: read-only format check, scoped to the task's explicit
      // paths, never `fmt` in that leg.
      expect(
        near083(init, [
          ["verify"],
          ["format-check", "format check"],
          ["read-only", "non-mutating"],
          ["scoped"],
          ["explicit paths"],
        ]),
        "init must pin Verify as a scoped read-only format check",
      ).toBe(true);
      expect(
        near083(init, [["verify"], ["never", "not"], ["fmt"]]),
        "init must forbid fmt in the Verify leg",
      ).toBe(true);
      // `fmt` is licensed only by an explicit formatting task on explicit
      // paths — never by a dispatch pack's ordinary Verify command.
      expect(
        near083(init, [
          ["fmt"],
          ["explicitly contracted"],
          ["formatting task"],
          ["explicit paths"],
        ]),
        "init must reserve fmt for an explicit formatting task",
      ).toBe(true);
      expect(
        near083(gates, [
          ["verify"],
          ["format-check", "format check"],
          ["read-only", "non-mutating"],
          ["scoped"],
          ["explicit paths"],
        ]),
        "README Gates must pin the scoped read-only Verify check",
      ).toBe(true);
      expect(
        near083(gates, [
          ["fmt"],
          ["explicitly contracted"],
          ["formatting task"],
          ["explicit paths"],
        ]),
        "README Gates must pin fmt's explicit-task boundary",
      ).toBe(true);
      expect(
        near083(gates, [
          ["pre-commit"],
          ["staged"],
          ["read-only", "non-mutating"],
        ]),
        "README Gates must pin the staged read-only pre-commit check",
      ).toBe(true);
      expect(
        near083(gates, [["pre-commit"], ["never rewrite"]]),
        "README Gates must say pre-commit never rewrites files",
      ).toBe(true);
    });

    test("test_reviewer_consumes_output", () => {
      const slice = flat083(slice083(REVIEWER_083, "## Tier 0"));
      expect(slice, "reviewer Tier 0 / Rules slice is missing").toContain(
        "## Rules",
      );
      expect(
        near083(slice, [
          ["recorded"],
          ["format-check", "format check"],
          ["output"],
          ["evidence"],
        ]),
        "reviewer must treat recorded format-check output as evidence",
      ).toBe(true);
      expect(
        near083(slice, [["re-derive"], ["widen"], ["repair"]]),
        "reviewer must not re-derive, widen, or repair the check",
      ).toBe(true);
      expect(slice, "the read-only verdict rule must survive").toMatch(
        /\bread-only\b/i,
      );
      expect(
        near083(slice, [["never", "not"], ["fmt"]], 240),
        "reviewer must never run fmt",
      ).toBe(true);
      expect(slice, "the read-only verdict rule must survive").toContain(
        "Reviewers verify, never fix.",
      );
      // The existing tiers absorb the rule: no extra verification prompt,
      // role, or reviewer section is introduced for format checks.
      expect(
        fs
          .readdirSync("prompts")
          .filter((f) => f !== "verify.md" && /(?:format|verify)/i.test(f)),
      ).toEqual([]);
      expect(REVIEWER_083).not.toMatch(
        /^##\s+(?:Format|Formatting|Verification task)/im,
      );
    });

    test("test_stage1_whole_tree_check", () => {
      const stage1 = flat083(
        slice083(
          REVIEW_SKILL_083,
          "## Stage 1: Mechanical Verification",
          "## Stage 2:",
        ),
      );
      expect(stage1, "review Stage 1 slice is missing").not.toBe("");
      expect(stage1, "Stage 1 must name the read-only mise task").toContain(
        "mise run format-check",
      );
      expect(
        near083(stage1, [
          ["mise run format-check"],
          ["read-only", "non-mutating"],
          ["whole-tree", "whole tree"],
        ]),
        "Stage 1 must run the whole-tree read-only check",
      ).toBe(true);
      expect(
        near083(stage1, [
          ["full verification suite"],
          ["format-check", "format check"],
        ]),
        "the format check belongs to the full verification suite",
      ).toBe(true);
      expect(
        /scoped[^.]{0,200}(?:not|never|no)[^.]{0,160}(?:substitute|replace)/i.test(
          stage1,
        )
          || /(?:not|never)\s+[^.]{0,80}(?:substitute|replace)[^.]{0,160}scoped/i.test(
            stage1,
          ),
        "a scoped task result cannot replace the whole-tree check",
      ).toBe(true);
      expect(stage1, "Stage 1 must name fmt explicitly").toMatch(/\bfmt\b/i);
      expect(
        /(?:never|not)\s+(?:run|runs|invoke|invokes)[^.]{0,80}(?:fmt|`?format`?)[^.]{0,100}(?:repair|rewrite|fix)/i
          .test(
            stage1,
          ),
        "Stage 1 never runs format/fmt to repair files",
      ).toBe(true);
    });

    test("test_markdown_docs_lint_authority", () => {
      for (
        const [label, doc] of [
          ["README.md", README_083],
          ["docs/canon.md", CANON_083],
          ["skills/init/SKILL.md", INIT_083],
        ] as const
      ) {
        const flat = flat083(doc);
        expect(
          near083(flat, [
            ["Markdown"],
            ["excluded", "excludes"],
            ["format-check", "format check"],
          ]),
          `${label} must exclude Markdown from the format check`,
        ).toBe(true);
        expect(
          near083(flat, [
            ["Markdown"],
            ["docs-lint.sh"],
            ["sole", "only"],
            ["authority"],
          ]),
          `${label} must name docs-lint as the sole Markdown authority`,
        ).toBe(true);
      }

      // No allowed surface grants a Markdown formatter, a second checker,
      // or a fmt rewrite of fences the docs-lint gate already validated.
      for (const p of [
        "README.md",
        "docs/architecture.md",
        "docs/canon.md",
        "skills/init/SKILL.md",
        "agents/reviewer.md",
        "skills/review/SKILL.md",
      ]) {
        const grants = read083(p)
          .split("\n")
          .filter((line) => {
            const l = line.toLowerCase();
            if (!/\bmarkdown\b/.test(l)) return false;
            if (
              !/\b(?:dprint|formatter|format-check|fmt|second checker|markdownlint-cli2|plugin)\b/.test(
                l,
              )
            ) {
              return false;
            }
            if (
              !/\b(?:enable[sd]?|add(?:s|ed)?|use[sd]?|run(?:s)?|support(?:s)?|format(?:s|ted)?|rewrite[sd]?|checker)\b/
                .test(
                  l,
                )
            ) {
              return false;
            }
            return !/\b(?:never|not|no|exclude[sd]?|sole|only|authority|skip(?:ped)?|forbidden|disabl(?:e|ed)|without)\b/
              .test(
                l,
              );
          });
        expect(grants, `${p} grants a second Markdown authority`).toEqual([]);
      }

      const baseline = JSON.parse(read083("scripts/docs-lint-baseline.json"));
      expect(baseline.generated_by).toBe(
        "bash scripts/docs-lint.sh --write-baseline",
      );
      expect(baseline.note).toContain(
        "bash scripts/docs-lint.sh --write-baseline",
      );
      expect(baseline.note, "baseline is hand-editable").toContain(
        "never hand-edit",
      );
    });

    test("test_generated_docs_clean", async () => {
      // Post-TASK-2 truth: the 9f25142 snapshot plus the doc surfaces its
      // TASK 1/2 landed, measured by docs-lint --write-baseline in TASK 3.
      // A fix may lower a budget; a rise banks new debt and fails even if
      // the regenerated file is self-clean.
      // Post-TASK-2 truth: the plan-083 pre-task snapshot with the doc
      // surfaces plan-084's TASK 1/2 landed carried forward — read from
      // git and the committed baseline at runtime, never re-typed.
      const preTask = readBaseline(PRE_TASK_REF).sections;
      const baseline = JSON.parse(
        read083("scripts/docs-lint-baseline.json"),
      ) as { sections: typeof preTask };
      const budgets = baseline.sections;
      for (const section of Object.keys(budgets)) {
        expect(
          preTask[section],
          `new budget section ${section} is not in the pre-task snapshot`,
        ).toBeDefined();
      }
      for (const [section, snap] of Object.entries(preTask)) {
        const actual = budgets[section] ?? { total: 0, files: {} };
        expect(
          actual.total,
          `${section} total budget rose above the pre-task snapshot`,
        ).toBeLessThanOrEqual(snap.total);
        const files = actual.files;
        for (const [file, n] of Object.entries(files)) {
          expect(
            snap.files[file],
            `${section} gained a new budget entry for ${file}`,
          ).toBeDefined();
          expect(
            n,
            `${section} budget for ${file} rose above the pre-task snapshot`,
          ).toBeLessThanOrEqual(snap.files[file] ?? 0);
        }
      }

      // Read-only gates: no --write-baseline in either verification leg.
      const docs = spawnSync(
        "mise",
        ["exec", "--", "bash", "scripts/docs-lint.sh"],
        { encoding: "utf8", timeout: 600000 },
      );
      expect(
        docs.status,
        `docs-lint failed:\n${docs.stdout}\n${docs.stderr}`,
      ).toBe(0);
      const drift = spawnSync("bash", ["scripts/check-drift.sh"], {
        encoding: "utf8",
        timeout: 600000,
      });
      expect(
        drift.status,
        `check-drift failed:\n${drift.stdout}\n${drift.stderr}`,
      ).toBe(0);

      // The format gate sits beside the existing gates; neither is replaced.
      const chain = flat083(
        slice083(ARCH_083, "**Repo gate chain**", "## Bottleneck tags"),
      );
      expect(chain, "architecture repo gate chain is missing").not.toBe("");
      expect(chain).toContain("check-drift.sh");
      expect(chain).toContain("docs-lint.sh");
      expect(
        near083(
          chain,
          [
            ["format-check", "format check"],
            ["read-only", "non-mutating"],
          ],
          480,
        ),
        "format gate must be read-only in the repo gate chain",
      ).toBe(true);

      // Claims must match the landed TASK 1/2 surfaces, not a guessed tool.
      expect(
        near083(flat083(README_083), [
          ["format-check"],
          ["--list-different"],
          ["read-only"],
        ]),
        "README must describe the landed read-only --list-different gate",
      ).toBe(true);
      expect(
        near083(flat083(README_083), [["optional"], ["`format`", "mise run format"]]),
        "README must mark the mutating format task optional",
      ).toBe(true);
      expect(
        near083(flat083(INIT_083), [
          ["detect", "detected"],
          ["profile"],
          ["owner gate", "owner approval", "owner-gated"],
        ]),
        "init must describe detected owner-gated formatter profiles",
      ).toBe(true);
      expect(
        near083(flat083(INIT_083), [
          ["SKIP"],
          ["missing", "absent"],
          ["formatter", "format-check"],
        ]),
        "init must pin the loud SKIP for a missing formatter",
      ).toBe(true);
      expect(CANON_083, "canon rule 4 must survive").toContain(
        "Every behavioral claim names its gate",
      );
    }, 600000);
  },
);

/* ── TASK 5 (plan 20261127-083): whole-plan review fixes ────────────────
 * Selector: test_worker_rule_in_role (verbatim from task-5.spec). The worker
 * role file, not only init doctrine, must carry the scoped read-only Verify
 * rule and the explicit-path fmt exception. No new role/task may appear. */
const WORKER_083 = read083("agents/worker.md");
const REGISTRY_083 = read083("agents/registry.md");

describe("prompt doctrine — worker role Verify rule (TASK 5, plan 20261127-083)", () => {
  test("test_worker_rule_in_role", () => {
    const worker = flat083(WORKER_083);
    const init = flat083(INIT_083);
    const scopedRead = [
      ["verify"],
      ["format-check", "format check"],
      ["read-only", "non-mutating"],
      ["scoped"],
      ["explicit paths", "named paths"],
    ];
    const fmtException = [
      ["fmt"],
      [
        "explicitly contracted",
        "contracted formatting task",
        "explicit formatting task",
        "explicitly requested formatting task",
      ],
      ["explicit paths", "named paths"],
    ];
    expect(
      near083(worker, scopedRead),
      "worker role must carry the scoped read-only format-check Verify rule",
    ).toBe(true);
    expect(
      near083(worker, fmtException),
      "worker role must carry the explicit-path fmt exception",
    ).toBe(true);
    expect(
      near083(init, scopedRead),
      "init doctrine must keep the scoped read-only Verify rule",
    ).toBe(true);
    expect(
      near083(init, fmtException),
      "init doctrine must keep the explicit-path fmt exception",
    ).toBe(true);

    const roleFiles = fs
      .readdirSync("agents")
      .filter((name) => /format|verif(?:y|ier)/i.test(name));
    expect(roleFiles, "no new verification role file may be introduced").toEqual(
      [],
    );
    expect(REGISTRY_083).not.toMatch(/format-check(?:er)?\b|formatter\s+role/i);
    expect(worker).not.toMatch(
      /^#{1,6}\s+.*\bformat(?:-check|ter)?\b.*\b(?:role|task)\b/im,
    );
  });
});
