import fs from "node:fs";
import path from "node:path";
import { checkFixture } from "./checker.ts";

type JsonObject = Record<string, any>;

const TRUTH = JSON.parse(
  fs.readFileSync(
    path.join(import.meta.dir, "hidden-checker-metadata.json"),
    "utf8",
  ),
) as JsonObject;

/**
 * @cc [label:workflow-loop-fixture] hermetic-replay
 * Replay derives every metric from the recorded artifact and hidden fixture
 * metadata alone: no clock, environment lookup, remote call, or credential.
 */
export function replayFixture(
  artifact: JsonObject,
  _options: { mode?: string } = {},
): JsonObject {
  const { precision: _precision, ...metrics } = checkFixture(artifact, TRUTH);
  return metrics;
}
