#!/usr/bin/env node
// design-matrix.mjs — deterministic, read-only classifier for matrix artifacts.
// Parses the markdown artifact as declared: FR list, DP list, declared order,
// matrix marks, classification and findings. No model call, no file writes.
//
// Usage:
//   node scripts/design-matrix.mjs check <file>
// Exit: 0 diagonal / lower-triangular / upper-triangular · 1 coupled or malformed · 2 usage / tool error.

import fs from "node:fs";

/**
 * @cc [label:design-matrix] read-only-check
 * Check mode reads the artifact and never writes to it or its containing tree.
 */
/**
 * @cc [label:design-matrix] declared-order-authoritative
 * Classification is relative to the declared FR/DP order; rows and columns are never permuted.
 */

function usage(message) {
  if (message) process.stderr.write(`error: ${message}\n`);
  process.stderr.write("usage: design-matrix check <file>\n");
  process.exit(2);
}

function sections(text) {
  const parsed = new Map();
  let current = null;
  for (const line of text.split(/\r?\n/)) {
    const heading = /^##\s+(.+?)\s*$/.exec(line);
    if (heading) {
      current = heading[1].trim().toLowerCase();
      if (!parsed.has(current)) parsed.set(current, []);
      continue;
    }
    if (current) parsed.get(current).push(line);
  }
  return parsed;
}

function declarations(lines, kind, findings) {
  const pattern = new RegExp(`^${kind}\\d+$`, "i");
  const ids = [];
  for (const line of lines) {
    const match = /^\s*[-*]\s*([^\s:]+)\s*:/.exec(line);
    if (!match || !pattern.test(match[1])) continue;
    const id = match[1].toUpperCase();
    if (ids.includes(id)) findings.push(`duplicate ${kind} id ${id} in declarations`);
    else ids.push(id);
  }
  if (ids.length === 0) findings.push(`missing ${kind} declarations`);
  return ids;
}

function declaredOrder(lines, kind, findings) {
  const label = new RegExp(`^\\s*[-*]\\s*${kind}\\s*:`, "i");
  const line = lines.find((candidate) => label.test(candidate));
  if (!line) {
    findings.push(`missing declared ${kind} order`);
    return [];
  }
  const ids = line
    .replace(label, "")
    .split(",")
    .map((id) => id.trim().toUpperCase())
    .filter(Boolean);
  const pattern = new RegExp(`^${kind}\\d+$`);
  const seen = new Set();
  for (const id of ids) {
    if (!pattern.test(id)) findings.push(`invalid declared ${kind} id ${id}`);
    if (seen.has(id)) findings.push(`duplicate ${kind} id ${id} in declared order`);
    seen.add(id);
  }
  if (ids.length === 0) findings.push(`empty declared ${kind} order`);
  return ids;
}

function sameSet(a, b) {
  return a.length === b.length && [...a].sort().join("|") === [...b].sort().join("|");
}

function table(lines) {
  return lines
    .filter((line) => /^\s*\|/.test(line))
    .map((line) =>
      line
        .trim()
        .replace(/^\|/, "")
        .replace(/\|$/, "")
        .split("|")
        .map((cell) => cell.trim()),
    )
    .filter((cells) => !cells.every((cell) => /^:?-{3,}:?$/.test(cell)));
}

function analyze(text) {
  const findings = [];
  const sectionsByName = sections(text);
  const frs = declarations(sectionsByName.get("frs") ?? [], "FR", findings);
  const dps = declarations(sectionsByName.get("dps") ?? [], "DP", findings);
  const frOrder = declaredOrder(sectionsByName.get("declared order") ?? [], "FR", findings);
  const dpOrder = declaredOrder(sectionsByName.get("declared order") ?? [], "DP", findings);

  if (!sameSet(frs, frOrder)) findings.push("declared FR order does not match FR declarations");
  if (!sameSet(dps, dpOrder)) findings.push("declared DP order does not match DP declarations");

  const matrix = sectionsByName.get("matrix");
  if (!matrix) findings.push("missing matrix section");
  const rows = matrix ? table(matrix) : [];
  const [header, ...data] = rows;
  if (!header) findings.push("missing matrix table");
  else if (
    header.length !== dpOrder.length + 1 ||
    header.slice(1).join("|") !== dpOrder.join("|")
  ) {
    findings.push("matrix columns do not match declared DP order");
  }

  const present = [];
  const markedByRow = [];
  for (let i = 0; i < data.length; i++) {
    const [label, ...marks] = data[i];
    const rowName = label || `row ${i + 1}`;
    if (label !== frOrder[i]) {
      findings.push(`matrix row ${i + 1} is ${rowName}, not ${frOrder[i] ?? "(none)"} in declared FR order`);
    }
    if (marks.length !== dpOrder.length) {
      findings.push(`matrix row ${rowName} has ${marks.length} marks, expected ${dpOrder.length}`);
    }
    let marked = 0;
    for (let j = 0; j < marks.length; j++) {
      const mark = marks[j].toUpperCase();
      if (mark === "X") {
        present.push([i, j]);
        marked++;
      } else if (mark !== ".") {
        findings.push(`unknown mark "${marks[j]}" at ${rowName}/${dpOrder[j] ?? `column ${j + 1}`}`);
      }
    }
    markedByRow.push(marked);
    if (marked === 0) findings.push(`empty FR row ${rowName}: no DP marked`);
  }
  if (data.length !== frOrder.length) {
    findings.push(`matrix has ${data.length} rows, expected ${frOrder.length}`);
  }

  const classificationText = (sectionsByName.get("classification") ?? [])
    .find((line) => line.trim() !== "")
    ?.trim() ?? null;
  const declaredFindings = (sectionsByName.get("findings") ?? [])
    .map((line) => line.trim().replace(/^[-*]\s*/, ""))
    .filter((line) => line && line.toLowerCase() !== "none");

  let classification = null;
  if (findings.length === 0) {
    if (present.every(([i, j]) => i === j)) classification = "diagonal";
    else if (present.every(([i, j]) => j <= i)) classification = "lower-triangular";
    else if (present.every(([i, j]) => j >= i)) classification = "upper-triangular";
    else classification = "coupled-as-declared";
    if (classification === "diagonal" && markedByRow.some((count) => count === 0)) {
      findings.push("empty FR row: diagonal requires at least one DP per FR");
    }
  }
  return { findings, classification, classificationText, declaredFindings };
}

const [verb, file, ...rest] = process.argv.slice(2);
if (verb !== "check" || !file || rest.length > 0) usage("expected: check <file>");

let text;
try {
  text = fs.readFileSync(file, "utf8");
} catch (error) {
  process.stderr.write(`error: cannot read ${file}: ${error.message}\n`);
  process.exit(2);
}

const { findings, classification, classificationText, declaredFindings } = analyze(text);
if (findings.length > 0) {
  process.stdout.write(`malformed: ${findings.length} finding(s)\n`);
  for (const finding of findings) process.stdout.write(`- ${finding}\n`);
  process.exit(1);
}

if (classification === "coupled-as-declared") {
  process.stdout.write("coupled-as-declared\n");
  process.stdout.write(
    "Classification is relative to the declared FR/DP order; rows and columns were not permuted.\n",
  );
  if (classificationText && classificationText !== classification) {
    process.stdout.write(`Declared classification: ${classificationText}; observed: ${classification}.\n`);
  }
  process.exit(1);
}

process.stdout.write(`design-matrix: ${classification}\n`);
if (classificationText && classificationText !== classification) {
  process.stdout.write(`Declared classification: ${classificationText}; observed: ${classification}.\n`);
}
if (declaredFindings.length > 0) {
  process.stdout.write(`Declared findings: ${declaredFindings.join("; ")}\n`);
}
process.exit(0);
