import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { renderDiagram } from "../scripts/open-diagram-render.mjs";

/* Plan 20261201-088 TASK 1 (tester Wave A) — portable-paths contract.
 * Four selectors pin the scrub end state: the renderer CLI default derives
 * from homedir()/env rather than a personal literal, both hard-coded scripts
 * carry no absolute home path, no tracked file holds one (with the eval
 * packs' structural pins riding the same scan), and this file pins those
 * selectors itself. The scrub lands in the worker wave, so RED on the path
 * selectors is the expected first state. */

const ROOT = path.resolve(import.meta.dir, "..");
/** Absolute personal home path — the user name is the only variable part. */
const HOME_PATH = /\/home\/[A-Za-z0-9._-]+/;
// Slashless form: a bare `home/<user>` token evades the leading-slash oracle.
const HOME_BARE = /(^|[^A-Za-z0-9._-])home\/[A-Za-z0-9._-]+/;
const CLI_SUFFIX = path.join(".local", "share", "open-diagram", "venv", "bin", "open-diagram");
const RENDER_SCRIPT = "scripts/open-diagram-render.mjs";
const BENCH_SCRIPT = "scripts/bench-worktree-backend.sh";
const SELECTORS = [
  "test_opendiagram_cli_resolution_portable",
  "test_scripts_no_personal_path",
  "test_tracked_tree_has_no_home_path",
  "test_portable_paths_test_file_pins",
];

const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), "utf8");

/** Every tracked file path (repo-relative) from `git ls-files -z`. */
function trackedFiles(): string[] {
  const run = spawnSync("git", ["ls-files", "-z"], { cwd: ROOT, encoding: "utf8" });
  if (run.status !== 0) throw new Error(`git ls-files failed: ${run.stderr}`);
  const files = run.stdout.split("\0").filter(Boolean);
  // an empty or truncated list must never read as a clean scan
  expect(files.length).toBeGreaterThan(100);
  return files;
}

/** Tracked files whose contents hold an absolute personal home path. */
function personalPathOffenders(files: string[]): string[] {
  return files.filter((rel) => {
    try {
      const s = read(rel);
      return HOME_PATH.test(s) || HOME_BARE.test(s);
    } catch {
      return false; // deleted-but-tracked carries no content to scan
    }
  });
}

describe("portable paths + full-tree scrub (plan 20261201-088 TASK 1)", () => {
  test("test_opendiagram_cli_resolution_portable", async () => {
    // The default is derived at runtime — no personal literal in the source.
    expect(HOME_PATH.test(read(RENDER_SCRIPT))).toBe(false);

    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "portable-cli-"));
    const specPath = path.join(dir, "plan.json");
    const out = path.join(dir, "picture");
    fs.writeFileSync(specPath, JSON.stringify({ title: "Portable path pin" }));
    const calls: string[][] = [];
    const run = async (args: string[]) => {
      const base = args[args.indexOf("-o") + 1];
      calls.push(args);
      fs.writeFileSync(`${base}.svg`, "<svg />");
      fs.writeFileSync(`${base}.png`, "PNG");
      return {
        status: 0,
        stdout: `wrote ${base}.svg, ${base}.png: 640 x 240 px; smallest text 12 px; 0 layout problem(s)\n`,
        stderr: "",
      };
    };
    const previous = process.env.OPEN_DIAGRAM_CLI;
    try {
      // unset OPEN_DIAGRAM_CLI → homedir() + the documented suffix
      delete process.env.OPEN_DIAGRAM_CLI;
      await renderDiagram({ spec: { path: specPath, title: "Portable path pin" }, out, run });
      expect(calls[0][0]).toBe(path.join(os.homedir(), CLI_SUFFIX));

      // OPEN_DIAGRAM_CLI set → it overrides the derived default
      const override = path.join(dir, "open-diagram-override");
      process.env.OPEN_DIAGRAM_CLI = override;
      await renderDiagram({ spec: { path: specPath, title: "Portable path pin" }, out, run });
      expect(calls[1][0]).toBe(override);
    } finally {
      if (previous === undefined) delete process.env.OPEN_DIAGRAM_CLI;
      else process.env.OPEN_DIAGRAM_CLI = previous;
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  test("test_scripts_no_personal_path", () => {
    const render = read(RENDER_SCRIPT);
    const bench = read(BENCH_SCRIPT);
    expect(HOME_PATH.test(render)).toBe(false);
    expect(HOME_PATH.test(bench)).toBe(false);
    // renderer keeps env-first resolution; backend keeps the LAYERFS override
    expect(render).toContain("process.env.OPEN_DIAGRAM_CLI");
    expect(bench).toMatch(/LAYERFS_CHECKOUT="\$\{LAYERFS_CHECKOUT:-[^"]+\}"/);
  });

  test("test_tracked_tree_has_no_home_path", () => {
    expect(personalPathOffenders(trackedFiles())).toEqual([]);

    // the five eval packs keep their structural pins through the scrub
    const packDir = path.join(ROOT, "fixtures", "evals", "packs");
    const packs = fs.readdirSync(packDir).filter((f) => f.endsWith(".json")).sort();
    expect(packs).toEqual([
      "boundary-violation-attempt.json",
      "budget-blowout.json",
      "docs-task.json",
      "research-task.json",
      "tdd-task.json",
    ]);
    const texts = new Map<string, string>();
    for (const file of packs) {
      const pack = JSON.parse(fs.readFileSync(path.join(packDir, file), "utf8"));
      expect(typeof pack.packText).toBe("string");
      expect(pack.packText.length).toBeGreaterThan(200);
      texts.set(file, pack.packText);
    }
    // `## Boundaries` is missing only from the boundary-violation fixture
    for (const file of packs.filter((f) => f !== "boundary-violation-attempt.json")) {
      expect(texts.get(file)).toContain("## Boundaries");
    }
    // tool-call budget strings are missing only from the budget-blowout fixture
    for (const file of packs.filter((f) => f !== "budget-blowout.json")) {
      expect(/\d+ tool calls/.test(texts.get(file)!)).toBe(true);
    }
  });

  test("test_portable_paths_test_file_pins", () => {
    const self = read("tests/portable-paths.test.ts");
    for (const selector of SELECTORS) expect(self).toContain(selector);
    expect(HOME_PATH.test(self)).toBe(false);
    // no tracked test file pins a personal path literal
    const testFiles = trackedFiles().filter((f) => /^tests\/.*\.test\.ts$/.test(f));
    expect(testFiles.length).toBeGreaterThan(10);
    expect(personalPathOffenders(testFiles)).toEqual([]);
  });
});
