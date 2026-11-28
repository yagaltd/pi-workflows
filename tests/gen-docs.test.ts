import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { buildSection, buildTable, main, parseFrontmatter, readCommands, readPrompts } from "../scripts/gen-docs.mjs";

const ROOT = path.resolve(import.meta.dir, "..");
const MARK_START = "<!-- generated:commands:start -->";
const MARK_END = "<!-- generated:commands:end -->";

function tmpRepo() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "gen-docs-"));
  fs.mkdirSync(path.join(root, "prompts"));
  const prompt = (name, desc, extra = "") =>
    fs.writeFileSync(path.join(root, "prompts", name), `---\ndescription: "${desc}"\n${extra}---\n\nbody\n`);
  prompt("alpha.md", "Alpha — first command");
  prompt("beta.md", "Beta — second command");
  prompt("hidden.md", "Hidden — should not appear", "hidden: true\n");
  fs.writeFileSync(
    path.join(root, "README.md"),
    `# README\n\n## Commands\n\n${MARK_START}\nold table\n${MARK_END}\n\nTail text.\n`,
  );
  return root;
}

describe("gen-docs (plan 20261104-060 T2)", () => {
  test("parseFrontmatter extracts description and hidden", () => {
    const fm = parseFrontmatter("---\ndescription: \"Hi there\"\nhidden: true\n---\nbody");
    expect(fm.description).toBe("Hi there");
    expect(fm.hidden).toBe(true);
    expect(parseFrontmatter("no frontmatter").description).toBeUndefined();
  });

  test("buildTable renders sorted command rows, skipping hidden prompts", () => {
    const rows = buildTable([
      { name: "beta", description: "Beta — second" },
      { name: "alpha", description: "Alpha — first" },
      { name: "hidden", description: "nope", hidden: true },
    ]);
    expect(rows).toEqual([
      "| Command | What it does |",
      "|---|---|",
      "| `/alpha` | Alpha — first |",
      "| `/beta` | Beta — second |",
    ]);
  });

  test("regeneration is idempotent and preserves text outside markers", () => {
    const root = tmpRepo();
    expect(main(["--root", root])).toBe(0);
    const once = fs.readFileSync(path.join(root, "README.md"), "utf8");
    expect(once).toContain("## Commands");
    expect(once).toContain("| `/alpha` | Alpha — first command |");
    expect(once).not.toContain("old table");
    expect(once.trim().endsWith("Tail text.")).toBe(true);
    expect(main(["--root", root])).toBe(0);
    expect(fs.readFileSync(path.join(root, "README.md"), "utf8")).toBe(once);
  });

  test("--check exits 1 when the section drifts, 0 when in sync", () => {
    const root = tmpRepo();
    main(["--root", root]);
    expect(main(["--root", root, "--check"])).toBe(0);
    const readme = path.join(root, "README.md");
    fs.writeFileSync(readme, fs.readFileSync(readme, "utf8").replace("Alpha", "ALPHA-DRIFT"));
    expect(main(["--root", root, "--check"])).toBe(1);
  });

  test("markers survive regeneration (start and end both present)", () => {
    const root = tmpRepo();
    main(["--root", root]);
    const readme = fs.readFileSync(path.join(root, "README.md"), "utf8");
    expect(readme).toContain(MARK_START);
    expect(readme).toContain(MARK_END);
    expect(readme.indexOf(MARK_START)).toBeLessThan(readme.indexOf(MARK_END));
    // readCommands finds the marker-delimited block
    expect(readCommands(readme)).toContain("/alpha");
  });

  test("test_release_generated_docs_clean", () => {
    const readme = fs.readFileSync(path.join(ROOT, "README.md"), "utf8");
    const generated = readCommands(readme);
    expect(generated).toBe(buildSection(readPrompts(path.join(ROOT, "prompts"))));

    const rows = [...(generated ?? "").matchAll(/^\| `\/([a-z-]+)` \|/gm)].map((m) => m[1]);
    expect(rows.length).toBeGreaterThan(10);
    for (const name of rows) {
      expect(fs.existsSync(path.join(ROOT, "prompts", `${name}.md`))).toBe(true);
    }

    const prose = readme.replace(generated ?? "", "");
    for (const token of ["Done", "Decision", "Pending", "Failed", "Unverified"]) {
      expect(prose).toContain(token);
    }
    expect(prose).toContain("templates/STATUS-VOCABULARY.md");
    for (const fragment of [
      "decideOutputPolicy",
      "canonical prose",
      ">=3",
      ">=4",
      ">=2",
      "fix loop",
      "state machine",
      "alt text",
      "generated view",
      "mise run output-policy",
      "mise run open-diagram-render",
      "bash scripts/wf.sh output-policy",
      "bash scripts/wf.sh open-diagram-render",
    ]) {
      expect(prose.toLowerCase(), `README prose missing: ${fragment}`).toContain(fragment.toLowerCase());
    }

    const architecture = fs.readFileSync(path.join(ROOT, "docs", "architecture.md"), "utf8").replace(/\s+/g, " ");
    const flow = ["decideOutputPolicy", "format-chooser.mjs", "/status", "closeout.mjs", "TUI renderer"];
    let cursor = -1;
    for (const fragment of flow) {
      const at = architecture.indexOf(fragment, cursor + 1);
      expect(at, `architecture flow missing or out of order: ${fragment}`).toBeGreaterThan(cursor);
      cursor = at;
    }
    for (const statement of [
      "no new judge call",
      "no new TypeLLM path",
      "no change to dispatched-verdict semantics",
      "fix loop",
      "state machine",
      "alt text",
    ]) {
      expect(architecture, `architecture missing: ${statement}`).toContain(statement);
    }
  });
});

// Plan 20261128-084 TASK 3 — docs + optional integration.
// Contract: .workflows/specs/task-3.spec
// RED-first: TASK 1 landed the generated row; TASK 3 owns the prose pointer
// that makes the command discoverable outside the generated table.
describe("design-matrix docs — generated command table (plan 20261128-084 TASK 3)", () => {
  test("test_commands_table_includes_design_matrix", () => {
    const readme = fs.readFileSync(path.join(ROOT, "README.md"), "utf8");
    const promptFile = path.join(ROOT, "prompts", "design-matrix.md");
    expect(fs.existsSync(promptFile), "missing prompts/design-matrix.md").toBe(true);
    const description = parseFrontmatter(fs.readFileSync(promptFile, "utf8")).description;
    expect(typeof description, "design-matrix prompt needs a description").toBe("string");
    expect((description as string).length, "description must be non-empty").toBeGreaterThan(0);

    const expected = buildSection(readPrompts(path.join(ROOT, "prompts")));
    const actual = readCommands(readme);
    expect(actual, "README generated table markers are missing").not.toBeNull();
    expect(actual, "generated table must be byte-stable against prompts/*.md").toBe(expected);
    expect(main(["--root", ROOT, "--check"]), "gen-docs --check must stay clean").toBe(0);

    const row = `| \`/design-matrix\` | ${description} |`;
    expect(expected.split("\n"), "generated table lacks the /design-matrix row").toContain(row);
    expect(actual!.split("\n"), "README table lacks the /design-matrix row").toContain(row);

    // Outside the markers is hand-written prose (TASK 3), not generated output.
    const prose = readme.replace(actual!, "");
    expect(
      /`\/design-matrix`/.test(prose),
      "README prose outside the generated table must point to /design-matrix",
    ).toBe(true);
  });
});

// Plan 20261128-085 TASK 3 — the benchmark is a mise task, not a slash
// command. Pin the generated prose/table split and the shipped wiring from
// the sources of truth, without restating the harness implementation.
describe("generated command + mise wiring — workflow-loop benchmark (plan 20261128-085 TASK 3)", () => {
  test("test_gen_docs_and_mise_wiring", () => {
    const bench = "bench-workflow-loop";
    const read = (relative: string) => fs.readFileSync(path.join(ROOT, relative), "utf8");

    const readme = read("README.md");
    const generated = readCommands(readme);
    expect(generated, "README generated markers are missing").not.toBeNull();
    expect(generated, "generated table must match prompts/*.md").toBe(
      buildSection(readPrompts(path.join(ROOT, "prompts"))),
    );
    expect(main(["--root", ROOT, "--check"]), "gen-docs --check must stay clean").toBe(0);
    expect(generated, "no phantom slash command for a mise task").not.toContain(
      `/${bench}`,
    );
    expect(
      fs.existsSync(path.join(ROOT, "prompts", `${bench}.md`)),
      "the benchmark must not be registered as a prompt",
    ).toBe(false);

    const prose = readme.replace(generated!, "");
    expect(prose, "README prose must point at the mise task").toContain(
      `mise run ${bench}`,
    );
    const policy = read("templates/DOCS-POLICY.md").toLowerCase();
    expect(policy, "docs policy must record the benchmark command").toContain(bench);
    expect(policy, "docs policy must name the generated table source").toContain(
      "gen-docs",
    );
    expect(policy, "docs policy must name the mise task inventory").toContain(
      ".mise/tasks",
    );
    expect(policy, "docs policy must describe generation, not hand-editing").toMatch(
      /generated/i,
    );

    const tasks = fs.readdirSync(path.join(ROOT, ".mise", "tasks"));
    expect(tasks, "mise task inventory must contain the benchmark").toContain(bench);
    const task = read(path.join(".mise", "tasks", bench));
    expect(task.startsWith("#!/usr/bin/env bash\n")).toBe(true);
    expect(task).toContain("set -euo pipefail");
    expect(task).toMatch(/^#MISE description="[^"]+"$/m);
    expect(task).toMatch(
      new RegExp(`^# Usage: mise run ${bench}(?: -- <args\\.\\.\\.>)?$`, "m"),
    );
    expect(task, "mise task must delegate to the shared launcher").toContain(
      `./scripts/wf.sh ${bench} "$@"`,
    );

    const launcher = read("scripts/wf.sh");
    expect(launcher, "wf.sh must dispatch the benchmark script").toMatch(
      new RegExp(`\\b${bench}\\s+scripts/${bench}\\.ts`),
    );
    expect(fs.existsSync(path.join(ROOT, "scripts", `${bench}.ts`))).toBe(true);
    expect(
      fs.existsSync(path.join(ROOT, "tests", `${bench}.test.ts`)),
      "the documented command must have hermetic tests",
    ).toBe(true);
  });
});
