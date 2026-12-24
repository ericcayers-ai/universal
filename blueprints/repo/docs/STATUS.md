# Planning status

Certainty classes for load-bearing claims. If a document reads more certain than its class, the
document is wrong.

## 1. Fixed

External constraints the project cannot change. Change mechanism: new fact, dated.

- [law, contract, platform limit or deadline, with source]

## 2. Safety commitments

Team commitments that protect users, money, privacy or evidence. Change mechanism: explicit dated
owner decision; never a casual config edit.

- [commitment, and the check that proves it]

## 3. Provisional design

Current design choices that may change. Change mechanism: ADR plus owner update.

- [choice, why it is provisional, ADR when accepted]

## 4. Open

Not decided; a trial or answer is pending. Each item names an owner and decision date.

- [question] - owner: [name] - decide by: [date]

## 5. How a choice becomes firm

A provisional or open choice becomes fixed only when its owning spec is updated, an ADR is
recorded, and the relevant check in `scripts/gate.mjs` or tests covers it. Delete the old class row
in the same change.
