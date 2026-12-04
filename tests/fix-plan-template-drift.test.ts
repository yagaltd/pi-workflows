import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import path from "node:path";
import { gateCommandsFor, lintPlan, parsePlan } from "../extensions/index.ts";
import { mergeInitGitignore } from "../scripts/init-extract.ts";

const ROOT = path.resolve(import.meta.dir, "..");
const read = (relativePath: string): string => {
  return readFileSync(path.join(ROOT, relativePath), "utf8");
};

const PLAN_SKILL = read("skills/plan/SKILL.md");
const CONTRACT_FORMAT = read("templates/CONTRACT-FORMAT.md");
const ARCHITECTURE = read("docs/architecture.md");
const IDEA_SKILL = read("skills/idea/SKILL.md");
const NEXT_PROMPT = read("prompts/next.md");
const AUTO_NEXT_PROMPT = read("prompts/auto-next.md");
const INIT_SKILL = read("skills/init/SKILL.md");

function sectionBetween(text: string, startMarker: string, endMarker: string, label: string): string {
  const startAt = text.indexOf(startMarker);
  expect(startAt, `${label} must contain ${startMarker}`).toBeGreaterThanOrEqual(0);
  const bodyStart = startAt + startMarker.length;
  const endAt = text.indexOf(endMarker, bodyStart);
  expect(endAt, `${label} must contain ${endMarker} after ${startMarker}`).toBeGreaterThanOrEqual(0);
  return text.slice(bodyStart, endAt);
}

function planTasksExample(): string {
  return sectionBetween(
    PLAN_SKILL,
    "## Tasks",
    "## Contracts (generated after approval)",
    "skills/plan/SKILL.md",
  );
}

function architecturePlanEntry(): string {
  const markerAt = ARCHITECTURE.indexOf("A plan entry:");
  const taskAt = ARCHITECTURE.indexOf("### TASK", markerAt >= 0 ? markerAt : 0);
  expect(taskAt, "docs/architecture.md must carry a plan-entry TASK example").toBeGreaterThanOrEqual(0);
  const fenceStart = ARCHITECTURE.lastIndexOf("```", taskAt);
  const fenceEnd = ARCHITECTURE.indexOf("```", taskAt);
  expect(fenceStart, "the plan-entry TASK example must be fenced").toBeGreaterThanOrEqual(0);
  expect(fenceEnd, "the plan-entry TASK fence must close").toBeGreaterThan(taskAt);
  return ARCHITECTURE.slice(fenceStart, fenceEnd + 3);
}

function exceptionSection(text: string, label: string): string {
  const heading = /^##\s+(?:\d+\.\s+)?Exceptions\b[^\n]*$/m.exec(text);
  expect(heading, `${label} must declare an Exceptions section`).not.toBeNull();
  const start = heading!.index + heading![0].length;
  const rest = text.slice(start);
  const nextHeading = /^##\s+/m.exec(rest);
  return rest.slice(0, nextHeading?.index ?? rest.length);
}

function remedyContext(section: string, blocker: string, label: string): string {
  const lines = section.split("\n");
  const lineAt = lines.findIndex((line) => line.includes(blocker));
  expect(lineAt, `${label} exception section must name ${blocker}`).toBeGreaterThanOrEqual(0);

  let start = lineAt;
  while (start > 0 && !/^\s*(?:[-*]\s|\d+\.\s)/.test(lines[start - 1])) start--;
  let end = lineAt + 1;
  while (
    end < lines.length
    && !/^\s*(?:[-*]\s|\d+\.\s)/.test(lines[end])
    && !/^##\s/.test(lines[end])
    && lines[end].trim() !== ""
    && !lines[end].includes("$@")
  ) end++;

  const block = lines.slice(start, end).join("\n");
  const nearby = lines.slice(Math.max(0, lineAt - 1), Math.min(lines.length, lineAt + 5)).join("\n");
  return `${block}\n${nearby}`;
}

const withPolicy = (task: ReturnType<typeof parsePlan>[number]) => ({
  ...task,
  model: "@model:standard",
  thinking: "medium",
  role: "worker",
});

test("test_documented_plan_template_dispatches", () => {
  const example = planTasksExample();
  const plan = `# Plan: documented template
> Plan ID: 20261202-001
> Status: APPROVED (fixture)

## Tasks
${example}
## Notes
`;

  expect(lintPlan(plan)).toEqual([]);
  const tasks = parsePlan(plan);
  expect(tasks.length).toBeGreaterThanOrEqual(1);

  const tddTask = tasks.find((task) => task.tdd === true);
  expect(tddTask, "the documented Tasks example must include a task with **tdd**: true").toBeDefined();
  const commands = gateCommandsFor(withPolicy(tddTask!));
  const gateLayer = "--layers lint,boundary,test,tdd-guard";
  expect(commands.some((command) => command.includes(gateLayer))).toBe(true);
  for (const task of tasks) expect(task.contractPath).toMatch(/task-\d+\.spec/);
});

test("test_canonical_plan_labels_across_docs", () => {
  const examples = [
    {
      label: "skills/plan/SKILL.md Tasks section",
      text: planTasksExample(),
    },
    {
      label: "templates/CONTRACT-FORMAT.md Plan TASK bullet grammar section",
      text: sectionBetween(
        CONTRACT_FORMAT,
        "## Plan TASK bullet grammar",
        "### Contract template",
        "templates/CONTRACT-FORMAT.md",
      ),
    },
    {
      label: "docs/architecture.md plan-entry example",
      text: architecturePlanEntry(),
    },
  ];

  for (const example of examples) {
    expect(example.text, `${example.label}: parenthesized Tier heading`).toMatch(
      /^###\s+TASK\s+\S+\s+\(Tier\s*[A-C][^)]*\)/m,
    );
    for (const label of ["**Depends On**", "**Wave**", "**Allowed**", "**tdd**"]) {
      expect(example.text, `${example.label}: missing ${label}`).toContain(label);
    }
    expect(example.text, `${example.label}: stale **Flags** label`).not.toContain("**Flags**");
    expect(example.text, `${example.label}: stale **Contract** bullet`).not.toContain("**Contract**:");
  }

  const tagList = /^-\s*bottleneck tags\b[^\n]*(?:\n[ \t]+[^\n]*)*/m.exec(IDEA_SKILL);
  expect(tagList, "skills/idea/SKILL.md must list bottleneck tags").not.toBeNull();
  const vocabulary = tagList![0];
  for (const emoji of ["🔴", "🟡", "🔵", "🟠", "⚪"]) {
    expect(vocabulary, `${emoji} must stay in the bare-emoji vocabulary`).toContain(emoji);
  }
  for (const decorated of [
    "🔴 BLOCKING",
    "🟡 RISKY",
    "🔵 TIME_CONSUMING",
    "🟠 VERIFICATION_HEAVY",
    "⚪ STANDARD",
  ]) {
    expect(vocabulary, `tag vocabulary must not decorate ${decorated}`).not.toContain(decorated);
  }
  expect(vocabulary, "tag words belong in prose, not the tag vocabulary").not.toMatch(
    /\b(?:BLOCKING|RISKY|TIME_CONSUMING|VERIFICATION_HEAVY|STANDARD)\b/,
  );
});

test("test_prompts_license_plan_lint_and_contract_at_head", () => {
  const promptSections = [
    { label: "prompts/next.md", text: exceptionSection(NEXT_PROMPT, "prompts/next.md") },
    { label: "prompts/auto-next.md", text: exceptionSection(AUTO_NEXT_PROMPT, "prompts/auto-next.md") },
  ];

  for (const prompt of promptSections) {
    for (const blocker of ["plan-lint", "contract-not-at-head"]) {
      const context = remedyContext(prompt.text, blocker, prompt.label);
      expect(context).toContain(blocker);
      expect(context, `${prompt.label}: ${blocker} needs a repair/fix remedy`).toMatch(
        /\b(?:repair|fix)(?:ed|es|ing)?\b/i,
      );
      expect(context.toLowerCase(), `${prompt.label}: ${blocker} remedy must commit the artifact`).toContain(
        "commit",
      );
    }
  }
});

test("test_init_gitignore_matches_contract_at_head", () => {
  expect(INIT_SKILL).not.toMatch(/gitignore it unless\s+the team/i);

  const merged = mergeInitGitignore(".workflows/*\n");
  for (const negation of [
    "!.workflows/plan.md",
    "!.workflows/specs/",
    "!.workflows/reviews/",
    "!.workflows/wip/",
  ]) {
    expect(merged, `generated .gitignore must track ${negation}`).toContain(negation);
  }
});

test("test_parser_remains_strict", () => {
  const preUpdatePlan = `# Plan: pre-update template
> Plan ID: 20261202-000
> Status: APPROVED (fixture)

## Tasks

### TASK 1: Scout <area>
- **Agent**: scout
- **Depends on**: none
- **Contract**: .workflows/specs/task-scout.spec
- **Bottleneck**: ⚪ STANDARD
- **Flags**: \`tdd:\`
- **Verify**: bun test
- **Status**: ⬜ PENDING
`;

  const parsed = parsePlan(preUpdatePlan);
  const findings = lintPlan(preUpdatePlan);
  expect(
    parsed.length === 0 || findings.some((finding) => finding.severity === "BLOCKING"),
    "a pre-update TASK shape must not dispatch silently",
  ).toBe(true);
  for (const task of parsed) {
    expect(task.tdd).toBe(false);
    expect(gateCommandsFor(withPolicy(task)).join("\n")).not.toContain("tdd-guard");
  }

  const canonicalPlan = `# Plan: strict parser guard
> Plan ID: 20261202-002
> Status: APPROVED (fixture)

## Tasks

### TASK 9 (Tier B, ⚪): Guard the gate
- **Status**: ⬜
- **Wave**: 1
- **Depends On**: none
- **tdd**: false
- **Allowed**: tests/fix-plan-template-drift.test.ts
- **Verify**: bun test tests/fix-plan-template-drift.test.ts
`;
  const [nonTddTask] = parsePlan(canonicalPlan);
  expect(nonTddTask).toBeDefined();
  expect(nonTddTask.tdd).toBe(false);
  expect(lintPlan(canonicalPlan)).toEqual([]);
  expect(gateCommandsFor(withPolicy(nonTddTask)).join("\n")).not.toContain("tdd-guard");
});
