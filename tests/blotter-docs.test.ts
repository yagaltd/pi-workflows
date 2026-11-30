/**
 * Plan 20261130-087 TASK 2 — docs + DEC-010.
 *
 * RED-for-new-selectors is the success signal for this tester wave: the four
 * selectors below pin the contract's completion scenarios. This file reads
 * docs and decision records only — it changes no doc, decision, baseline or
 * config, and never invokes Blotter.
 *
 * Run: mise exec -- bun test tests/blotter-docs.test.ts
 */

import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel: string): string => fs.readFileSync(path.join(ROOT, rel), "utf8");

// A "no gate" claim may be worded as no/not/never + gate ("no CI, SHIP or
// verdict gate depends on it"); a bare `(gate: ...)` citation does not satisfy
// it — same rule as tests/ephyra-docs.test.ts.
const NO_GATE = /\b(?:no|not|never)\b[^.\n]{0,120}\bgates?\b/i;
// The decision record words the same boundary as a dependency ("no CI, SHIP
// or verdict dependency"); accept gate or dependency wording, never both
// required.
const NO_GATE_OR_DEPENDENCY =
  /\b(?:no|not|never)\b[^.\n]{0,120}\b(?:gates?|dependenc)/i;

function sectionContaining(text: string, pattern: RegExp): string {
  const at = text.search(pattern);
  if (at < 0) return "";
  const start = text.lastIndexOf("\n#", at);
  const end = text.indexOf("\n#", at + 1);
  return text.slice(start < 0 ? 0 : start + 1, end < 0 ? text.length : end + 1);
}

// Canon rules are numbered list items ("14. ..."), not headings: isolate the
// one numbered rule whose body names the tool.
function numberedRuleContaining(text: string, pattern: RegExp): string {
  const at = text.search(pattern);
  if (at < 0) return "";
  const starts = [...text.matchAll(/^\d+\.\s/gm)].map((m) => m.index ?? -1);
  const ruleStart = [...starts].filter((s) => s <= at).pop() ?? -1;
  if (ruleStart < 0) return "";
  const nextStart = starts.find((s) => s > ruleStart) ?? text.length;
  return text.slice(ruleStart, nextStart);
}

describe("blotter docs + decision record — contract scenarios (plan 20261130-087 TASK 2)", () => {
  test("test_readme_names_blottor_ledger", () => {
    const readme = read("README.md");
    const at = readme.search(/\boptional tools\b/i);
    expect(at).toBeGreaterThan(-1);
    const paraEnd = readme.indexOf("\n\n", at);
    const paragraph = readme.slice(at, paraEnd === -1 ? readme.length : paraEnd);

    // The optional-tools statement names Blotter as an advisory friction
    // ledger — a documented surface, not a required install.
    expect(paragraph).toMatch(/\bblotter\b/i);
    expect(paragraph).toMatch(/\badvisory\b/i);
    expect(paragraph).toMatch(/\bfriction\b/i);
    expect(paragraph).toMatch(/\bledger\b/i);

    // Absence degrades with a note, never a broken install or a gate.
    expect(paragraph).toMatch(/\bdegrad/i);
    expect(paragraph).toMatch(/\bnote\b/i);
    expect(paragraph).toMatch(/\b(?:absent|missing|not installed|unavailable)\b/i);
  });

  test("test_architecture_defines_blottor_boundary", () => {
    const architecture = read("docs/architecture.md");
    const section =
      sectionContaining(architecture, /advisory capture/i) ||
      sectionContaining(architecture, /\bblotter\b/i);
    expect(section).not.toBe("");

    // The advisory-capture surface names the pen block and the private root
    // ledger.
    expect(section).toMatch(/\bpen block\b/i);
    expect(section).toMatch(/\bprivate\b/i);
    expect(section).toMatch(/\broot\b/i);
    expect(section).toMatch(/\bledger\b/i);

    // Review commands are read-only.
    expect(section).toMatch(/\bread[\s-]?only\b/i);

    // No CI, SHIP or verdict gate depends on it.
    expect(section).toMatch(/\bCI\b/i);
    expect(section).toMatch(/\bSHIP\b/i);
    expect(section).toMatch(/\bverdict\b/i);
    expect(section).toMatch(NO_GATE);

    // `promote` requires explicit approval — promotion is never implied.
    expect(section).toMatch(/\bpromot/i);
    expect(section).toMatch(/\bexplicit\b/i);
    expect(section).toMatch(/\bapprov/i);
  });

  test("test_canon_records_blottor_rule", () => {
    const canon = read("docs/canon.md");
    const at = canon.search(/\bblotter\b/i);
    expect(at).toBeGreaterThan(-1);

    // The rule naming Blotter is rule 14 in the numbered rules list.
    const rule = numberedRuleContaining(canon, /\bblotter\b/i);
    expect(rule).not.toBe("");
    expect(rule).toMatch(/^14\./);

    // It records the advisory boundary: capture, never a gate.
    expect(rule).toMatch(/\badvisory\b/i);
    expect(rule).toMatch(NO_GATE);
  });

  test("test_decision_010_recorded", () => {
    const decisions = path.join(ROOT, ".workflows", "decisions");
    const recordPath = path.join(decisions, "DEC-010.md");
    expect(fs.existsSync(recordPath)).toBe(true);
    const record = fs.readFileSync(recordPath, "utf8");

    // Generated record shape: active, decided by this plan.
    expect(record).toMatch(/^# DEC-010:/m);
    expect(record).toMatch(/^> Status: active\s*$/m);
    expect(record).toMatch(/^> Decided-by: 20261130-087\s*$/m);

    const ruleAt = record.search(/^Rule:/m);
    expect(ruleAt).toBeGreaterThan(-1);
    const rule = record.slice(ruleAt);

    // The standing rule pins the boundary: advisory capture in a private
    // ledger, no CI/SHIP/verdict dependency, promote needs explicit approval.
    expect(rule).toMatch(/advisory capture/i);
    expect(rule).toMatch(/\bprivate\b/i);
    expect(rule).toMatch(/\bledger\b/i);
    expect(rule).toMatch(/\bCI\b/i);
    expect(rule).toMatch(/\bSHIP\b/i);
    expect(rule).toMatch(/\bverdict\b/i);
    expect(rule).toMatch(NO_GATE_OR_DEPENDENCY);
    expect(rule).toMatch(/\bpromot/i);
    expect(rule).toMatch(/\bexplicit\b/i);
    expect(rule).toMatch(/\bapprov/i);

    // INDEX is regenerated by scripts/decisions.mjs, never hand-edited.
    const index = fs.readFileSync(path.join(decisions, "INDEX.md"), "utf8");
    expect(index).toMatch(
      /^- \*\*DEC-010\*\*[^\n]*— active · decided-by `20261130-087`/m,
    );
  });
});
