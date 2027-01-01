  import { copyText } from '../lib/copy';

  function setUpCopyButtons() {
    document.querySelectorAll<HTMLButtonElement>('.copy-btn').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const target = btn.getAttribute('data-copy-target');
        const text = target
          ? document.querySelector(target)?.textContent ?? ''
          : btn.getAttribute('data-copy') ?? '';
        await copyText(text);
        const old = btn.textContent;
        btn.classList.add('done');
        btn.textContent = 'Copied';
        setTimeout(() => {
          btn.classList.remove('done');
          btn.textContent = old;
        }, 1400);
      });
    });
  }

  setUpCopyButtons();

  // ---------- mobile nav ----------
  const navEl = document.querySelector<HTMLElement>('.nav');
  const navToggle = document.querySelector<HTMLButtonElement>('.nav-toggle');
  const navLinks = document.querySelectorAll<HTMLAnchorElement>('.nav-links a');
  if (navEl && navToggle) {
    const setOpen = (open: boolean) => {
      navEl.classList.toggle('nav-open', open);
      navToggle.setAttribute('aria-expanded', String(open));
    };
    navToggle.addEventListener('click', () => {
      setOpen(!navEl.classList.contains('nav-open'));
    });
    navLinks.forEach((a) => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') setOpen(false);
    });
    document.addEventListener('click', (e) => {
      if (!navEl.contains(e.target as Node)) setOpen(false);
    });
    window.matchMedia('(min-width: 761px)').addEventListener('change', (e) => {
      if (e.matches) setOpen(false);
    });
  }

  // ---------- prompt tabs ----------
  const promptTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-prompt-tab]'));
  const promptPanels = Array.from(document.querySelectorAll<HTMLElement>('[data-prompt-panel]'));
  promptTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const id = tab.getAttribute('data-prompt-tab');
      promptTabs.forEach((t) => t.setAttribute('aria-selected', String(t === tab)));
      promptPanels.forEach((p) => {
        p.hidden = p.getAttribute('data-prompt-panel') !== id;
      });
    });
  });

  // ---------- client configurator ----------
  const clientBtns = Array.from(document.querySelectorAll<HTMLButtonElement>('[data-client]'));
  const clientConfigs = JSON.parse(document.getElementById('client-configs')?.textContent || '{}');

  function renderClient(id: string) {
    const c = clientConfigs[id];
    if (!c) return;
    const origin = window.location.origin;
    const url = origin;

    clientBtns.forEach((b) => b.setAttribute('aria-selected', String(b.getAttribute('data-client') === id)));

    const fill = (v: string) => String(v).replaceAll('__ORIGIN__', origin);

    const set = (sel: string, text: string) => {
      const el = document.querySelector<HTMLElement>(sel);
      if (el) el.textContent = text;
    };
    set('#client-title', c.name);
    set('#client-detected-value', c.detected);
    set('#client-intro', c.intro);
    set('#client-path', c.configPath);
    set('#client-label', c.configLabel);
    set('#client-config', fill(c.snippet));
    set('#client-local', fill(c.localSnippet));

    const stepsEl = document.getElementById('client-steps');
    if (stepsEl) {
      stepsEl.innerHTML = '';
      (c.steps as string[]).forEach((s) => {
        const li = document.createElement('li');
        li.textContent = s;
        stepsEl.appendChild(li);
      });
    }

    const cliBlock = document.getElementById('client-cli-block');
    const cliLabel = document.getElementById('client-cli-label');
    const cliCode = document.getElementById('client-cli');
    if (cliBlock && cliLabel && cliCode) {
      if (c.cli) {
        cliBlock.hidden = false;
        cliLabel.textContent = c.cliLabel || 'CLI';
        cliCode.textContent = fill(c.cli);
      } else {
        cliBlock.hidden = true;
      }
    }

    const note = document.getElementById('client-note');
    if (note) {
      if (c.note) {
        note.hidden = false;
        note.textContent = c.note;
      } else {
        note.hidden = true;
      }
    }

    const docs = document.querySelector<HTMLAnchorElement>('#client-docs');
    if (docs) docs.href = c.docs;
  }

  clientBtns.forEach((b) => b.addEventListener('click', () => renderClient(b.getAttribute('data-client')!)));
  if (clientBtns.length) renderClient(clientBtns.find((b) => b.getAttribute('aria-selected') === 'true')?.getAttribute('data-client') || clientBtns[0].getAttribute('data-client')!);

  // ---------- agent-install prompt ----------
  const agentPromptEl = document.getElementById('agent-install-prompt');
  if (agentPromptEl) {
    const origin = window.location.origin;
    agentPromptEl.textContent = `Install the "only-need-3" MCP server in my agent and then use its three skills.

1. Add this remote MCP server (Streamable HTTP) to my agent's MCP config:
   name: only-need-3
   url: ${origin}/mcp

   If you can edit your own MCP config file, do it. If you are a CLI agent, run the equivalent of:
   - Claude Code:  claude mcp add --transport http only-need-3 ${origin}/mcp --scope user
   - Codex CLI:    codex mcp add only-need-3 --url ${origin}/mcp
   - Cursor:       write {"mcpServers":{"only-need-3":{"type":"http","url":"${origin}/mcp"}}} to ~/.cursor/mcp.json
   - Claude Desktop: bridge locally with npx -y mcp-remote ${origin}/mcp

2. Verify the connection and list the tools. You should see: design_principles, project_goals, empirical_research, get_skill_file.

3. Call all three skill tools now (design_principles, project_goals, empirical_research) and follow them for the rest of this project:
   - /design-principles  -> creates PRINCIPLES.md (decision rules, stable IDs)
   - /project-goals      -> creates GOALS.md (metric, measured baseline, target, guardrail, read command)
   - /empirical-research -> checks every new ask against both, ends in ADOPT / ADAPT / REJECT / ASK

Start with /design-principles: read this project, draft 5-9 decision rules, and ask me to approve them before writing PRINCIPLES.md.`;
  }
