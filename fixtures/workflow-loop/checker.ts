type JsonObject = Record<string, any>;

const FINDING_KEYS = [
  "findings",
  "checkerFindings",
  "recordedFindings",
  "detections",
  "results",
] as const;
const ID_KEYS = ["id", "defectId", "seededDefectId"] as const;
const METRIC_KEYS = [
  "runId",
  "commit",
  "model",
  "thinking",
  "repeat",
  "wallMs",
  "tokens",
  "toolCalls",
  "reviewerRounds",
  "fixRounds",
] as const;

function normalizedId(value: unknown): string | undefined {
  if (typeof value !== "string") return undefined;
  const id = value.trim().toLowerCase();
  return id || undefined;
}

function seedIds(truth: JsonObject): string[] {
  const rows: unknown[] = Array.isArray(truth?.seededDefects)
    ? truth.seededDefects
    : [];
  const ids: string[] = [];
  for (const row of rows) {
    if (typeof row === "string") {
      const id = normalizedId(row);
      if (id) ids.push(id);
      continue;
    }
    if (!row || typeof row !== "object") continue;
    const record = row as JsonObject;
    for (const key of ID_KEYS) {
      const id = normalizedId(record[key]);
      if (id) {
        ids.push(id);
        break;
      }
    }
  }
  return [...new Set(ids)];
}

function findingIds(input: JsonObject): Set<string> {
  const ids = new Set<string>();
  for (const key of FINDING_KEYS) {
    const rows = input?.[key];
    if (!Array.isArray(rows)) continue;
    for (const row of rows) {
      if (typeof row === "string") {
        const id = normalizedId(row);
        if (id) ids.add(id);
        continue;
      }
      if (!row || typeof row !== "object") continue;
      for (const idKey of ID_KEYS) {
        const id = normalizedId((row as JsonObject)[idKey]);
        if (id) ids.add(id);
      }
    }
  }
  return ids;
}

function metricsFrom(input: JsonObject): JsonObject {
  const source: JsonObject = input?.metrics ?? input ?? {};
  const metrics: JsonObject = {};
  for (const key of METRIC_KEYS) {
    if (source[key] !== undefined) metrics[key] = source[key];
  }
  return metrics;
}

/**
 * @cc [label:workflow-loop-fixture] seeded-id-precision
 * Only distinct seeded defect ids count as found; unrelated findings never
 * inflate the score, and precision is found divided by the seeded total.
 */
export function checkFixture(
  findings: JsonObject,
  truth: JsonObject,
): JsonObject {
  const seeded = seedIds(truth);
  const found = findingIds(findings);
  const seededDefectsFound = seeded.filter((id) => found.has(id)).length;
  const escapedDefects = seeded.length - seededDefectsFound;
  return {
    ...metricsFrom(findings),
    seededDefectsFound,
    escapedDefects,
    precision: seeded.length === 0 ? 0 : seededDefectsFound / seeded.length,
  };
}
