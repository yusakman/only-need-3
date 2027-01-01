export type TransportKind = 'http' | 'stdio';

export type ClientConfig = {
  id: string;
  name: string;
  vendor: string;
  transport: TransportKind;
  detected: string;
  intro: string;
  note?: string;
  steps: string[];
  configPath: string;
  configLabel: string;
  snippet: (url: string) => string;
  localSnippet: (url: string) => string;
  cliLabel?: string;
  cli?: (url: string) => string;
  docs: string;
};

const json = (v: unknown) => JSON.stringify(v, null, 2);

const portable = (url: string) =>
  json({
    mcpServers: {
      'only-need-3': { type: 'http', url: `${url}/mcp` },
    },
  });

const bridge = (url: string) =>
  json({
    mcpServers: {
      'only-need-3': { command: 'npx', args: ['-y', 'mcp-remote', `${url}/mcp`] },
    },
  });

export const CLIENTS: ClientConfig[] = [
  {
    id: 'claude-code',
    name: 'Claude Code',
    vendor: 'Anthropic',
    transport: 'http',
    detected: 'claude mcp list',
    intro:
      'One command registers the hosted server. Default scope is local; --scope user makes it available in every project, --scope project writes .mcp.json for the team.',
    steps: [
      'Run the CLI command below (or copy the .mcp.json block for project scope).',
      'Run claude mcp list — you should see only-need-3 with a ✔ Connected status.',
      'Start a session: the design_principles, project_goals and empirical_research tools are available.',
    ],
    configPath: '~/.claude.json (user/local) or .mcp.json (project)',
    configLabel: '.mcp.json',
    snippet: portable,
    localSnippet: bridge,
    cliLabel: 'claude mcp add',
    cli: (url) => `claude mcp add --transport http only-need-3 ${url}/mcp --scope user`,
    docs: 'https://code.claude.com/docs/en/mcp',
  },
  {
    id: 'cursor',
    name: 'Cursor / Grok Build',
    vendor: 'xAI',
    transport: 'http',
    detected: '~/.cursor/mcp.json · .cursor/mcp.json',
    intro:
      'Cursor reads mcpServers from .cursor/mcp.json in the project, or ~/.cursor/mcp.json for every project. The CLI and editor share the same file, and the project entry wins on name conflicts.',
    steps: [
      'Create or open ~/.cursor/mcp.json (user scope) or .cursor/mcp.json (project scope).',
      'Paste the mcpServers block below and save.',
      'Reload the Agents Window or run agent mcp list to confirm only-need-3 is loaded.',
    ],
    configPath: '~/.cursor/mcp.json or .cursor/mcp.json',
    configLabel: '.cursor/mcp.json',
    snippet: portable,
    localSnippet: bridge,
    cliLabel: 'manual file edit',
    docs: 'https://docs.grok.com/build/agents-window/mcp',
  },
  {
    id: 'codex',
    name: 'Codex CLI',
    vendor: 'OpenAI',
    transport: 'http',
    detected: 'codex mcp list',
    intro:
      'Codex is the one major client that uses TOML. Each server is a [mcp_servers.<name>] table in ~/.codex/config.toml; a url makes it Streamable HTTP, a command makes it stdio.',
    steps: [
      'Run the CLI command below, which writes to ~/.codex/config.toml.',
      'Or paste the TOML table into ~/.codex/config.toml (user) or .codex/config.toml (trusted project).',
      'Run codex mcp list to confirm the server is present.',
    ],
    configPath: '~/.codex/config.toml (user) or .codex/config.toml (trusted projects)',
    configLabel: '~/.codex/config.toml',
    snippet: (url) => `[mcp_servers.only-need-3]\nurl = "${url}/mcp"\n`,
    localSnippet: (url) =>
      `[mcp_servers.only-need-3]\ncommand = "npx"\nargs = ["-y", "mcp-remote", "${url}/mcp"]\n`,
    cliLabel: 'codex mcp add',
    cli: (url) => `codex mcp add only-need-3 --url ${url}/mcp`,
    docs: 'https://developers.openai.com/codex/mcp',
  },
  {
    id: 'vscode',
    name: 'VS Code',
    vendor: 'Microsoft',
    transport: 'http',
    detected: '.mcp.json · ~/.copilot/mcp-config.json',
    intro:
      'VS Code uses the portable .mcp.json format with an mcpServers root key, shared with Claude Code. The older local harness used .vscode/mcp.json with a servers key and type: "http".',
    steps: [
      'Create .mcp.json in the workspace root.',
      'Paste the mcpServers block below and save.',
      'Open the MCP server list in Copilot Chat — only-need-3 should show its four tools.',
    ],
    configPath: '.mcp.json (project) or ~/.copilot/mcp-config.json (user)',
    configLabel: '.mcp.json',
    snippet: portable,
    localSnippet: bridge,
    docs: 'https://code.visualstudio.com/docs/copilot/customization/mcp-servers',
  },
  {
    id: 'gemini',
    name: 'Gemini CLI',
    vendor: 'Google',
    transport: 'http',
    detected: '~/.gemini/settings.json · .gemini/settings.json',
    intro:
      'Gemini CLI keeps servers under mcpServers in its settings.json. The docs use httpUrl for the remote URL; current builds also accept url + type.',
    steps: [
      'Create or open ~/.gemini/settings.json (user) or .gemini/settings.json (project).',
      'Merge the mcpServers block below into the existing JSON object.',
      'Run /mcp inside Gemini CLI to confirm only-need-3 is listed.',
    ],
    configPath: '~/.gemini/settings.json or .gemini/settings.json',
    configLabel: '.gemini/settings.json',
    snippet: (url) => json({ mcpServers: { 'only-need-3': { httpUrl: `${url}/mcp` } } }),
    localSnippet: bridge,
    docs: 'https://github.com/google-gemini/gemini-cli/blob/main/docs/tools/mcp-server.md',
  },
  {
    id: 'devin',
    name: 'Devin Desktop (Windsurf)',
    vendor: 'Cognition',
    transport: 'http',
    detected: '~/.config/devin/mcp_config.json',
    intro:
      'Windsurf is now Devin Desktop. Servers live in mcp_config.json under mcpServers, with serverUrl or url for remote servers.',
    steps: [
      'Open ~/.config/devin/mcp_config.json (Windsurf: ~/.codeium/windsurf/mcp_config.json).',
      'Merge the mcpServers block below.',
      'Refresh the MCP server list in the Cascade/devin settings panel.',
    ],
    configPath: '~/.config/devin/mcp_config.json',
    configLabel: 'mcp_config.json',
    snippet: (url) => json({ mcpServers: { 'only-need-3': { serverUrl: `${url}/mcp` } } }),
    localSnippet: bridge,
    docs: 'https://docs.windsurf.com/windsurf/mcp',
  },
  {
    id: 'claude-desktop',
    name: 'Claude Desktop',
    vendor: 'Anthropic',
    transport: 'stdio',
    detected: 'claude_desktop_config.json',
    intro:
      'Claude Desktop is designed for local (stdio) servers. Either add the hosted endpoint as a remote connector in Settings → Connectors, or bridge it locally with mcp-remote.',
    steps: [
      'Open claude_desktop_config.json (macOS: ~/Library/Application Support/Claude/; Windows: %APPDATA%\\Claude\\).',
      'Paste the stdio block below (it runs npx mcp-remote to the hosted endpoint).',
      'Restart Claude Desktop; the tools appear under the only-need-3 server.',
    ],
    configPath:
      'macOS: ~/Library/Application Support/Claude/claude_desktop_config.json · Windows: %APPDATA%\\Claude\\claude_desktop_config.json',
    configLabel: 'claude_desktop_config.json',
    snippet: bridge,
    localSnippet: bridge,
    docs: 'https://modelcontextprotocol.io/quickstart/user',
  },
  {
    id: 'zed',
    name: 'Zed',
    vendor: 'Zed Industries',
    transport: 'http',
    detected: 'settings.json · context_servers',
    intro:
      'Zed keeps MCP servers under the context_servers key in its settings file, not mcpServers. Remote servers take a url directly.',
    steps: [
      'Open Zed settings (cmd-, → Settings).',
      'Merge the context_servers block below into the settings JSON.',
      'Open the Agent Panel → settings → MCP to confirm the server is active.',
    ],
    configPath: 'Zed settings.json (context_servers)',
    configLabel: 'settings.json',
    snippet: (url) => json({ context_servers: { 'only-need-3': { url: `${url}/mcp` } } }),
    localSnippet: (url) =>
      json({
        context_servers: {
          'only-need-3': { command: { path: 'npx', args: ['-y', 'mcp-remote', `${url}/mcp`] } },
        },
      }),
    docs: 'https://zed.dev/docs/ai/mcp',
  },
  {
    id: 'opencode',
    name: 'OpenCode',
    vendor: 'SST',
    transport: 'http',
    detected: 'opencode.json · mcp',
    intro:
      'OpenCode uses an mcp key in opencode.json. Remote servers are declared with type: "remote" and a url.',
    steps: [
      'Create or open opencode.json (project) or ~/.config/opencode/opencode.json (user).',
      'Merge the mcp block below.',
      'Restart OpenCode; only-need-3 appears in the MCP list.',
    ],
    configPath: 'opencode.json (project) or ~/.config/opencode/opencode.json (user)',
    configLabel: 'opencode.json',
    snippet: (url) => json({ mcp: { 'only-need-3': { type: 'remote', url: `${url}/mcp` } } }),
    localSnippet: (url) =>
      json({ mcp: { 'only-need-3': { type: 'local', command: ['npx', '-y', 'mcp-remote', `${url}/mcp`] } } }),
    docs: 'https://opencode.ai/docs/mcp-servers/',
  },
  {
    id: 'kiro',
    name: 'Kiro',
    vendor: 'Amazon',
    transport: 'http',
    detected: '~/.kiro/settings/mcp.json',
    intro:
      'Kiro reads mcpServers from mcp.json in its settings folder, project or user scope.',
    steps: [
      'Create or open .kiro/settings/mcp.json (project) or ~/.kiro/settings/mcp.json (user).',
      'Paste the mcpServers block below.',
      'Open the MCP Servers panel in Kiro to confirm only-need-3 is connected.',
    ],
    configPath: '.kiro/settings/mcp.json or ~/.kiro/settings/mcp.json',
    configLabel: '.kiro/settings/mcp.json',
    snippet: portable,
    localSnippet: bridge,
    docs: 'https://kiro.dev/docs/mcp/',
  },
];
