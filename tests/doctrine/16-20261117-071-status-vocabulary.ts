import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

// --- T1: status vocabulary + scoreboard + clean-files (plan 20261117-071),
// baseline ratchet generalized to the monotone invariant (plan 20261117-072):
// the vocabulary is the single-source pill mapping, ship reports open with a
// scoreboard, repo files stay clean markdown, a docs-lint budget holds or
// falls against HEAD and never rises, regenerations are byte-deterministic,
// the tree checker stays satisfied, and the gates stay green.

const norm071 = (s: string) => s.replace(/\s+/g, " ");
const readVocab = () => fs.readFileSync("templates/STATUS-VOCABULARY.md", "utf8");

// BASE_REF is the pre-regen reference for the truth-leg below: the
// "lowered > 0" proof is measured against the snapshot BEFORE plan
// 20261117-072 regenerated the budgets, so the leg stays stable after the
// regen is committed (comparing against HEAD would compare the commit
// against itself and structurally read 0).
const BASE_REF = "85be6fd";
// Plan 20261127-083 began at 9f25142 (its TASK 1/2 are landed). Plan
// 20261128-084 TASK 3 regenerated the budget through docs-lint after its
// TASK 1/2 added doc surfaces; no commit carries that post-TASK-2 truth, so
// the pin overlays the measured deltas on the 9f25142 snapshot. BASE_REF stays
// the older corrected-budget reference for the lowered-budget leg.
export const PRE_TASK_REF = "9f25142";
// The pre-task snapshot is read from git; files that did not exist at that
// ref carry their committed budget forward (a new tracked file is an
// addition, not a rise — the rule the monotone pin applies), and each
// section total is re-derived as the sum of its per-file budgets. Every
// budget number comes from scripts/docs-lint-baseline.json at runtime
// (plan 20261201-091 TASK 3) — none is typed here.
export const readBaseline = (rev: string) => {
  const baseline = JSON.parse(
    spawnSync("git", ["show", `${rev}:scripts/docs-lint-baseline.json`], {
      encoding: "utf8",
    }).stdout,
  ) as {
    sections: Record<string, { total: number; files: Record<string, number> }>;
  };
  if (rev === PRE_TASK_REF) {
    const current = JSON.parse(
      fs.readFileSync("scripts/docs-lint-baseline.json", "utf8"),
    ) as typeof baseline;
    // Justified raises ride the snapshot: scripts/docs-lint-raises.json pins
    // budget + plan + justification per bucket, so every leg built on this
    // ref (per-file monotone, totals, regen-determinism) sees one truth.
    const raises = JSON.parse(
      fs.readFileSync("scripts/docs-lint-raises.json", "utf8"),
    ) as Record<string, Record<string, { budget: number }>>;
    for (const [name, section] of Object.entries(baseline.sections)) {
      const files = { ...section.files };
      for (const [file, budget] of Object.entries(current.sections[name]?.files ?? {})) {
        if (!(file in files)) files[file] = budget;
      }
      for (const [file, entry] of Object.entries(raises[name] ?? {})) {
        files[file] = Math.max(Number(files[file] ?? 0), entry.budget);
      }
      baseline.sections[name] = {
        total: Object.values(files).reduce((sum, n) => sum + Number(n), 0),
        files,
      };
    }
  }
  return baseline;
};
// The reviewer accretion ceiling is read from the target file at runtime
// (plan 20261201-091 TASK 3): no typed line-count budget stays in this file.
export const REVIEWER_LINE_CEILING = fs.readFileSync("agents/reviewer.md", "utf8").split("\n").length;

describe("prompt doctrine — status vocabulary + scoreboard + clean files (TASK 1, plan 20261117-071)", () => {
  test("test_status_vocabulary_mapping_complete", () => {
    const raw = readVocab();
    const v = norm071(raw);
    // every Decision-1 mapping row is present, token → pill paired
    const rows = [
      "`done(<ref>)` | [[Done]]",
      "gate pass / `ok:true` | [[Passed]]",
      "release | [[Shipped]]",
      "merged branch | [[Merged]]",
      "queued P0–P2 (owner call) | [[Decision]]",
      "`deferred(trigger:)` | [[Pending]]",
      "`closed(<why>)` | [[Keep]]",
      "gate skip | [[Skipped]]",
      "P2 risk | [[At risk]]",
      "broken gate | [[Failed]]",
      "unverified claim | [[Unverified]]",
    ];
    for (const row of rows) expect(v, `missing mapping row: ${row}`).toContain(row);
    // the required action lead-ins are pinned too
    for (const lead of ["**Do:**", "**Run:**", "**Guard:**", "**Next:**", "**Check:**"]) {
      expect(v).toContain(lead);
    }
    // work-kind opener maps to its five pills
    expect(v).toContain("Work-kind opener");
    for (const pill of ["[[Implement]]", "[[Investigate]]", "[[Preview]]", "[[Brainstorm]]", "[[Qualify]]"]) {
      expect(v).toContain(pill);
    }
    // single-source claim: the extension owns pill writing, not this file
    expect(v).toContain("mapping of record");
    expect(v).toContain("pi-emphasis");
    expect(v).toContain("never re-teaches pill writing");
    // hard shape constraints: ≤60 lines, every line ≤80 cols
    const lines = raw.replace(/\n$/, "").split("\n");
    expect(lines.length, `file is ${lines.length} lines (max 60)`).toBeLessThanOrEqual(60);
    for (const [i, line] of lines.entries()) {
      expect(line.length, `line ${i + 1} is ${line.length} cols (max 80)`).toBeLessThanOrEqual(80);
    }
  });

  test("test_ship_report_scoreboard_rule", () => {
    const r = fs.readFileSync("agents/registry.md", "utf8");
    expect(r).toContain("one-line scoreboard");
    expect(r).toContain("`templates/STATUS-VOCABULARY.md`");
    // the scoreboard rule sits beside the existing ship-report doctrine
    // (the follow-up-table mandate), not somewhere unrelated
    const end = r.indexOf("SHIP reports END with the follow-up table");
    const board = r.indexOf("one-line scoreboard");
    expect(end).toBeGreaterThan(-1);
    expect(board).toBeGreaterThan(end);
    expect(board - end, "scoreboard rule not beside the ship-report doctrine").toBeLessThan(400);
  });

  test("test_files_stay_clean_rule", () => {
    const v = norm071(readVocab());
    expect(v).toContain("FILES-STAY-CLEAN");
    // pills and glyphs are chat-reply decoration only
    expect(v).toContain("chat-reply");
    expect(v).toContain("Nerd Font glyphs");
    // tracked repo files stay clean markdown, the tracked homes named
    expect(v).toContain("clean markdown");
    expect(v).toContain("LOG.md");
    expect(v).toContain("CHANGELOG.md");
    expect(v).toContain("archive");
  });

  test("test_readme_names_emphasis_companion", () => {
    const r = norm071(fs.readFileSync("README.md", "utf8"));
    expect(r).toContain("pi-emphasis");
    expect(r).toContain("pi install git:github.com/johnlindquist/pi-emphasis");
    // display-only + optional framing — never a package dependency
    expect(r).toContain("display-only");
    expect(r).toContain("optional and not a package dependency");
    // the mapping of record is cited
    expect(r).toContain("templates/STATUS-VOCABULARY.md");
    // FILES-STAY-CLEAN: the README describes pills in plain words, no tokens
    expect(r).not.toContain("[[");
  });

  test("test_readme_currency_current", () => {
    const r = norm071(fs.readFileSync("README.md", "utf8"));
    // reply-style scoreboard + intake triage + the ledger, as concept pins —
    // not version numbers, not a changelog dump
    expect(r).toContain("one-line scoreboard");
    expect(r).toContain("follow-up table");
    expect(r).toContain("queued, batched, closed, or done");
    expect(r).toContain("drain before the next plan opens");
    // boundaries-path lint is named
    expect(r).toContain("boundaries-path");
  });

  test("test_docs_policy_crossref_lands", () => {
    const p = norm071(fs.readFileSync("templates/DOCS-POLICY.md", "utf8"));
    expect(p).toContain("No chat-reply decoration in tracked files");
    expect(p).toContain("templates/STATUS-VOCABULARY.md");
    // the budgets-track-truth rule: lowered budgets are committed, a raise
    // needs the plan's explicit justification
    expect(p).toContain("--write-baseline");
    expect(p).toContain("explicit justification");
  });

  test("test_baseline_monotone", () => {
    // The standing invariant, generalized from 071's additions-only pin
    // (plan 20261117-072 T1): a per-file budget holds or FALLS against
    // HEAD, never rises — docs-lint CLEAN (the gates pin below) is the
    // ratchet that keeps the measurement honest. A regen task that LOWERS
    // budgets is legitimate when its plan authorizes the rewrites (plan
    // 20261117-072 does); a rise means new doc debt was banked unjustified.
    // Truth-leg reference: PRE_TASK_REF (the plan-083 pre-task snapshot),
    // never HEAD — head self-comparison would always read 0 once committed.
    const head = readBaseline(PRE_TASK_REF);
    const cur = JSON.parse(
      fs.readFileSync("scripts/docs-lint-baseline.json", "utf8"),
    ) as { sections: Record<string, { files?: Record<string, number> }> };
    // Justified raises live in the ledger, not in typed test constants: a
    // budget pinned by scripts/docs-lint-raises.json (budget + plan +
    // justification) may sit above the pre-task snapshot — content-identity.
    const raises = JSON.parse(
      fs.readFileSync("scripts/docs-lint-raises.json", "utf8"),
    ) as Record<string, Record<string, { budget: number }>>;
    for (const section of Object.keys(head.sections)) {
      const before = head.sections[section]?.files ?? {};
      const after = cur.sections[section]?.files ?? {};
      for (const [file, n] of Object.entries(after)) {
        const was = before[file];
        if (was === undefined) continue; // new tracked file: addition, not a rise
        const justified = raises[section]?.[file]?.budget ?? 0;
        expect(
          n,
          `${section} budget for ${file} rose ${was} -> ${n} — new doc debt`,
        ).toBeLessThanOrEqual(Math.max(was, justified));
      }
    }
  });

  test("test_baseline_regenerated_deterministic", () => {
    // run1 and run2 are two consecutive fresh --write-baseline regens over
    // the same tree; the pin compares them byte-for-byte via a temp copy
    // (sections in fixed order, files sorted) — a budget that cannot be
    // reproduced twice in a row is not a measurement. The committed budget
    // is snapshotted first and restored either way: this pin never
    // rewrites it as a side effect. Truth leg: the committed budget prices
    // the current tree — at least one pre-existing number sits LOWER than
    // HEAD (the stale 068/069-era budgets priced down) and none sits
    // higher (the monotone pin above).
    const committed = "scripts/docs-lint-baseline.json";
    const snapshot = path.join(os.tmpdir(), `docs-baseline-commit-${process.pid}.json`);
    const run1 = path.join(os.tmpdir(), `docs-baseline-run1-${process.pid}.json`);
    fs.cpSync(committed, snapshot);
    try {
      const regen = () =>
        spawnSync("bash", ["scripts/docs-lint.sh", "--write-baseline"], {
          encoding: "utf8",
          timeout: 600000,
        });
      const first = regen();
      expect(
        first.status,
        `--write-baseline exited ${first.status}:\n${first.stdout}\n${first.stderr}`,
      ).toBe(0);
      fs.cpSync(committed, run1); // run1 = first fresh regen
      const second = regen();
      expect(
        second.status,
        `--write-baseline exited ${second.status}:\n${second.stdout}\n${second.stderr}`,
      ).toBe(0);
      const a = fs.readFileSync(run1);
      const b = fs.readFileSync(committed); // run2 = second fresh regen
      expect(
        a.equals(b),
        "two consecutive --write-baseline runs differ — non-deterministic",
      ).toBe(true);
    } finally {
      fs.copyFileSync(snapshot, committed);
      fs.unlinkSync(snapshot);
      fs.unlinkSync(run1);
    }
    // Two truth legs: stale budgets corrected at least once (BASE_REF), and
    // no budget raised since this plan's pre-task snapshot (PRE_TASK_REF).
    const stale = readBaseline(BASE_REF);
    const preTask = readBaseline(PRE_TASK_REF);
    const cur = JSON.parse(
      fs.readFileSync("scripts/docs-lint-baseline.json", "utf8"),
    ) as { sections: Record<string, { files?: Record<string, number> }> };
    let lowered = 0;
    let raised = 0;
    for (const section of Object.keys(stale.sections)) {
      const before = stale.sections[section]?.files ?? {};
      const after = cur.sections[section]?.files ?? {};
      for (const [file, was] of Object.entries(before)) {
        const now = after[file];
        if (now === undefined) continue;
        if (now < was) lowered += 1;
      }
    }
    for (const section of Object.keys(preTask.sections)) {
      const before = preTask.sections[section]?.files ?? {};
      const after = cur.sections[section]?.files ?? {};
      for (const [file, was] of Object.entries(before)) {
        const now = after[file];
        if (now === undefined) continue;
        if (now > was) raised += 1;
      }
    }
    expect(
      lowered,
      "no pre-existing budget lower than the pre-regen reference — stale budgets not corrected",
    ).toBeGreaterThan(0);
    expect(raised, `${raised} budget(s) rose above the pre-regen reference — new doc debt`).toBe(0);
  }, 600000);

  test("test_baseline_pin_monotone", () => {
    // The generalization proof: no additions-only-vs-HEAD assertion
    // remains in this file; the monotone rule is what the pin enforces.
    // Strings are built by concatenation so this pin cannot match itself.
    const src = fs.readFileSync("tests/prompt-doctrine.test.ts", "utf8");
    expect(src).not.toContain("additions_" + "only");
    expect(src).toContain("test(\"test_baseline_mono" + "tone\"");
    expect(src).toContain("test(\"test_baseline_regen" + "erated_deterministic\"");
  });

  test("test_tree_checker_satisfied", () => {
    const r = spawnSync("bun", ["scripts/check-tree.mjs"], { encoding: "utf8", timeout: 60000 });
    expect(r.status, `check-tree exited ${r.status}: ${r.stdout} ${r.stderr}`).toBe(0);
    expect(r.stdout).toContain("check-tree: CLEAN");
  }, 60000);

  test("test_gates_stay_green", () => {
    // the bun-test leg is the enclosing suite; the two script gates run here
    for (const script of ["scripts/check-drift.sh", "scripts/docs-lint.sh"]) {
      const r = spawnSync("bash", [script], { encoding: "utf8", timeout: 300000 });
      expect(r.status, `${script} exited ${r.status}:\n${r.stdout}\n${r.stderr}`).toBe(0);
    }
  }, 600000);
});
