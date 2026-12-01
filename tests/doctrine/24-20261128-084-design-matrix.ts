import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { PRE_TASK_REF } from "./16-20261117-071-status-vocabulary.ts";
import { readBaseline } from "./16-20261117-071-status-vocabulary.ts";

/* ── TASK 3 (plan 20261128-084): docs + optional integration ─────────────
 * The four selectors below come verbatim from .workflows/specs/task-3.spec.
 * All assertions read committed files or run read-only gates; no doc, config,
 * or production file is written here.
 */
const DM084_MARK_START = "<!-- generated:commands:start -->";
const DM084_MARK_END = "<!-- generated:commands:end -->";
const DM084_POINTER_SKILLS = ["idea", "plan", "refactor", "challenge"] as const;
export const dm084Flat = (s: string): string => s.replace(/\s+/g, " ");
const dm084SkillBody = (name: string): string =>
  fs
    .readFileSync(`skills/${name}/SKILL.md`, "utf8")
    .replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, "");
export const dm084ReadmeProse = (): string => {
  const readme = fs.readFileSync("README.md", "utf8");
  const start = readme.indexOf(DM084_MARK_START);
  const end = readme.indexOf(DM084_MARK_END);
  return start >= 0 && end > start
    ? readme.slice(0, start) + readme.slice(end + DM084_MARK_END.length)
    : readme;
};

// Advisory status must sit with the mention, not elsewhere in the doc.
const dm084AdvisoryNearMention = (text: string): boolean => {
  const flat = dm084Flat(text);
  for (const match of flat.matchAll(/\/design-matrix|design[- ]matrix/gi)) {
    const at = match.index ?? 0;
    const window = flat.slice(Math.max(0, at - 160), at + 360);
    if (!/\badvisory\b/i.test(window)) continue;
    if (
      /\b(?:never|not|no|must not|do not|does not)\b[^.]{0,110}\b(?:gate|verdict|status|plan)\b/i.test(
        window,
      )
    ) {
      return true;
    }
  }
  return false;
};

describe("design-matrix optional integration (plan 20261128-084 TASK 3)", () => {
  test("test_optional_integration_pointers", () => {
    const autoInvoke = [
      /\b(?:always|automatically|unconditionally|by default|every time)\s+(?:run|invoke|call|use|load)\b/i,
      /\b(?:must|required to|have to|need to)\s+(?:run|invoke|call|use|load)\b/i,
      /\brun\b[^.\n]{0,60}\bautomatically\b/i,
    ];
    for (const name of DM084_POINTER_SKILLS) {
      const mentions = dm084SkillBody(name)
        .split(/\r?\n/)
        .filter((line) => /\/design-matrix/i.test(line));
      expect(mentions.length, `${name}: no /design-matrix pointer line`).toBeGreaterThan(0);
      expect(
        mentions.some(
          (line) => /\boptional\b/i.test(line) && /\badvisory\b/i.test(line),
        ),
        `${name}: pointer must present /design-matrix as optional advisory analysis`,
      ).toBe(true);
      for (const line of mentions) {
        const flat = dm084Flat(line);
        for (const pattern of autoInvoke) {
          const match = pattern.exec(flat);
          if (!match) continue;
          const before = flat.slice(0, match.index ?? 0);
          expect(
            /\b(?:never|not|no|do not|don't|without|avoid)\b/i.test(before),
            `${name}: /design-matrix must never be invoked automatically: ${flat}`,
          ).toBe(true);
        }
      }
    }
  });
});

describe("design-matrix advisory-only docs (plan 20261128-084 TASK 3)", () => {
  test("test_design_matrix_advisory_only", () => {
    const files: Array<[string, string]> = [
      ["README.md prose", dm084ReadmeProse()],
      ["docs/architecture.md", fs.readFileSync("docs/architecture.md", "utf8")],
      ["docs/canon.md", fs.readFileSync("docs/canon.md", "utf8")],
      [
        "templates/DOCS-POLICY.md",
        fs.readFileSync("templates/DOCS-POLICY.md", "utf8"),
      ],
    ];
    for (const [label, text] of files) {
      expect(
        /\/design-matrix|design[- ]matrix/i.test(text),
        `${label} must describe design-matrix`,
      ).toBe(true);
      expect(
        dm084AdvisoryNearMention(text),
        `${label} must state advisory-only: never a gate, verdict, or status/plan change`,
      ).toBe(true);
    }

    const architecture = fs.readFileSync("docs/architecture.md", "utf8");
    expect(
      /\.workflows\/docs\/design-matrix(?:\/|`|>|(?:\s|$))/i.test(architecture),
      "architecture must pin the artifact path",
    ).toBe(true);
    for (const name of DM084_POINTER_SKILLS) {
      expect(
        new RegExp(`\\b${name}\\b`, "i").test(architecture),
        `architecture must place the matrix relative to /${name}`,
      ).toBe(true);
    }
  });
});

type DM084Budget = { total?: number; files: Record<string, number> };

// Measured counts at TASK 3 start (after TASK 1/2): regenerating the stale
// baseline may bank those already-landed files, but TASK 3 may not raise any
// task-owned budget above the measured truth. harper-cli's SKILL.md bucket is
// shared by every skill, so only exact-name buckets are pinned there.
// The TASK 3 pre-task pin: the buckets named below, read from the pre-task
// snapshot at runtime (plan 20261201-091 TASK 3) — no typed budget numbers.
// harper-cli's SKILL.md bucket is shared by every skill, so only exact-name
// buckets are pinned there, and its section total is not pinned.
const DM084_SNAPSHOT = readBaseline(PRE_TASK_REF).sections;
const dm084Files = (section: string, files: string[]): Record<string, number> => {
  const source = DM084_SNAPSHOT[section];
  const pinned: Record<string, number> = {};
  for (const file of files) pinned[file] = source.files[file] ?? 0;
  return pinned;
};
const DM084_PRE_TASK_BUDGETS: Record<string, DM084Budget> = {
  "markdownlint-cli2": {
    total: DM084_SNAPSHOT["markdownlint-cli2"].total,
    files: dm084Files("markdownlint-cli2", [
      "README.md",
      "docs/architecture.md",
      "skills/challenge/SKILL.md",
      "skills/design-matrix/SKILL.md",
      "skills/idea/SKILL.md",
      "skills/plan/SKILL.md",
      "skills/refactor/SKILL.md",
      "templates/DOCS-POLICY.md",
      "templates/DESIGN-MATRIX-FORMAT.md",
    ]),
  },
  lychee: { total: DM084_SNAPSHOT["lychee"].total, files: dm084Files("lychee", []) },
  "harper-cli": {
    files: dm084Files("harper-cli", ["README.md", "architecture.md", "canon.md", "DOCS-POLICY.md"]),
  },
};

describe("design-matrix docs gates (plan 20261128-084 TASK 3)", () => {
  test("test_design_matrix_docs_clean", () => {
    const baseline = JSON.parse(
      fs.readFileSync("scripts/docs-lint-baseline.json", "utf8"),
    ) as {
      generated_by: string;
      note: string;
      sections: Record<string, { total: number; files: Record<string, number> }>;
    };
    expect(baseline.generated_by, "baseline must come from the gate").toBe(
      "bash scripts/docs-lint.sh --write-baseline",
    );
    expect(baseline.note, "baseline must not be hand-edited").toContain(
      "never hand-edit",
    );
    for (const [section, snap] of Object.entries(DM084_PRE_TASK_BUDGETS)) {
      const current = baseline.sections[section] ?? { total: 0, files: {} };
      if (snap.total !== undefined) {
        expect(
          current.total,
          `${section} total budget rose above TASK 3 pre-task truth`,
        ).toBeLessThanOrEqual(snap.total);
      }
      for (const [file, budget] of Object.entries(snap.files)) {
        const currentBudget = current.files[file];
        if (currentBudget === undefined) continue; // absent means budget 0
        expect(
          currentBudget,
          `${section} budget for ${file} rose above TASK 3 pre-task truth`,
        ).toBeLessThanOrEqual(budget);
      }
    }

    const docs = spawnSync("mise", ["exec", "--", "bash", "scripts/docs-lint.sh"], {
      encoding: "utf8",
      timeout: 600000,
    });
    expect(
      docs.status,
      `docs-lint must be clean:\n${docs.stdout}\n${docs.stderr}`,
    ).toBe(0);
    const drift = spawnSync("bash", ["scripts/check-drift.sh"], {
      encoding: "utf8",
      timeout: 600000,
    });
    expect(
      drift.status,
      `check-drift must be clean:\n${drift.stdout}\n${drift.stderr}`,
    ).toBe(0);
  }, 600000);
});
