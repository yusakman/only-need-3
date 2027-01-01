export type Skill = {
  slug: string;
  name: string;
  command: string;
  tagline: string;
  question: string;
  artifact: string;
  color: string;
  accent: string;
  icon: string;
  short: string;
  body: string;
  example: string;
};

const DESIGN_PRINCIPLES_BODY = `# /design-principles

Durable principles that you use to make decisions.

## What a principle is

A principle is a **decision rule**, not a value statement.

- Good: \`P3 — When consistency conflicts with convenience, choose consistency, because a second way to do the same thing costs every future change.\`
- Bad: \`We value clean code.\` (rules nothing out, so it is decoration)

A principle must be able to **rule something out**. If it can never say "no", delete it.

## Procedure

1. Read the project: README, lockfile, CI config, directory layout, the last 20 commits.
2. Draft **5–9 principles** as decision rules. Each one:
   - \`ID\`: \`P1\`, \`P2\`, ...
   - \`Rule\`: \`When A conflicts with B, choose A, because C.\`
   - \`Ruled out\`: what this rules out — the option you are prepared to give up.
   - \`Source\`: why this project should hold this (link a past decision, an incident, a constraint).
3. Interview the operator **only on tradeoffs**, never on values. Present each draft rule as a binary: "when X and Y conflict, I pick X. Change it?"
4. Wait for an explicit yes before writing. If the operator is absent, keep the file in \`status: proposed\`.
5. Write \`PRINCIPLES.md\` at the project root, and append a dated changelog entry for every future change.

## Required output

The task must end by naming **the principle that changed a decision** (for example, \`P3 ruled out the second config loader\`). A summary with no principle named has failed this skill.

## Guardrails

- Never add a principle to justify a decision you already made. If the rules do not cover it, stop and ask.
- Never edit an approved principle to match the change. Propose the new rule in the change, and let the operator approve the diff.
- Every principle carries a stable ID. Research notes cite IDs; they do not paraphrase.
- No principle may be a tautology ("prefer better solutions").

## Template — \`PRINCIPLES.md\`

\`\`\`markdown
# Design Principles

status: proposed | approved
last-updated: YYYY-MM-DD

## P1 — <short name>
Rule: When <A> conflicts with <B>, choose <A>, because <reason>.
Ruled out: <the option this gives up>
Source: <link / incident / constraint>
\`\`\`

## Example decision run

> Ask: "Add a second config loader for \`.env.local\`."
> Apply \`P3\` (one way to configure): the rule picks consistency over convenience, so the second loader is refused before any code is written.
`;

const PROJECT_GOALS_BODY = `# /project-goals

How do you measure success of the overall project and its subsystems?

## What a goal is

A goal is a number an agent can read at 2 a.m., without a human eyeballing it.

- Good: \`G2 — Cold start: p95 ≤ 400 ms on the reference fixture. Baseline: 690 ms (measured 2026-12-30). Guardrail: bundle size ≤ 210 kB. Read with: npm run bench:startup.\`
- Bad: \`Make it faster.\` or \`Improve UX.\`

## Procedure

1. Ask for the project's **3–5 top-level goals**. Each one gets:
   - \`ID\`: \`G1\`, \`G2\`, ...
   - \`Metric\`: the single number that says it worked.
   - \`Baseline\`: the number **as measured**, with the date. Never the number you remember.
   - \`Target\`: the threshold, written as a comparison.
   - \`Guardrail\`: the metric this change must not break while chasing the target.
   - \`Read\`: the exact command, file, or dashboard that produces the number.
2. Break each top-level goal into **subsystem goals** that trace up to it (\`G2.1\`, \`G2.2\`, ...). A subsystem goal that does not trace to a top-level goal is either a new top-level goal or is cut.
3. Run the read command for each baseline. If it cannot be run, the goal is \`status: unmeasured\` and is not a goal yet — it is a wish.
4. Wait for explicit approval, then write \`GOALS.md\`.

## Required output

The task must report **before/after numbers with the guardrail**, produced by running the read command, not by reasoning about the code. "Should improve" is not an output.

## Guardrails

- A goal with no guardrail is rejected, and a guardrail of \`none\` is a check failure.
- Baselines older than the last release are stale: re-measure before judging.
- Never rewrite the target at evaluation time. The target is fixed **before** the change.
- If the metric moved but the read command was not run, the change is \`unverified\`, not \`done\`.

## Template — \`GOALS.md\`

\`\`\`markdown
# Project Goals

status: proposed | approved
last-updated: YYYY-MM-DD

## G1 — <name>
Metric: <the one number>
Baseline: <value> (measured YYYY-MM-DD, <commit>)
Target: <value> — <comparison, e.g. ≤ / ≥>
Guardrail: <metric that must not regress>
Read: \`<command>\`

### G1.1 — <subsystem>
Metric: ...
Baseline: ...
Target: ...
Guardrail: ...
Read: \`...\`
\`\`\`
`;

const EMPIRICAL_RESEARCH_BODY = `# /empirical-research

Research new asks and ideas against your principles and skills, empirically checked.

## What this is

Before anything is built, an ask gets checked against \`PRINCIPLES.md\` and \`GOALS.md\`, then tested with the **cheapest experiment that could prove it wrong**. The output is a written verdict with evidence.

## Procedure

1. **Restate the ask** in one sentence, as a falsifiable claim. "Add a cache" becomes "a cache reduces G1 p95 by ≥ 30% without breaking G3."
2. **Check it against the principles.** Cite the IDs it must satisfy: \`Satisfies P3, P7; conflicts with P5.\`
3. **Check it against the goals.** Name the goal it should move, and the bar it must clear **before you test it**: \`G1 target: p95 ≤ 80 ms, guardrail: no regressions.\`
4. **Run the cheapest check that could say no.** A grep, a benchmark on 100 rows, a 20-line spike, a reading of the dependency's source — not a full build.
5. **Record the result** in \`docs/research/YYYY-MM-DD-<slug>.md\`, then end with exactly one verdict.

## The four verdicts

| Verdict | Meaning |
|---|---|
| \`ADOPT\` | Evidence meets the bar and no principle is violated. Build it. |
| \`ADAPT\` | The core is right, but the shape violates a principle or misses a guardrail. Say the shape. |
| \`REJECT\` | Evidence misses the bar or a principle forbids it. Record why so it does not return without new evidence. |
| \`ASK\` | The decision turns on a rule that does not exist yet. Name the rule that needs a human's approval. |

A summary with no verdict has failed this skill. Exactly one verdict, not a list of options.

## Required output — research note

\`\`\`markdown
# <slug> — YYYY-MM-DD

**Ask:** <one sentence>
**Claim:** <falsifiable statement>
**Principles:** satisfies P3, P7; conflicts with P5
**Goal bar:** G1: p95 ≤ 80 ms, guardrail: bundle ≤ 210 kB
**Experiment:** <cheapest check that could fail>
**Observed:** <what actually happened — command, output, number>
**Verdict:** ADOPT | ADAPT | REJECT | ASK
**Consequence:** <what happens next, incl. the rule to propose if ASK>
\`\`\`

## Guardrails

- Never cite a principle or goal ID that is not in \`PRINCIPLES.md\` / \`GOALS.md\`. Cite the rule that exists; if a new one is needed, that is an \`ASK\`.
- Never change the bar after seeing the result. Rewriting the threshold to match the measurement is treated as failure, not success.
- Never claim a number you did not produce. Reuse of an old measurement is labelled with its date and commit.
- If the ask is an \`ASK\`, do not build it. Name the missing rule, and wait.
`;

export const SKILLS: Skill[] = [
  {
    slug: 'design-principles',
    name: 'design-principles',
    command: '/design-principles',
    tagline: 'Durable principles that you use to make decisions.',
    question: 'How do we decide when valid options conflict?',
    artifact: 'PRINCIPLES.md',
    color: '#7c5cff',
    accent: 'rgba(124, 92, 255, 0.14)',
    icon: 'compass',
    short: 'Trade-off criteria: the rule that picks a side.',
    example:
      '“When consistency conflicts with convenience, choose consistency, because a second way to do the same thing costs every future change.”',
    body: DESIGN_PRINCIPLES_BODY,
  },
  {
    slug: 'project-goals',
    name: 'project-goals',
    command: '/project-goals',
    tagline: 'How do you measure success of the overall project and its subsystems?',
    question: 'How do we know it actually worked?',
    artifact: 'GOALS.md',
    color: '#14b8a6',
    accent: 'rgba(20, 184, 166, 0.14)',
    icon: 'target',
    short: 'Success metrics: number, baseline, target, guardrail.',
    example:
      '“Cold start p95 ≤ 400 ms. Baseline 690 ms (measured 2026-12-30). Guardrail: bundle ≤ 210 kB. Read with: npm run bench:startup.”',
    body: PROJECT_GOALS_BODY,
  },
  {
    slug: 'empirical-research',
    name: 'empirical-research',
    command: '/empirical-research',
    tagline: 'Research new asks and ideas against your principles and skills, empirically checked.',
    question: 'Should we do this new thing? Prove it, cheaply.',
    artifact: 'docs/research/*.md',
    color: '#f59e0b',
    accent: 'rgba(245, 158, 11, 0.14)',
    icon: 'flask',
    short: 'Empirical grounding: the cheapest test that could say no.',
    example:
      '“Ask: add a cache. Bar: G1 p95 ≤ 80 ms, guardrail no regressions. Experiment: 20-line spike on 100 rows. Verdict: ADAPT.”',
    body: EMPIRICAL_RESEARCH_BODY,
  },
];

export const SKILL_BY_SLUG = Object.fromEntries(SKILLS.map((s) => [s.slug, s]));

export function skillMarkdown(slug: string): string | undefined {
  const s = SKILL_BY_SLUG[slug];
  if (!s) return undefined;
  const frontmatter = `---\nname: ${s.name}\ndescription: ${s.tagline}\n---\n\n`;
  return frontmatter + s.body;
}
