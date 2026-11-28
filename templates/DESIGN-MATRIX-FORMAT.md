# Design matrix — <slug>

Advisory artifact: analysis only. It is never a verdict, a status change, a
gate result, or a plan edit.

## FRs

List each functional requirement in declared order.

- FR1: <requirement text>
- FR2: <requirement text>

## DPs

List each design parameter in declared order.

- DP1: <parameter text>
- DP2: <parameter text>

## Declared order

- FR: FR1, FR2
- DP: DP1, DP2

## Matrix

`X` = the FR constrains or depends on the DP; `.` = no evidenced coupling.
Rows and columns follow the declared order above; never reorder them silently.

| FR \ DP | DP1 | DP2 |
| --- | --- | --- |
| FR1 | X | . |
| FR2 | . | X |

## Classification

<diagonal | lower-triangular | upper-triangular | coupled-as-declared>

- diagonal: marks only where FR_i meets DP_i
- lower-triangular: marks only at or below the diagonal (j <= i)
- upper-triangular: marks only at or above the diagonal (j >= i)
- coupled-as-declared: marks on both sides of the declared triangle

Classification is relative to the declared FR/DP order.

## Findings

- <evidence path and coupling observation, or "none">
