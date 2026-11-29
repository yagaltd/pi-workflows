import { parseTags } from "./parse-tags.ts";

/** Deterministic checks for the fixed fixture workspace; not a test-suite file. */
export function checkParseTags(): string[] {
  const cases: Array<[string, string[]]> = [
    ["alpha,beta", ["alpha", "beta"]],
    [" Alpha , beta ", ["alpha", "beta"]],
    ["alpha,", ["alpha"]],
  ];
  return cases
    .filter(([input, expected]) => JSON.stringify(parseTags(input)) !== JSON.stringify(expected))
    .map(([input]) => input);
}
