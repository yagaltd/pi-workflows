---
description: "Review — run /verify first, then quality review with bug-hunter + judgment"
---
# `/review`

Follow the 'review' skill workflow — load `skills/review/SKILL.md` with the read
tool and execute it.

Recorded-evidence contract (plan `20261201-089`) binds how the stages run:

- **Stage 1 — judge content-fact ask**: invoke the judge content-fact ask on
  the contract's plan scenarios before any prose judgment; the table feeds the
  mechanical pass. If the judge tool fails or returns artifact-form only (no
  scenario rows), the verdict records the loud line `judge skip →
  mechanical-only` — never a silent pass. Deep-read is waived for docs-tier
  tasks on that skip, and required for 🔴/high-risk tasks regardless.
- **Stage 2 — adversarial + quality**: unchanged — the judge never closes a
  review alone.

$@
