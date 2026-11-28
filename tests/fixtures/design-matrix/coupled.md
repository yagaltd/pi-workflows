# Design matrix — coupled as declared

<!-- Declared lower-triangular with a mark above the diagonal; X = present, . = absent. -->

## FRs

- FR1: Accept request
- FR2: Render response
- FR3: Write artifact

## DPs

- DP1: Input parser
- DP2: Renderer
- DP3: Writer

## Declared order

- FR: FR1, FR2, FR3
- DP: DP1, DP2, DP3

## Matrix

| FR | DP1 | DP2 | DP3 |
| --- | --- | --- | --- |
| FR1 | X | . | X |
| FR2 | X | X | . |
| FR3 | X | X | X |

## Classification

lower-triangular

## Findings

- none
