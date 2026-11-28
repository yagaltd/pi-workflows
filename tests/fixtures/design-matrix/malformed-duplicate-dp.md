# Design matrix — malformed (duplicate DP id)

<!-- Fixture for tests/design-matrix.test.ts. Marks: X = present, . = absent. -->

## FRs

- FR1: Accept request
- FR2: Render response

## DPs

- DP1: Input parser
- DP1: Duplicate parser
- DP2: Renderer

## Declared order

- FR: FR1, FR2
- DP: DP1, DP1, DP2

## Matrix

| FR | DP1 | DP1 | DP2 |
| --- | --- | --- | --- |
| FR1 | X | . | . |
| FR2 | . | X | X |

## Classification

diagonal

## Findings

- none
