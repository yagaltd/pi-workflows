---
name: design-matrix
description: Map functional requirements to design parameters in an advisory matrix. Use before /plan, /refactor, or /challenge when coupling needs to be made explicit.
user-invocable: true
argument-hint: "<topic or scope to map>"
---

# Design Matrix Workflow

Produce an advisory FR/DP coupling map from evidence in the repository.
This workflow is advisory only: never change status, verdict, gate, or plan
state. The artifact is analysis for a human to read; it is not a decision or a
gate result, and it never writes to plan, spec, or review-verdict files.

## 1. Gather evidence

Read the repository scope the human named (or ask for one when absent):

- requirements from `.workflows/plan.md`, proposals, specs, and docs
- design parameters from source structure, modules, and interfaces
- tests as confirmation that a stated FR or DP is real

Record the file path beside each item. Do not invent FRs or DPs to fill the
matrix; if evidence is missing, say so in Findings.

## 2. Declare the order

Write the FR list first (FR1, FR2, …), then the DP list (DP1, DP2, …).
This is the declared order: copy it verbatim into the artifact's Declared
order section. Preserve the declared order in every list, matrix row, and
matrix column; never permute, reorder, or sort it silently. If a different
order is genuinely needed, restate it explicitly as the new declared order
and say why in Findings. Classification is relative to declared order.

## 3. Fill the matrix

Use `templates/DESIGN-MATRIX-FORMAT.md` as the artifact shape. One row per
FR, one column per DP. Put `X` where the FR constrains or depends on the DP
and `.` where no coupling is evidenced. Keep the FR and DP IDs identical to
the declarations.

## 4. Classify

Classify against the declared FR/DP order:

- diagonal: marks only where FR_i meets DP_i
- lower-triangular: marks only at or below the diagonal (j <= i)
- upper-triangular: marks only at or above the diagonal (j >= i)
- coupled-as-declared: marks on both sides of the declared triangle

State the shape without changing the order to make it fit. Put ambiguity,
uncertain evidence, and coupling hot spots in Findings.

## 5. Write the artifact

Create `.workflows/docs/design-matrix/<slug>.md`, where <slug> is the
kebab-case topic or scope. Fill the format template's FR list, DP list,
declared order, matrix, classification, and findings; keep its advisory
statement and omit no field. Do not add status, verdict, gate, or plan fields.

Report the artifact path, the shape, and the findings. The human decides what
(if anything) the analysis means for the next step.
