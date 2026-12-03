import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";

// Follow-up item 3: pin the spec-format rules that made three contracts
// unbuildable. The template is the normative carrier — agent-spec lint only
// emits WARN counts, so its output cannot gate these rules.

const FORMAT = readFileSync("templates/CONTRACT-FORMAT.md", "utf8");

function pins(rule: string): void {
  expect(FORMAT.includes(rule), `CONTRACT-FORMAT must state: ${rule}`).toBe(true);
}

describe("CONTRACT-FORMAT — spec-format defect classes (follow-up item 3)", () => {
  test("front matter starts at byte 0", () => {
    pins("Front matter starts at byte 0");
    pins("no prose, blank line, or BOM before `spec: task`");
  });

  test("Allowed/Forbidden bullets carry one backticked path, no continuations", () => {
    pins("`one backticked path per bullet`");
    pins("no wrapped continuation lines");
    pins("comma-joined paths");
    pins("double-dash continuation bullet");
  });

  test("Forbidden exceptions are plain text because the first code span wins", () => {
    pins("state the exception in `plain text`");
    pins("first code span wins");
  });

  test("Test selectors must execute — a 0-execution pass is a FAIL", () => {
    pins("Every `Test:` selector must name a real executable check");
    pins("A 0-execution pass is a FAIL");
  });

  test("guard findings are scoped to the owning spec via per-spec staging", () => {
    pins("stages one spec per temp directory");
    pins("sibling-spec findings are rejected");
    pins("`prompts/verify.md`");
  });
});
