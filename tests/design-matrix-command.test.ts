import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import { buildTable, parseFrontmatter, readPrompts } from "../scripts/gen-docs.mjs";

// Plan 20261128-084 TASK 1 — /design-matrix command, skill, and artifact format.
// Contract: .workflows/specs/task-1.spec
// RED-first contract: the prompt, skill, and template do not exist yet.

const ROOT = path.resolve(import.meta.dir, "..");
const PROMPT = path.join(ROOT, "prompts", "design-matrix.md");
const SKILL = path.join(ROOT, "skills", "design-matrix", "SKILL.md");
const FORMAT = path.join(ROOT, "templates", "DESIGN-MATRIX-FORMAT.md");

function readOrEmpty(file: string): string {
  return fs.existsSync(file) ? fs.readFileSync(file, "utf8") : "";
}

function bodyAfterFrontmatter(text: string): string {
  const match = /^---\r?\n[\s\S]*?\r?\n---\r?\n?/.exec(text);
  return match ? text.slice(match[0].length) : text;
}

// A "field" is a heading or a list-labelled placeholder in the format template.
function fieldLabels(text: string): string[] {
  return text
    .split(/\r?\n/)
    .filter((line) => /^\s*(?:#{1,6}\s+|[-*]\s+)/.test(line))
    .map((line) => line.replace(/^\s*(?:#{1,6}\s+|[-*]\s+(?:\*\*)?)/, "").trim())
    .filter(Boolean);
}

function hasField(text: string, pattern: RegExp): boolean {
  return fieldLabels(text).some((label) => pattern.test(label));
}

function mentionedNearNegation(text: string, token: string): boolean {
  const negation = /\b(never|no|not|must not|do not|does not|without|avoid)\b/i;
  for (const match of text.matchAll(new RegExp(`\\b${token}\\b`, "gi"))) {
    const at = match.index ?? 0;
    const around = text.slice(Math.max(0, at - 140), at + 140);
    if (negation.test(around)) return true;
  }
  return false;
}

function hasMutationInstruction(text: string): boolean {
  const instruction =
    /\b(set|change|update|mutate|write|flip|assign|mark)\b[^.\n]{0,60}\b(status|verdict|gate|plan)\b/i;
  return text.split(/\r?\n/).some((line) => {
    const match = instruction.exec(line);
    if (!match) return false;
    const before = line.slice(0, match.index ?? 0);
    return !/\b(never|no|not|must not|do not|does not|without|avoid)\b/i.test(before);
  });
}

describe("design-matrix command, skill, and format (plan 20261128-084 TASK 1)", () => {
  test("test_design_matrix_command_frontmatter", () => {
    expect(fs.existsSync(PROMPT), `missing ${PROMPT}`).toBe(true);
    const prompt = readOrEmpty(PROMPT);
    const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(prompt)?.[1] ?? "";

    expect(frontmatter, "command must open with frontmatter").not.toBe("");
    expect(frontmatter.match(/^description:\s*.+$/gm) ?? [], "exactly one description line").toHaveLength(1);
    const fm = parseFrontmatter(prompt);
    expect(Object.keys(fm).sort(), "frontmatter must be a single description line").toEqual([
      "description",
    ]);
    expect(typeof fm.description).toBe("string");
    expect(fm.description.length, "description must not be empty").toBeGreaterThan(0);
    expect(fm.hidden, "command must be discoverable, not hidden").not.toBe(true);
    expect(frontmatter, "no hidden marker in frontmatter").not.toMatch(/^hidden:/m);

    // The same entrypoint scripts/gen-docs.mjs uses for the README table must
    // discover the command and emit a non-empty row for it.
    const rows = buildTable(readPrompts(path.join(ROOT, "prompts")));
    const row = rows.find((candidate) => candidate.startsWith("| `/design-matrix` |"));
    expect(row, "generated README command table must include /design-matrix").toBeDefined();
    expect(row).toContain(`| ${fm.description} |`);
  });

  test("test_design_matrix_skill_authority", () => {
    expect(fs.existsSync(PROMPT), `missing ${PROMPT}`).toBe(true);
    expect(fs.existsSync(SKILL), `missing ${SKILL}`).toBe(true);
    const prompt = bodyAfterFrontmatter(readOrEmpty(PROMPT));
    const skill = readOrEmpty(SKILL);

    // Thin command: it hands off to the skill and does not own the workflow.
    expect(prompt, "prompt must name the design-matrix skill").toMatch(/design-matrix/i);
    expect(prompt, "prompt must point at SKILL.md").toMatch(/SKILL\.md/i);
    expect(prompt, "prompt must instruct loading the skill").toMatch(/\bskill\b/i);
    expect(prompt, "prompt must not duplicate the skill's artifact path").not.toMatch(
      /\.workflows\/docs\/design-matrix\//,
    );

    // The skill owns FR/DP extraction, the artifact path, and the write step.
    expect(skill, "skill must define FR extraction").toMatch(/\bFR\b|functional requirement/i);
    expect(skill, "skill must define DP extraction").toMatch(/\bDP\b|design parameter/i);
    for (const source of [/\brepo(sitory)?\b/i, /\bdocs?\b|\bdocumentation\b/i, /\btests?\b/i]) {
      expect(skill, `skill must extract from ${source}`).toMatch(source);
    }
    expect(skill, "skill must define the artifact directory").toMatch(
      /\.workflows\/docs\/design-matrix\//,
    );
    expect(skill, "artifact path must include the slug placeholder").toMatch(/<slug>|slug/i);
    expect(skill, "skill must write from the format template").toMatch(
      /DESIGN-MATRIX-FORMAT\.md|format template/i,
    );

    // Advisory status: the skill rules out every gating mutation surface.
    expect(skill, "skill must state advisory-only status").toMatch(/\badvisory\b/i);
    for (const token of ["status", "verdict", "gate", "plan"]) {
      expect(
        mentionedNearNegation(skill, token),
        `skill must rule out ${token} mutation`,
      ).toBe(true);
    }

    // Declared order is preserved; classification must never be permuted.
    expect(skill, "skill must pin the declared FR/DP order").toMatch(/declared order/i);
    expect(skill, "skill must forbid silent permutation").toMatch(
      /preserv\w*|no silent|never permut\w*|never reorder|do not (reorder|permute|sort)/i,
    );
  });

  test("test_design_matrix_format_template", () => {
    expect(fs.existsSync(FORMAT), `missing ${FORMAT}`).toBe(true);
    const format = readOrEmpty(FORMAT);

    // Artifact fields: FR list, DP list, matrix rows, order, class, findings.
    expect(hasField(format, /\bFR\b|functional requirement/i), "missing FR list field").toBe(true);
    expect(hasField(format, /\bDP\b|design parameter/i), "missing DP list field").toBe(true);
    expect(format, "FR entries must be listed").toMatch(/^\s*[-*]\s+[^\n]*\bFR\b/im);
    expect(format, "DP entries must be listed").toMatch(/^\s*[-*]\s+[^\n]*\bDP\b/im);

    const tableLines = format
      .split(/\r?\n/)
      .filter((line) => /^\s*\|.*\|\s*$/.test(line));
    expect(tableLines.length, "matrix needs header, separator, and FR rows").toBeGreaterThanOrEqual(
      3,
    );
    expect(tableLines.join("\n"), "matrix columns must be DP-labelled").toMatch(/\bDP\b/i);
    expect(tableLines.join("\n"), "matrix rows must be FR-labelled").toMatch(/\bFR\b/i);

    expect(hasField(format, /declared order/i), "missing declared-order field").toBe(true);
    expect(hasField(format, /classification/i), "missing classification field").toBe(true);
    for (const shape of ["diagonal", "lower", "upper", "coupled"]) {
      expect(format, `classification must offer ${shape}`).toMatch(new RegExp(shape, "i"));
    }
    expect(hasField(format, /findings?/i), "missing findings field").toBe(true);
    expect(format, "artifact must state its advisory status").toMatch(/\badvisory\b/i);

    // No template field may invite status/verdict/gate/plan mutation.
    for (const label of fieldLabels(format)) {
      expect(label, `template field invites mutation: ${label}`).not.toMatch(
        /^(?:status|verdict|gate|approval|approve|decision|mutation)\b/i,
      );
    }
    expect(hasMutationInstruction(format), "template must not instruct a status/verdict mutation").toBe(
      false,
    );
  });
});
