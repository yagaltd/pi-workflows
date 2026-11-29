import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

/* Plan 20261128-085 TASK 1 — red contract for the workflow-loop fixture.
 * Every assertion is fixture-only and hermetic: no model call, no key, no
 * network. The fixture owns its hidden checker; the agent prompt stays blind. */

const ROOT = path.resolve(import.meta.dir, "..");
const FIXTURE = path.join(ROOT, "fixtures", "workflow-loop");

type JsonObject = Record<string, any>;

const JSON_RE = /\.json$/i;
const SOURCE_RE = /\.(?:ts|js|mjs|mts)$/i;
const TEXT_RE = /\.(?:md|txt|json|ts|js|mjs|mts|sh)$/i;
const PROMPT_RE = /^(?:prompt|agent-prompt|task-prompt|task)(?:\.|$)/i;
const METADATA_RE = /seeded|defect|truth|checker/i;
const REPLAY_RE = /replay|recorded/i;
const SCHEMA_RE = /schema/i;
const NON_PROMPT_RE = /checker|seeded|defect|truth|replay|schema/i;

function walk(dir: string): string[] {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

const fixtureFiles = () => walk(FIXTURE);

function pickFile(predicate: (basename: string) => boolean, hint: string): string {
  const hit = fixtureFiles().filter((file) => predicate(path.basename(file))).sort()[0];
  expect(hit, hint).toBeDefined();
  return hit!;
}

const readJson = (file: string): JsonObject => JSON.parse(fs.readFileSync(file, "utf8"));
const clone = <T>(value: T): T => JSON.parse(JSON.stringify(value)) as T;

/** Seeded defect ids live in fixture/checker metadata, never in the prompt. */
function seededIds(meta: JsonObject): string[] {
  const groups: unknown[] = [
    meta.seededDefects,
    meta.defects,
    meta.seeded,
    meta.seedDefects,
    meta.truth?.seededDefects,
    meta.checker?.seededDefects,
  ];
  const ids: string[] = [];
  for (const group of groups) {
    if (!Array.isArray(group)) continue;
    for (const item of group) {
      if (typeof item === "string") ids.push(item);
      else if (item && typeof item === "object") {
        const row = item as JsonObject;
        if (typeof row.id === "string") ids.push(row.id);
        else if (typeof row.defectId === "string") ids.push(row.defectId);
      }
    }
  }
  if (!ids.length) ids.push(...(JSON.stringify(meta).match(/\b(?:DEF|BUG|SEED|D)[-_]?\d+\b/gi) ?? []));
  return [...new Set(ids.map((id) => id.trim()))].filter(Boolean);
}

/** Black-box seam: call a fixture-exported replay/checker function, never import a stub. */
async function exportedFunction(nameRe: RegExp): Promise<((...args: any[]) => any) | undefined> {
  for (const file of fixtureFiles().filter((f) => SOURCE_RE.test(f)).sort()) {
    let mod: JsonObject;
    try {
      mod = await import(pathToFileURL(file).href) as JsonObject;
    } catch {
      continue;
    }
    for (const [name, value] of Object.entries(mod)) {
      if (nameRe.test(name) && typeof value === "function") return value as (...args: any[]) => any;
    }
  }
  return undefined;
}

function metricsOf(result: any): JsonObject {
  const metrics = result?.metrics ?? result;
  expect(metrics, "checker/replay must return a metrics object").toBeTruthy();
  return metrics as JsonObject;
}

function withFinding(base: JsonObject, id: string): JsonObject {
  const next = clone(base);
  const row = { id, defectId: id, seededDefectId: id, verified: true };
  for (const key of ["findings", "checkerFindings", "recordedFindings", "detections", "results"]) {
    const list: any[] = Array.isArray(next[key]) ? next[key] : (next[key] = []);
    list.push(row);
  }
  return next;
}

function recordedIds(artifact: JsonObject, ids: string[]): string[] {
  const lists = ["findings", "checkerFindings", "recordedFindings", "detections", "results"]
    .map((key) => artifact[key])
    .filter(Array.isArray);
  expect(lists.length, "replay artifact must carry recorded checker findings").toBeGreaterThan(0);
  const text = JSON.stringify(lists).toLowerCase();
  return ids.filter((id) => text.includes(id.toLowerCase()));
}

describe("workflow-loop fixture — hidden correctness (plan 20261128-085 TASK 1)", () => {
  test("test_fixture_seeded_defects_hidden", () => {
    const promptFile = pickFile(
      (name) => PROMPT_RE.test(name) && !NON_PROMPT_RE.test(name) && /\.(?:md|txt)$/i.test(name),
      "fixtures/workflow-loop must contain a separate agent prompt file (e.g. prompt.md)",
    );
    const metadataFile = pickFile(
      (name) => JSON_RE.test(name) && METADATA_RE.test(name),
      "fixtures/workflow-loop must contain hidden seeded-defect/checker metadata JSON",
    );
    expect(metadataFile).not.toBe(promptFile);

    const prompt = fs.readFileSync(promptFile, "utf8");
    expect(prompt.trim().length, "agent prompt must not be empty").toBeGreaterThan(20);

    const ids = seededIds(readJson(metadataFile));
    expect(ids.length, "fixture metadata must declare at least two seeded defects").toBeGreaterThanOrEqual(2);

    const lowerPrompt = prompt.toLowerCase();
    for (const id of ids) {
      expect(lowerPrompt.includes(id.toLowerCase()), `seeded defect ${id} leaked into the agent prompt`).toBe(false);
    }
    const checkerFiles = fixtureFiles().filter(
      (file) => SOURCE_RE.test(file) && METADATA_RE.test(path.basename(file)),
    );
    for (const file of [metadataFile, ...checkerFiles]) {
      expect(
        lowerPrompt.includes(path.basename(file).toLowerCase()),
        `checker identifier ${path.basename(file)} leaked into the prompt`,
      ).toBe(false);
    }
    expect(/\bchecker\b|\bseeded\b|\bprecision\b|escapeddefects/i.test(prompt), "prompt must not name checker concepts")
      .toBe(false);
  });

  test("test_metrics_schema_complete", async () => {
    const schemaFile = fixtureFiles().find((file) => SCHEMA_RE.test(path.basename(file)));
    expect(schemaFile, "fixtures/workflow-loop must declare a metrics schema fixture").toBeDefined();
    let schema: JsonObject;
    if (JSON_RE.test(schemaFile!)) {
      schema = readJson(schemaFile!);
    } else {
      expect(SOURCE_RE.test(schemaFile!), "metrics schema must be JSON or an importable module").toBe(true);
      const mod = await import(pathToFileURL(schemaFile!).href) as JsonObject;
      const exported = Object.entries(mod).find(([name, value]) =>
        /SCHEMA/i.test(name) && value && typeof value === "object"
      )?.[1];
      expect(exported, "metrics schema module must export a schema object").toBeDefined();
      schema = exported as JsonObject;
    }

    const fields: Record<string, string | string[]> = {
      runId: "string",
      commit: "string",
      model: "string",
      thinking: "string",
      repeat: ["number", "integer"],
      wallMs: ["number", "integer"],
      tokens: "object",
      toolCalls: ["number", "integer"],
      reviewerRounds: ["number", "integer"],
      fixRounds: ["number", "integer"],
      seededDefectsFound: ["number", "integer"],
      escapedDefects: ["number", "integer"],
      finalGatePass: "boolean",
      stability: ["string", "boolean"],
    };

    const props: JsonObject = schema.properties ?? schema.fields ?? schema;
    const required: string[] = schema.required ?? Object.keys(props);
    expect(new Set(required), "metrics schema fields are fixed by the spec").toEqual(new Set(Object.keys(fields)));
    for (const [field, expected] of Object.entries(fields)) {
      expect(required.includes(field), `metrics schema must require ${field}`).toBe(true);
      const declared = typeof props[field] === "string" ? props[field] : props[field]?.type;
      const ok = Array.isArray(expected) ? expected.includes(declared) : declared === expected;
      expect(
        ok,
        `${field} must be declared as ${Array.isArray(expected) ? expected.join(" or ") : expected}, got ${declared}`,
      ).toBe(true);
    }

    const tokenProps: JsonObject = props.tokens?.properties ?? props.tokens;
    for (const tokenField of ["input", "output", "total"]) {
      const declared = typeof tokenProps[tokenField] === "string"
        ? tokenProps[tokenField]
        : tokenProps[tokenField]?.type;
      expect(["number", "integer"].includes(declared), `tokens.${tokenField} must be numeric, got ${declared}`).toBe(
        true,
      );
    }

    expect(
      schema.additionalProperties ?? props.additionalProperties,
      "schema must reject extra top-level metrics with additionalProperties:false",
    ).toBe(false);
    expect(tokenProps.additionalProperties, "schema must reject extra token fields with additionalProperties:false")
      .toBe(false);
  });

  test("test_replay_no_model_network", async () => {
    const replayFile = pickFile(
      (name) => REPLAY_RE.test(name) && JSON_RE.test(name),
      "fixtures/workflow-loop must contain a recorded replay artifact JSON",
    );
    const replayText = fs.readFileSync(replayFile, "utf8");
    const artifact = JSON.parse(replayText) as JsonObject;

    const NETWORK_RE = /\bfetch\s*\(|\b(?:https?|net)\.request\b|node:https|node:net|new WebSocket\b/i;
    const KEY_RE =
      /\b(?:ANTHROPIC_API_KEY|OPENAI_API_KEY|GOOGLE_API_KEY|API_KEY|ACCESS_TOKEN|CLIENT_SECRET)\b|\bsk-[A-Za-z0-9]{8,}\b|\bBearer\s+[A-Za-z0-9]/;
    for (const file of fixtureFiles().filter((f) => TEXT_RE.test(f))) {
      const source = fs.readFileSync(file, "utf8");
      expect(NETWORK_RE.test(source), `${path.basename(file)} must not make network calls`).toBe(false);
      expect(KEY_RE.test(source), `${path.basename(file)} must not carry a model key`).toBe(false);
    }
    expect(/https?:\/\//.test(replayText), "recorded replay must not contain network endpoints").toBe(false);

    const replay = await exportedFunction(/^replay|^runreplay|^replayfixture/i);
    expect(
      replay,
      "fixture must export a deterministic replay function (e.g. replayFixture(artifact)) under fixtures/workflow-loop/**",
    ).toBeDefined();

    const originalFetch = globalThis.fetch;
    let fetchCalls = 0;
    (globalThis as any).fetch = async () => {
      fetchCalls++;
      throw new Error("network is forbidden during replay");
    };
    try {
      const first = await replay!(clone(artifact), { mode: "replay" });
      const second = await replay!(clone(artifact), { mode: "replay" });
      expect(fetchCalls, "replay must not call fetch").toBe(0);
      expect(metricsOf(first), "replay must return metrics").toBeTruthy();
      expect(JSON.stringify(first), "same recorded input must yield the same metrics").toBe(JSON.stringify(second));
    } finally {
      (globalThis as any).fetch = originalFetch;
    }
  });

  test("test_checker_precision_and_escapes", async () => {
    const metadataFile = pickFile(
      (name) => JSON_RE.test(name) && METADATA_RE.test(name),
      "hidden checker metadata must declare seeded defects",
    );
    const truth = readJson(metadataFile);
    const ids = seededIds(truth);
    expect(ids.length, "fixture must seed at least two defects").toBeGreaterThanOrEqual(2);

    const replayFile = pickFile(
      (name) => REPLAY_RE.test(name) && JSON_RE.test(name),
      "checker needs the recorded replay artifact with findings",
    );
    const artifact = readJson(replayFile);
    const recorded = recordedIds(artifact, ids);
    expect(recorded.length, "recorded findings must reference seeded defect ids").toBeGreaterThan(0);
    expect(recorded.length, "fixture truth must include at least one escaped defect").toBeLessThan(ids.length);

    const checker = await exportedFunction(/^check|^score|^evaluate/i);
    expect(
      checker,
      "fixture must export a hidden checker function (e.g. checkFixture(findings, truth)) under fixtures/workflow-loop/**",
    ).toBeDefined();

    const base = metricsOf(await checker!(clone(artifact), clone(truth)));
    expect(typeof base.seededDefectsFound, "checker must report seededDefectsFound").toBe("number");
    expect(typeof base.escapedDefects, "checker must report escapedDefects").toBe("number");
    expect(base.seededDefectsFound, "found count must match recorded seeded findings").toBe(recorded.length);
    expect(base.escapedDefects, "escaped count must match seeded truth minus findings").toBe(
      ids.length - recorded.length,
    );
    expect(base.seededDefectsFound + base.escapedDefects, "found + escaped must equal seeded truth").toBe(ids.length);
    const precision = base.precision;
    expect(typeof precision, "checker must report precision").toBe("number");
    expect(Math.abs(precision - base.seededDefectsFound / ids.length), "precision derives only from found and escaped")
      .toBeLessThan(1e-9);

    const noisy = metricsOf(await checker!(withFinding(artifact, "DEF-NONSEEDED-99999"), clone(truth)));
    expect(noisy.seededDefectsFound, "non-seeded findings must not inflate found count").toBe(base.seededDefectsFound);
    expect(noisy.escapedDefects, "non-seeded findings must not change escapes").toBe(base.escapedDefects);
    expect(noisy.precision, "non-seeded findings must not change precision").toBe(base.precision);

    const complete = ids.reduce((acc, id) => withFinding(acc, id), clone(artifact));
    const allFound = metricsOf(await checker!(complete, clone(truth)));
    expect(allFound.seededDefectsFound, "checker must react to seeded findings").toBe(ids.length);
    expect(allFound.escapedDefects, "no seeded defect escapes when all are found").toBe(0);
    expect(allFound.precision, "precision is 1 when no seeded defect escapes").toBe(1);
  });
});
