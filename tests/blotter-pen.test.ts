/**
 * Plan 20261130-087 TASK 1 — Blotter pen block + ledger ignores.
 *
 * RED-for-new-selectors is the success signal for this tester wave: these
 * assertions pin the contract's four completion scenarios; no AGENTS.md,
 * .gitignore, .workflows/tree.json, or production file is written here.
 *
 * Contract: .workflows/specs/task-1.spec
 * Run: bun test tests/blotter-pen.test.ts
 */

import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (rel: string): string => fs.readFileSync(path.join(ROOT, rel), "utf8");

/** Body of a markdown section: the `## <title>` line up to the next heading. */
function markdownSection(md: string, title: string): string {
  const heading = new RegExp(`^##\\s+${title}\\b`);
  const lines = md.split(/\r?\n/);
  const start = lines.findIndex((line) => heading.test(line));
  if (start === -1) return "";
  const body: string[] = [];
  for (let i = start + 1; i < lines.length; i++) {
    if (/^#{1,6}\s/.test(lines[i]!)) break;
    body.push(lines[i]!);
  }
  return body.join("\n");
}

/** Text within `radius` chars of the first `pattern` hit ("" when absent). */
function windowAround(text: string, pattern: RegExp, radius = 200): string {
  const match = pattern.exec(text);
  if (!match) return "";
  const at = match.index;
  return text.slice(Math.max(0, at - radius), at + match[0].length + radius);
}

/** Line count the way `wc -l` (and agents-lint) counts it, plus a final
 * unterminated line. */
function lineCount(text: string): number {
  const body = text.endsWith("\n") ? text.slice(0, -1) : text;
  return body.length === 0 ? 0 : body.split("\n").length;
}

function collectFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  const found: string[] = [];
  const walk = (current: string): void => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile()) found.push(full);
    }
  };
  walk(dir);
  return found;
}

// An install command: a package manager followed by install/add/i/get, a
// pipe-to-shell fetch, or a blotter install/setup. A bare `blotter add`
// ledger citation names the subcommand, not an installer, and never matches.
const INSTALL_CMD =
  /(?:^|[\s;|&(`])(?:npm|pnpm|yarn|npx|bunx?|node|mise|cargo|pipx?|uv)\s+(?:install|add|i|get)\b|(?:curl|wget)[^\n]*\|\s*(?:ba|z)?sh\b|(?:^|\s)blotter\s+(?:install|setup|init)\b|\binstall\s+(?:the\s+)?blotter\b/i;

describe("blotter pen block + ledger ignores — contract scenarios (plan 20261130-087 TASK 1)", () => {
  test("test_blottor_pen_block_content", () => {
    // Given AGENTS.md is present
    expect(fs.existsSync(path.join(ROOT, "AGENTS.md"))).toBe(true);
    const agents = read("AGENTS.md");

    // Then: it contains a `## Blotter` heading
    expect(agents).toMatch(/^## Blotter[ \t]*$/m);

    const section = markdownSection(agents, "Blotter");
    // And it names `blotter add` with a tag and impact
    expect(section).toMatch(/\bblotter\s+add\b/i);
    const add = windowAround(section, /\bblotter\s+add\b/i);
    expect(add).toMatch(/\btag\b/i);
    expect(add).toMatch(/\bimpact\b/i);

    // And it names `blotter dogear` for findings
    expect(section).toMatch(/\bblotter\s+dogear\b/i);
    const dogear = windowAround(section, /\bblotter\s+dogear\b/i);
    expect(dogear).toMatch(/\bfindings?\b/i);

    // And it points at `blotter schema` for the contract
    expect(section).toMatch(/\bblotter\s+schema\b/i);
    const schema = windowAround(section, /\bblotter\s+schema\b/i);
    expect(schema).toMatch(/\bcontract\b/i);

    // And it forbids secrets or environment dumps: the section names the
    // forbidden content (secrets, environment dumps, or both) under a
    // prohibition ("no", "never", "forbidden", …).
    expect(section).toMatch(/\bsecrets?\b|\benv(?:ironment)?[\s-]+dumps?\b/i);
    expect(section).toMatch(
      /\b(?:no|never|forbid\w*|prohibit\w*|must\s+not|do\s+not|don't|avoid|without)\b/i,
    );

    // And it states review commands are read-only
    expect(section).toMatch(/\bread[\s-]?only\b/i);
    expect(section).toMatch(/\breviews?\b/i);
  });

  test("test_agents_md_budget_still_valid", () => {
    // Given AGENTS.md exists
    expect(fs.existsSync(path.join(ROOT, "AGENTS.md"))).toBe(true);

    // When `bash scripts/agents-lint.sh AGENTS.md` runs
    const lint = spawnSync("bash", ["scripts/agents-lint.sh", "AGENTS.md"], {
      cwd: ROOT,
      encoding: "utf8",
      timeout: 60000,
    });

    // Then it exits 0
    expect(lint.status, `${lint.stdout}${lint.stderr}`).toBe(0);
    // And the file stays at or under 60 lines
    expect(lineCount(read("AGENTS.md"))).toBeLessThanOrEqual(60);
  });

  test("test_blottor_ledger_ignored", () => {
    // Given `.gitignore` and `.workflows/tree.json` exist
    expect(fs.existsSync(path.join(ROOT, ".gitignore"))).toBe(true);
    expect(fs.existsSync(path.join(ROOT, ".workflows", "tree.json"))).toBe(true);

    const ignored = read(".gitignore")
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter((line) => line.length > 0);
    const tree = JSON.parse(read(".workflows/tree.json")) as { ignore?: string[] };
    const treeIgnore = tree.ignore ?? [];

    // Then `.gitignore` contains `.blotter.jsonl`
    expect(ignored).toContain(".blotter.jsonl");
    // And `.workflows/tree.json` `ignore` contains `.blotter.jsonl`
    expect(treeIgnore).toContain(".blotter.jsonl");
    // And no negation of that path exists on either surface
    expect(
      ignored.filter((line) => line.startsWith("!") && line.includes(".blotter.jsonl")),
    ).toHaveLength(0);
    expect(
      treeIgnore.filter((entry) => entry.startsWith("!") && entry.includes(".blotter.jsonl")),
    ).toHaveLength(0);
  });

  test("test_blottor_no_ci_or_install", () => {
    // Given scripts, mise tasks, CI config, and package.json exist. The CI
    // surface in this repo is the mise `ci` task — there is no .github/ —
    // so every listed surface that exists on disk is scanned.
    const surfaces = [
      ...collectFiles(path.join(ROOT, "scripts")),
      ...collectFiles(path.join(ROOT, ".mise", "tasks")),
      ...collectFiles(path.join(ROOT, ".github")),
      path.join(ROOT, "mise.toml"),
      path.join(ROOT, "package.json"),
    ].filter((file) => fs.existsSync(file));
    expect(surfaces.length).toBeGreaterThan(0);

    // Then no file invokes `blotter` as a command: these automation surfaces
    // stay free of the `blotter` token entirely (any mention in a script,
    // mise task, CI config, or package.json reads as an invocation surface).
    for (const file of surfaces) {
      expect(
        fs.readFileSync(file, "utf8"),
        `${path.relative(ROOT, file)} must not invoke blotter`,
      ).not.toMatch(/\bblotter\b/i);
    }

    // And package.json carries no blotter dependency entry
    const pkg = JSON.parse(read("package.json")) as Record<
      string,
      Record<string, string> | undefined
    >;
    for (const lane of [
      "dependencies",
      "devDependencies",
      "peerDependencies",
      "optionalPeerDependencies",
    ]) {
      const names = Object.keys(pkg[lane] ?? {}).map((name) => name.toLowerCase());
      expect(names, `package.json ${lane} must not carry a blotter entry`).not.toContain(
        "blotter",
      );
    }

    // And the AGENTS.md section contains no install command. Section
    // existence is pinned by test_blottor_pen_block_content; while the
    // section is absent this clause holds vacuously, as any scan of a
    // missing section must.
    const section = markdownSection(read("AGENTS.md"), "Blotter");
    expect(section).not.toMatch(INSTALL_CMD);
  });
});
