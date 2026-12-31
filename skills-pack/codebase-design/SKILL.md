---
name: codebase-design
description: "Design and improve modules, boundaries, interfaces and data types with deep-module discipline. Use before a refactor, when a change spreads across many files, when asked to simplify a codebase, or when reviewing architecture."
---

# Codebase design

Design modules that hide complexity behind a small interface. Prefer deletion and clarified ownership over new layers. Apply this skill where the codebase has real modules and non-trivial logic.

## Vocabulary

- **Module:** any unit with an interface and an implementation. A function, class, package or service can be a module.
- **Interface:** everything a caller must know. This includes invariants, ordering, errors and side effects.
- **Depth:** the ratio of useful behavior to interface size. Deep modules hide a lot behind a small surface.
- **Seam:** a place where behavior can change without editing callers. A seam is useful when a second adapter varies there.
- **Adapter:** code that translates an external system to a narrow internal interface.
- **Locality:** the property that a change stays in one place. Locality beats clever reuse across unrelated features.

## Judge a change

1. Apply the deletion test. Does the change delete complexity or spread it to callers?
2. Check the interface cost. Count the new names, parameters, states and failure modes a caller must learn.
3. Check ownership. Each fact and state has one owner. One writer owns shared mutable state.
4. Check the seam. Do not add a seam until a real second adapter varies across it.
5. Check the reader. A new reader must find the source of a value and its writers in seconds.
6. Prefer the smallest clear change. Do not add an abstraction for one caller.

## Data and type discipline

- Make illegal states unrepresentable. Use discriminated unions instead of bags of optional fields.
- Parse external data once at the boundary. Trust the parsed types inside the module.
- Derive types from authoritative schemas. Do not maintain a second hand-written copy.
- Use branded types or constructors for validated primitives such as ids and paths.
- Handle every variant. Use an exhaustive check so a new variant fails to compile.
- Keep pure logic free of input, output, time and environment access. Pass values in as parameters.

## Subtract before you add

- Remove dead code, duplicate validators, pass-through wrappers and unused options first.
- Inline a helper with one caller when it hides a name the reader needs.
- Return values instead of mutating shared state when the caller can own the result.
- Delete a superseded API in the same change after you migrate its callers.
- Encode recurring corrections in structure: a type, lint rule, test or gate. Keep judgment calls in prose.

## Survey mode

When asked to improve architecture, survey first and do not refactor.

1. List candidates, biased toward recently changed and hard-to-change code.
2. Score each candidate with the deletion test and interface cost.
3. Present a short list with the strongest candidate first.
4. Grind the chosen candidate into a small plan with acceptance checks before editing.

## Stop

Stop when the design question is answered or the chosen refactor passes the repository gate. Return the recommendation, boundaries, trade-offs and evidence.
