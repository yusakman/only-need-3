# only-need-3

An explainer site + hosted MCP server for [@poteto's three elemental agent skills](https://x.com/poteto/status/2137630422595231887):

| Skill | Question it answers | Maintains |
|---|---|---|
| `/design-principles` | How do we decide when tradeoffs conflict? | `PRINCIPLES.md` |
| `/project-goals` | How do we know it worked — overall and per subsystem? | `GOALS.md` |
| `/empirical-research` | Should we do this new thing? Prove it, cheaply. | `docs/research/*.md` |

> The original `SKILL.md` files are not public yet. This repo ships a clean-room implementation of the three skills as described in the post. The rule IDs, the four verdicts (`ADOPT`/`ADAPT`/`REJECT`/`ASK`), the templates, and the guardrails are **our** operationalization, not poteto's. Not affiliated with or endorsed by poteto.

## What's in the box

- **Static Astro site** (`src/pages/index.astro`) — explains the thesis, the closed loop, and per-client MCP setup.
- **Copy-paste prompts** — full protocol, short version, and agent hand-off prompt.
- **MCP auto-config** — a hosted remote MCP server (Streamable HTTP) at `/mcp`, plus copy-ready config blocks for 10 clients (Claude Code, Cursor/Grok Build, Codex CLI, VS Code, Gemini CLI, Devin Desktop/Windsurf, Claude Desktop, Zed, OpenCode, Kiro) and an "auto-install" prompt the agent can run to add the server itself.
- **The three `SKILL.md` files** — served at `/skills/<slug>/SKILL.md` and `/api/skills/<slug>`.
- **Cloudflare Worker** (`src/worker.ts`) — serves `/mcp` (MCP server) and `/api/skills/*`, everything else comes from static assets.

### Why "auto config MCP" is possible

What a browser cannot do: write to your local filesystem. What *can*: your agent. So the site gives two paths:

1. **Let the agent do it** — copy the auto-install prompt into the agent. It knows its own config location, runs `claude mcp add …` or writes `.mcp.json`, then connects.
2. **One-click for you** — pick a client, copy the exact config block or CLI command, paste it.

The server itself is one URL: `https://<your-worker>/mcp` (Streamable HTTP, no auth).

## Routes

| Route | What |
|---|---|
| `/` | The site |
| `/mcp` | MCP server — tools: `design_principles`, `project_goals`, `empirical_research`, `get_skill_file` |
| `/api/skills/list` | JSON list of skills |
| `/api/skills/<slug>` | Raw `SKILL.md` |
| `/api/skills/index.json` | All three as JSON |
| `/skills/<slug>/SKILL.md` | Downloadable skill files |

## Dev

```bash
npm install
npm run dev            # Astro site → http://localhost:4321
npm run wrangler:dev   # Worker + assets (with /mcp) → http://127.0.0.1:8787
```

The site (`npm run dev`) does not serve `/mcp` — use `wrangler:dev` to test the MCP endpoint locally.

## Verify before a commit

```bash
npm run skills:sync    # regenerate public/skills/*/SKILL.md from src/lib/skills.ts
npm run build          # must succeed
```

`public/skills/*/SKILL.md` is generated — edit `src/lib/skills.ts`, never the static files.

## Deploy

```bash
npm run deploy         # astro build && wrangler deploy
```

`wrangler.jsonc` routes `/mcp` and `/api/*` to the Worker first (`run_worker_first`) and serves the rest from `./dist`. Static site needs no Astro adapter — the worker is only for the MCP/API routes.

The first deploy prints your real URL (it includes your workers.dev subdomain). Set it once so canonical/OG tags match:

```bash
npm run set-site -- https://only-need-3.<your-subdomain>.workers.dev
```

### Smoke-test the deployed MCP endpoint

```bash
curl -s -X POST https://<your-worker>.workers.dev/mcp \
  -H 'Content-Type: application/json' \
  -H 'Accept: application/json, text/event-stream' \
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":"2025-06-18","capabilities":{},"clientInfo":{"name":"curl","version":"1"}}}'
```

## Adding a client config

Edit `src/lib/clients.ts`. Each entry provides `snippet` (remote), `localSnippet` (stdio bridge via `npx -y mcp-remote`), optional `cli`, `configPath`, and `steps`. The configurator in `src/components/ClientConfigurator.astro` renders them automatically.

## Adding/editing skill content

Edit `src/lib/skills.ts` (served by the worker/MCP), then run `npm run skills:sync` to regenerate the downloadable static files at `public/skills/<slug>/SKILL.md`.
