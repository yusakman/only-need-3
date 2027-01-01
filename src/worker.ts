import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { WebStandardStreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  type CallToolResult,
  type Tool,
} from '@modelcontextprotocol/sdk/types.js';
import { SKILLS, SKILL_BY_SLUG, skillMarkdown } from './lib/skills';

type Env = {
  ASSETS: Fetcher;
};

const TOOLS: Tool[] = [
  {
    name: 'design_principles',
    description:
      'Get the /design-principles skill: durable decision rules for a project. Returns instructions for drafting PRINCIPLES.md (decision rules with stable IDs, tradeoff interview, required output). Call this before making a tradeoff decision or when asked to set up project principles.',
    inputSchema: {
      type: 'object',
      properties: {
        section: {
          type: 'string',
          enum: ['full', 'template'],
          description: 'full = entire skill; template = just the PRINCIPLES.md template.',
          default: 'full',
        },
      },
    },
  },
  {
    name: 'project_goals',
    description:
      'Get the /project-goals skill: how to measure success of the project and each subsystem. Returns instructions for drafting GOALS.md (metric, measured baseline, target, guardrail, read command) and the required before/after output.',
    inputSchema: {
      type: 'object',
      properties: {
        section: {
          type: 'string',
          enum: ['full', 'template'],
          description: 'full = entire skill; template = just the GOALS.md template.',
          default: 'full',
        },
      },
    },
  },
  {
    name: 'empirical_research',
    description:
      'Get the /empirical-research skill: research a new ask or idea against the project principles and goals, test it with the cheapest falsifying experiment, and end in exactly one verdict: ADOPT, ADAPT, REJECT, or ASK. Returns instructions and the research-note template.',
    inputSchema: {
      type: 'object',
      properties: {
        section: {
          type: 'string',
          enum: ['full', 'template'],
          description: 'full = entire skill; template = just the research note template.',
          default: 'full',
        },
        ask: {
          type: 'string',
          description: 'Optional: the new ask or idea to research. Echoed back as context.',
        },
      },
    },
  },
  {
    name: 'get_skill_file',
    description:
      'Download the raw SKILL.md for one of the three elemental skills by slug: design-principles, project-goals, empirical-research.',
    inputSchema: {
      type: 'object',
      properties: {
        slug: {
          type: 'string',
          enum: SKILLS.map((s) => s.slug),
        },
      },
      required: ['slug'],
    },
  },
];

function textContent(text: string): CallToolResult {
  return { content: [{ type: 'text', text }] };
}

function extractTemplate(body: string): string {
  const m = body.match(/```markdown\n([\s\S]*?)```/);
  return m ? m[1].trim() : body;
}

function runTool(name: string, args: Record<string, unknown>): CallToolResult {
  switch (name) {
    case 'design_principles': {
      const slug = 'design-principles';
      const skill = SKILL_BY_SLUG[slug];
      const text =
        args.section === 'template' ? extractTemplate(skill.body) : SKILLS.find((s) => s.slug === slug)!.body;
      return textContent(`# ${skill.command}\n\n${skill.tagline}\n\n${text}`);
    }
    case 'project_goals': {
      const slug = 'project-goals';
      const skill = SKILL_BY_SLUG[slug];
      const text =
        args.section === 'template' ? extractTemplate(skill.body) : SKILLS.find((s) => s.slug === slug)!.body;
      return textContent(`# ${skill.command}\n\n${skill.tagline}\n\n${text}`);
    }
    case 'empirical_research': {
      const slug = 'empirical-research';
      const skill = SKILL_BY_SLUG[slug];
      const text =
        args.section === 'template' ? extractTemplate(skill.body) : SKILLS.find((s) => s.slug === slug)!.body;
      const ask = typeof args.ask === 'string' && args.ask.trim() ? `\n\nAsk under research: ${args.ask.trim()}` : '';
      return textContent(`# ${skill.command}\n\n${skill.tagline}\n\n${text}${ask}`);
    }
    case 'get_skill_file': {
      const slug = String(args.slug ?? '');
      const md = skillMarkdown(slug);
      if (!md) {
        return { isError: true, content: [{ type: 'text', text: `Unknown skill: ${slug}` }] };
      }
      return textContent(md);
    }
    default:
      return { isError: true, content: [{ type: 'text', text: `Unknown tool: ${name}` }] };
  }
}

function createMcpServer(): Server {
  const server = new Server(
    {
      name: 'only-need-3',
      version: '1.0.0',
    },
    {
      capabilities: { tools: {} },
      instructions:
        'This server carries the three elemental agent skills from @poteto: /design-principles, /project-goals, and /empirical-research. Fetch a skill before making tradeoff decisions, declaring work done, or starting a non-trivial new ask.',
    },
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => ({ tools: TOOLS }));

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    const { name, arguments: args } = request.params;
    return runTool(name, (args ?? {}) as Record<string, unknown>);
  });

  return server;
}

async function handleMcp(request: Request): Promise<Response> {
  const cors = {
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Mcp-Session-Id, Mcp-Protocol-Version',
    'Access-Control-Expose-Headers': 'Mcp-Session-Id, Mcp-Protocol-Version',
  };

  if (request.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: cors });
  }

  if (request.method === 'GET' || request.method === 'HEAD') {
    return new Response(
      JSON.stringify({
        name: 'only-need-3',
        description: 'The three elemental agent skills: /design-principles, /project-goals, /empirical-research',
        transport: 'streamable-http',
        endpoint: '/mcp',
        tools: TOOLS.map((t) => t.name),
      }),
      { headers: { 'content-type': 'application/json', ...cors } },
    );
  }

  if (request.method === 'DELETE') {
    return new Response(null, { status: 204, headers: cors });
  }

  if (request.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405, headers: cors });
  }

  const server = createMcpServer();
  const transport = new WebStandardStreamableHTTPServerTransport({
    sessionIdGenerator: undefined,
    enableJsonResponse: true,
  });

  await server.connect(transport);
  const response = await transport.handleRequest(request);
  const headers = new Headers(response.headers);
  for (const [k, v] of Object.entries(cors)) headers.set(k, v);
  return new Response(response.body, { status: response.status, headers });
}

async function handleApi(request: Request, env: Env): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/api\/skills\/?/, '').replace(/\/$/, '');

  if (path === 'list') {
    return Response.json(
      SKILLS.map(({ slug, name, command, tagline, question, artifact, short }) => ({
        slug,
        name,
        command,
        tagline,
        question,
        artifact,
        short,
      })),
    );
  }

  if (path === 'index.json') {
    return Response.json(Object.fromEntries(SKILLS.map((s) => [s.slug, skillMarkdown(s.slug)])));
  }

  if (path) {
    const md = skillMarkdown(path);
    if (!md) return new Response('Not found', { status: 404 });
    return new Response(md, { headers: { 'content-type': 'text/markdown; charset=utf-8' } });
  }

  return Response.json({ endpoint: '/api/skills/<slug>', skills: SKILLS.map((s) => s.slug) });
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.pathname === '/mcp' || url.pathname === '/mcp/') {
      return handleMcp(request);
    }

    if (url.pathname.startsWith('/api/skills')) {
      return handleApi(request, env);
    }

    return env.ASSETS.fetch(request);
  },
};
