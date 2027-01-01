---
name: design-principles
description: Durable principles that you use to make decisions.
---

# /design-principles

Durable principles that you use to make decisions.

## What a principle is

A principle is a **decision rule**, not a value statement.

- Good: `P3 — When consistency conflicts with convenience, choose consistency, because a second way to do the same thing costs every future change.`
- Bad: `We value clean code.` (rules nothing out, so it is decoration)

A principle must be able to **rule something out**. If it can never say "no", delete it.

## Procedure

1. Read the project: README, lockfile, CI config, directory layout, the last 20 commits.
2. Draft **5–9 principles** as decision rules. Each one:
   - `ID`: `P1`, `P2`, ...
   - `Rule`: `When A conflicts with B, choose A, because C.`
   - `Ruled out`: what this rules out — the option you are prepared to give up.
   - `Source`: why this project should hold this (link a past decision, an incident, a constraint).
3. Interview the operator **only on tradeoffs**, never on values. Present each draft rule as a binary: "when X and Y conflict, I pick X. Change it?"
4. Wait for an explicit yes before writing. If the operator is absent, keep the file in `status: proposed`.
5. Write `PRINCIPLES.md` at the project root, and append a dated changelog entry for every future change.

## Required output

The task must end by naming **the principle that changed a decision** (for example, `P3 ruled out the second config loader`). A summary with no principle named has failed this skill.

## Guardrails

- Never add a principle to justify a decision you already made. If the rules do not cover it, stop and ask.
- Never edit an approved principle to match the change. Propose the new rule in the change, and let the operator approve the diff.
- Every principle carries a stable ID. Research notes cite IDs; they do not paraphrase.
- No principle may be a tautology ("prefer better solutions").

## Template — `PRINCIPLES.md`

```markdown
# Design Principles

status: proposed | approved
last-updated: YYYY-MM-DD

## P1 — <short name>
Rule: When <A> conflicts with <B>, choose <A>, because <reason>.
Ruled out: <the option this gives up>
Source: <link / incident / constraint>
```

## Example decision run

> Ask: "Add a second config loader for `.env.local`."
> Apply `P3` (one way to configure): the rule picks consistency over convenience, so the second loader is refused before any code is written.
