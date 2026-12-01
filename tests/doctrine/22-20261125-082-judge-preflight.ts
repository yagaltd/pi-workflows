import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
  buildAdoptContext,
  buildInitMiseFragment,
  extractAdoptDraft,
  recordedAdoptBackend,
  writeAdoptDrafts,
} from "../../scripts/init-extract.ts";

// --- TASK 3 (plan 20261125-082): content-bound judge pre-flight doctrine ---
// Wave 2 owns skills/plan/SKILL.md + docs/canon.md + the regenerated docs
// baseline. These pins read doctrine only; the docs gates run read-only.
const PLAN_082 = fs.readFileSync("skills/plan/SKILL.md", "utf8");
const CANON_082 = fs.readFileSync("docs/canon.md", "utf8");
const REVIEW_082 = fs.readFileSync("skills/review/SKILL.md", "utf8");
const flat082 = (s: string) => s.replace(/\s+/g, " ");
const PREFLIGHT_IDS_082 = [
  "criterion_testable",
  "boundary_complete",
  "ambiguity",
  "missing_scenarios",
  "second_path_violation",
];

function phase5Slice082(): string {
  const m = PLAN_082.indexOf("## Phase 5: GENERATE CONTRACTS");
  expect(m).toBeGreaterThan(-1);
  const end = PLAN_082.indexOf("## Phase 6: HAND OFF", m);
  expect(end).toBeGreaterThan(m);
  return PLAN_082.slice(m, end);
}

function codeBlocks082(s: string): string[] {
  return [...s.matchAll(/```(?:[a-z]+)?\r?\n([\s\S]*?)```/g)].map((m) => flat082(m[1]));
}

function questionTemplate082(): Array<Record<string, any>> {
  const candidates = [...phase5Slice082().matchAll(/```json\s*\n([\s\S]*?)```/g)]
    .map((m) => {
      try {
        return JSON.parse(m[1]);
      } catch {
        return null;
      }
    })
    .filter(
      (v): v is Array<Record<string, any>> =>
        Array.isArray(v)
        && v.length > 0
        && v.every((q) => q && typeof q === "object" && "id" in q),
    );
  expect(
    candidates.length,
    "Phase 5 must carry a parseable ready-to-write question template",
  ).toBeGreaterThan(0);
  return candidates[0];
}

describe("prompt doctrine — judge pre-flight content binding (TASK 3, plan 20261125-082)", () => {
  test("test_plan_template_content_bound", () => {
    const p = phase5Slice082();
    const flat = flat082(p);

    // The judge command binds the contract text at call time: both the
    // question file and the spec must ride on the same command line.
    const ask = codeBlocks082(p).find((b) => /\bjudge ask\b/.test(b));
    expect(ask, "Phase 5 must pin the judge ask command").toBeDefined();
    const cmd = ask ?? "";
    expect(cmd).toMatch(/--questions\s+\S+/);
    expect(cmd).toMatch(/--context\s+\S+/);
    expect(cmd).toMatch(/\.workflows\/reviews\/preflight-[^\s]+\.json/);
    expect(cmd).toMatch(/\.workflows\/specs\/[^\s]+\.spec/);

    // No bare contract placeholder in the questions: the lint rejects a
    // path with no supplied context, so the template cannot teach one.
    const questions = questionTemplate082();
    expect(questions.map((q) => q.id).sort()).toEqual(
      [...PREFLIGHT_IDS_082].sort(),
    );
    expect(JSON.stringify(questions)).not.toContain("<spec path>");
    for (const q of questions) {
      expect(q.schema?.enum?.map((v: unknown) => String(v).toLowerCase()).sort()).toEqual(
        ["no", "yes"],
      );
      // The object schemas were rejected by the client (judge.mjs:167).
      expect(q.schema?.type).not.toBe("object");
      expect(q.schema?.properties).toBeUndefined();
      // A yes/no answer cannot carry quoted or named detail: the questions
      // must stay decidable without asking for text the schema cannot return.
      expect(
        String(q.question),
        `question ${q.id} asks for detail the yes/no schema cannot return`,
      ).not.toMatch(/\b(?:quote|name|cite|copy|paste|transcribe|spell)\b/i);
      expect(String(q.question).trim().endsWith("?")).toBe(true);
    }

    // Review round 2: fix routing goes by finding ID plus manual inspection
    // of the content-bound spec, never by detail extracted from the verdict.
    const step3Start = p.indexOf("### Step 3");
    const step3End = p.indexOf("### Step 4", step3Start);
    expect(step3Start).toBeGreaterThan(-1);
    expect(step3End).toBeGreaterThan(step3Start);
    const step3 = flat082(p.slice(step3Start, step3End));
    expect(step3).toMatch(/finding IDs?/i);
    for (const id of PREFLIGHT_IDS_082) {
      expect(step3, `Step 3 must route ${id} by ID`).toContain(id);
    }
    expect(step3).toMatch(/manual inspection/i);
    expect(step3).toMatch(/content-bound spec/i);
    expect(step3).not.toMatch(/\b(?:quote|named|name)\b/i);
    expect(flat).toMatch(
      /yes[^.]{0,30}(?:means|=|:)[^.]{0,80}(?:finding|defect)[^.]{0,40}present/i,
    );
    expect(flat).toMatch(
      /(?:confidence[^.]{0,80}numeric|numeric[^.]{0,80}confidence)/i,
    );
  });

  test("test_preflight_content_bound_only", () => {
    const p = phase5Slice082();
    const flat = flat082(p);

    expect(flat).toMatch(/pre-flight[^.]{0,120}content-bound/i);
    expect(flat).toMatch(/path-only[^.]{0,100}(?:invalid|never|forbidden|rejected)/i);
    // The diff route is named as a Stage 2 hand-off, never as pre-flight
    // input and never as a flag on the judge ask command.
    expect(flat).toMatch(/diff-bound/i);
    expect(flat).toMatch(/bench verdicts/);
    expect(flat).toMatch(/Stage 2/i);
    const ask = codeBlocks082(p).find((b) => /\bjudge ask\b/.test(b)) ?? "";
    expect(ask).not.toContain("bench verdicts");
    expect(ask).not.toContain("--diff");

    // Stage 2 itself is untouched: bench verdicts still takes a diff summary.
    const start = REVIEW_082.indexOf(
      "## Stage 2: Adversarial + Quality Review",
    );
    expect(start).toBeGreaterThan(-1);
    const end = REVIEW_082.indexOf("### Stage 2: Reviews", start);
    expect(end).toBeGreaterThan(start);
    const stage2 = REVIEW_082.slice(start, end);
    expect(stage2).toContain("bench verdicts");
    expect(stage2).toContain("--diff");
  });

  test("test_canon_paths_not_evidence", () => {
    const rule = CANON_082.split("\n").find((line) => /\bpaths?\b.*\bpointers?\b.*\bnot\s+evidence\b/i.test(line));
    expect(rule, "canon lacks the paths-are-not-evidence rule").toBeDefined();
    const line = rule ?? "";
    const gate = line.indexOf("gate:");
    const lint = line.indexOf("check-judge-context.mjs");
    expect(gate).toBeGreaterThan(-1);
    expect(lint).toBeGreaterThan(gate);
    expect(line.slice(0, gate)).toMatch(/not evidence/i);

    // The baseline is regenerated only through docs-lint's --write-baseline;
    // after that, both gates read clean. Checks are read-only here: the test
    // never rewrites the baseline as a side effect.
    for (const script of ["scripts/docs-lint.sh", "scripts/check-drift.sh"]) {
      const r = spawnSync("bash", [script], {
        encoding: "utf8",
        timeout: 300000,
      });
      expect(
        r.status,
        `${script} exited ${r.status}:\n${r.stdout}\n${r.stderr}`,
      ).toBe(0);
    }
  }, 600000);
});

/* ── TASK 4 (plan 20261125-082): whole-plan review fixes ──────────────────
 * Four source findings plus their integrated gates. All pins are reads (or
 * child gate runs); no production or docs file is rewritten by these tests. */
const INIT_082_T4 = fs.readFileSync("skills/init/SKILL.md", "utf8");

describe("prompt doctrine — whole-plan review fixes (TASK 4, plan 20261125-082)", () => {
  test("test_confidence_floor_preserved", () => {
    const p = phase5Slice082();
    const start = p.indexOf("### Step 4");
    const end = p.indexOf("### Step 5", start);
    expect(start, "Phase 5 must carry a Step 4 escalation rule").toBeGreaterThan(-1);
    expect(end).toBeGreaterThan(start);
    const step4 = flat082(p.slice(start, end));

    expect(step4).toMatch(/confidence/i);
    expect(step4).toMatch(/escalat/i);
    expect(step4).toContain("0.6");
    expect(step4).toMatch(
      /0\.6\s*(?:floor|threshold|or below)|(?:floor|below|under|less than|at or below|[<≤])[^\n]{0,24}0\.6/i,
    );

    // The review finding was the vague replacement text; it must be gone
    // from Step 4 and from the plan skill as a whole.
    const vague = /\b(?:near|around|about|close to|roughly|approximately)\s+0?\.5\b/i;
    expect(step4).not.toMatch(vague);
    expect(PLAN_082).not.toMatch(vague);
  });

  test("test_init_wrapper_inventory_current", () => {
    const start = INIT_082_T4.indexOf("**Task bridge: pi-workflows wrappers");
    expect(start, "init skill must document its generated wrapper inventory").toBeGreaterThan(-1);
    const end = INIT_082_T4.indexOf("**Persona bridge", start);
    expect(end).toBeGreaterThan(start);
    const inventory = INIT_082_T4.slice(start, end);

    // Derive the expected names from the actual deterministic builder so the
    // doc cannot silently lag behind a newly generated wrapper.
    const generated = buildInitMiseFragment();
    const wrappers = [...generated.matchAll(/^\[tasks\."(wf:[^"]+)"\]$/gm)].map((m) => m[1]);
    expect(wrappers).toContain("wf:judge-context");
    for (const name of wrappers) {
      expect(inventory, `init wrapper inventory omits ${name}`).toContain(`[tasks."${name}"]`);
    }
    for (const name of [
      "wf:judge",
      "wf:lessons",
      "wf:bench",
      "wf:archive-check",
      "wf:wip",
      "wf:judge-context",
    ]) {
      expect(inventory, `init wrapper inventory omits ${name}`).toContain(`[tasks."${name}"]`);
    }
  });

  test("test_stage2_fixes_green", () => {
    // The outer `mise exec -- bun test` run is the full suite; a child run
    // with this sentinel skips this gate test, so there is no recursion.
    if (process.env.PI_WORKFLOWS_STAGE2_INNER === "1") return;

    const expected: Record<string, string[]> = {
      "tests/judge.test.ts": ["test_context_resolves_from_consumer_cwd"],
      "tests/judge-context.test.ts": ["test_lint_requires_context_for_preflight"],
      "tests/prompt-doctrine.test.ts": [
        "test_confidence_floor_preserved",
        "test_init_wrapper_inventory_current",
        "test_stage2_fixes_green",
      ],
    };
    for (const [file, names] of Object.entries(expected)) {
      const source = fs.readFileSync(file, "utf8");
      for (const name of names) {
        expect(source, `${file} must pin the exact selector ${name}`).toMatch(
          new RegExp(`test\\(\\s*["']${name}["']`),
        );
      }
    }

    // The contract stays at the planned two fix rounds and keeps the full
    // Verify chain; no extra budget or weaker gate is allowed to close TASK 4.
    // Plan 20261125-082's contract is archived; the live spec path now
    // belongs to plan 20261127-083.
    const specFile = ".workflows/archive/done/20261125-082-judge-content-binding/specs/task-4.spec";
    if (fs.existsSync(specFile)) {
      const spec = fs.readFileSync(specFile, "utf8");
      expect(spec).toMatch(/^max-rounds:\s*2\s*$/m);
      expect(spec).toContain("mise exec -- bun test");
      expect(spec).toContain("mise exec -- bash scripts/docs-lint.sh");
      expect(spec).toContain("bash scripts/check-drift.sh");
    }

    // Bun matches the full "describe > test" display name, so the names
    // are matched unanchored (stage2 itself is deliberately not listed).
    const pattern =
      "(test_context_resolves_from_consumer_cwd|test_lint_requires_context_for_preflight|test_confidence_floor_preserved|test_init_wrapper_inventory_current)";
    const targeted = spawnSync(
      "mise",
      ["exec", "--", "bun", "test", ...Object.keys(expected), "-t", pattern],
      {
        encoding: "utf8",
        timeout: 600000,
        env: { ...process.env, PI_WORKFLOWS_STAGE2_INNER: "1" },
      },
    );
    expect(
      targeted.status,
      `pinned fix selectors failed:\n${targeted.stdout}\n${targeted.stderr}`,
    ).toBe(0);

    const docs = spawnSync("mise", ["exec", "--", "bash", "scripts/docs-lint.sh"], {
      encoding: "utf8",
      timeout: 600000,
    });
    expect(docs.status, `docs-lint failed:\n${docs.stdout}\n${docs.stderr}`).toBe(0);
    const drift = spawnSync("bash", ["scripts/check-drift.sh"], {
      encoding: "utf8",
      timeout: 600000,
    });
    expect(drift.status, `check-drift failed:\n${drift.stdout}\n${drift.stderr}`).toBe(0);
  }, 600000);
});
