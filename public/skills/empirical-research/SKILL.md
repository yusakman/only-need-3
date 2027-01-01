---
name: empirical-research
description: Research new asks and ideas against your principles and skills, empirically checked.
---

# /empirical-research

Research new asks and ideas against your principles and skills, empirically checked.

## What this is

Before anything is built, an ask gets checked against `PRINCIPLES.md` and `GOALS.md`, then tested with the **cheapest experiment that could prove it wrong**. The output is a written verdict with evidence.

## Procedure

1. **Restate the ask** in one sentence, as a falsifiable claim. "Add a cache" becomes "a cache reduces G1 p95 by ≥ 30% without breaking G3."
2. **Check it against the principles.** Cite the IDs it must satisfy: `Satisfies P3, P7; conflicts with P5.`
3. **Check it against the goals.** Name the goal it should move, and the bar it must clear **before you test it**: `G1 target: p95 ≤ 80 ms, guardrail: no regressions.`
4. **Run the cheapest check that could say no.** A grep, a benchmark on 100 rows, a 20-line spike, a reading of the dependency's source — not a full build.
5. **Record the result** in `docs/research/YYYY-MM-DD-<slug>.md`, then end with exactly one verdict.

## The four verdicts

| Verdict | Meaning |
|---|---|
| `ADOPT` | Evidence meets the bar and no principle is violated. Build it. |
| `ADAPT` | The core is right, but the shape violates a principle or misses a guardrail. Say the shape. |
| `REJECT` | Evidence misses the bar or a principle forbids it. Record why so it does not return without new evidence. |
| `ASK` | The decision turns on a rule that does not exist yet. Name the rule that needs a human's approval. |

A summary with no verdict has failed this skill. Exactly one verdict, not a list of options.

## Required output — research note

```markdown
# <slug> — YYYY-MM-DD

**Ask:** <one sentence>
**Claim:** <falsifiable statement>
**Principles:** satisfies P3, P7; conflicts with P5
**Goal bar:** G1: p95 ≤ 80 ms, guardrail: bundle ≤ 210 kB
**Experiment:** <cheapest check that could fail>
**Observed:** <what actually happened — command, output, number>
**Verdict:** ADOPT | ADAPT | REJECT | ASK
**Consequence:** <what happens next, incl. the rule to propose if ASK>
```

## Guardrails

- Never cite a principle or goal ID that is not in `PRINCIPLES.md` / `GOALS.md`. Cite the rule that exists; if a new one is needed, that is an `ASK`.
- Never change the bar after seeing the result. Rewriting the threshold to match the measurement is treated as failure, not success.
- Never claim a number you did not produce. Reuse of an old measurement is labelled with its date and commit.
- If the ask is an `ASK`, do not build it. Name the missing rule, and wait.
