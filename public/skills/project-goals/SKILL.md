---
name: project-goals
description: How do you measure success of the overall project and its subsystems?
---

# /project-goals

How do you measure success of the overall project and its subsystems?

## What a goal is

A goal is a number an agent can read at 2 a.m., without a human eyeballing it.

- Good: `G2 — Cold start: p95 ≤ 400 ms on the reference fixture. Baseline: 690 ms (measured 2026-12-30). Guardrail: bundle size ≤ 210 kB. Read with: npm run bench:startup.`
- Bad: `Make it faster.` or `Improve UX.`

## Procedure

1. Ask for the project's **3–5 top-level goals**. Each one gets:
   - `ID`: `G1`, `G2`, ...
   - `Metric`: the single number that says it worked.
   - `Baseline`: the number **as measured**, with the date. Never the number you remember.
   - `Target`: the threshold, written as a comparison.
   - `Guardrail`: the metric this change must not break while chasing the target.
   - `Read`: the exact command, file, or dashboard that produces the number.
2. Break each top-level goal into **subsystem goals** that trace up to it (`G2.1`, `G2.2`, ...). A subsystem goal that does not trace to a top-level goal is either a new top-level goal or is cut.
3. Run the read command for each baseline. If it cannot be run, the goal is `status: unmeasured` and is not a goal yet — it is a wish.
4. Wait for explicit approval, then write `GOALS.md`.

## Required output

The task must report **before/after numbers with the guardrail**, produced by running the read command, not by reasoning about the code. "Should improve" is not an output.

## Guardrails

- A goal with no guardrail is rejected, and a guardrail of `none` is a check failure.
- Baselines older than the last release are stale: re-measure before judging.
- Never rewrite the target at evaluation time. The target is fixed **before** the change.
- If the metric moved but the read command was not run, the change is `unverified`, not `done`.

## Template — `GOALS.md`

```markdown
# Project Goals

status: proposed | approved
last-updated: YYYY-MM-DD

## G1 — <name>
Metric: <the one number>
Baseline: <value> (measured YYYY-MM-DD, <commit>)
Target: <value> — <comparison, e.g. ≤ / ≥>
Guardrail: <metric that must not regress>
Read: `<command>`

### G1.1 — <subsystem>
Metric: ...
Baseline: ...
Target: ...
Guardrail: ...
Read: `...`
```
