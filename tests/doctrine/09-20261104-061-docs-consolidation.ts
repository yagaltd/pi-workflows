import { describe, expect, test } from "bun:test";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

// --- T11: /init Phase 5 step 8 "Docs consolidation" (plan 20261104-061 T1) ---
const INIT_SKILL_T11 = fs.readFileSync("skills/init/SKILL.md", "utf8");

function step8SliceT11() {
  const m = INIT_SKILL_T11.indexOf("8. **Docs consolidation**");
  return INIT_SKILL_T11.slice(m, INIT_SKILL_T11.indexOf("9. **Model policy**", m));
}

describe("prompt doctrine — /init Docs consolidation step 8 (T11, plan 20261104-061)", () => {
  test("Phase 5 has a Docs-consolidation step 8 with the four-destination classification (decisions/ADR, archive, docs/, .workflows queue)", () => {
    const skill = INIT_SKILL_T11;
    const dev = skill.indexOf("7. **Dev environment");
    const docs = skill.indexOf("8. **Docs consolidation**");
    const model = skill.indexOf("9. **Model policy**");
    const handoff = skill.indexOf("10. **Hand off**");
    expect(dev).toBeGreaterThan(-1);
    expect(docs).toBeGreaterThan(dev);
    expect(model).toBeGreaterThan(docs);
    expect(handoff).toBeGreaterThan(model);
    const step = step8SliceT11();
    expect(step).toContain(".workflows/decisions/ADR-");
    expect(step).toMatch(/archive\/done\//);
    expect(step).toContain("docs/");
    expect(step).toMatch(/\.workflows\/.*(queue|proposals)/);
    expect(step).toMatch(/date.*status.*context.*decision.*consequences|context.*decision.*consequences/);
  });

  test("owner approval (🛑 GATE) is required before any file moves", () => {
    const step = step8SliceT11();
    expect(step).toContain("🛑 GATE");
    expect(step).toMatch(/owner approves/i);
    expect(step).toMatch(/before (anything|any file|any note) moves|before moving/i);
  });

  test("moves update references repo-wide and deletion is forbidden", () => {
    const step = step8SliceT11();
    expect(step).toMatch(/update references|references repo-wide|grep each moved/i);
    expect(step).toMatch(/never delete|NEVER delete/i);
  });

  test("leftover unclassified root notes produce a WARN self-probe recorded in LOG without blocking init", () => {
    const step = step8SliceT11();
    expect(step).toMatch(/WARN/i);
    expect(step).toMatch(/LOG/i);
    expect(step).toMatch(/init proceeds|not blocking|without blocking|continue/i);
    expect(step).toMatch(/brownfield/i);
  });
});
