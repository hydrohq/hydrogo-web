import { type DocSection, page, p, h2, h3, code, note, tip, table, ul, ol } from './types';

export const mcp: DocSection = {
  id: 'mcp',
  title: 'AI & MCP Agent Guide',
  pages: [
    page(
      'overview',
      'AI Control Plane & MCP',
      "How HydroGo's native Model Context Protocol (MCP) server enables AI coding agents to inspect, model, and mutate schemas at runtime.",
      p("HydroGo includes a built-in **Model Context Protocol (MCP)** server. This allows AI development agents — such as Google Antigravity, Cursor, Claude Code, and Codex — to introspect active collections, generate schema definitions, and mutate records in real time for MCP `schema_apply` calls without restarting the Go server."),
      p("Every action executed through the MCP interface respects tenant isolation boundaries, runs validations against content schemas, and writes cryptographic audit trails."),
      h2('Why Native MCP?'),
      ul(
        "**Dynamic MCP schema registration:** AI agents can call `schema_apply` via MCP to register new content types and routes at runtime; manual edits to `content-types/*.yaml` on disk take effect after restarting `hydro serve`.",
        "**Type-Safe Tool Contracts:** Agents communicate through structured JSON-RPC over stdio or HTTP/SSE, eliminating hallucinations and invalid SQL queries.",
        "**Cryptographic Ledger:** Every mutation is cryptographically hashed with SHA-256 in `hydro_audit_logs`, providing a hash-chained audit history of all agent modifications.",
      ),
      tip("You can inspect the complete MCP setup guide in the official repository at `docs/guides/mcp-agent-guide.md`."),
    ),

    page(
      'setup',
      'Connecting AI Agents',
      "Step-by-step instructions to configure Google Antigravity, Cursor, Claude Desktop, and Claude Code with HydroGo MCP in under 30 seconds.",
      h2('1. Admin Studio → AI Access (`/admin/ai-access`)'),
      p("Platform admins can configure and audit AI agents directly inside Admin Studio under **AI Access** (`v0.13.0+`):"),
      ul(
        "**Live MCP endpoint & 1-click configs:** Copy the Streamable HTTP endpoint (`GET/POST /api/v1/mcp`) or switch between ready-to-paste tabs for **Antigravity**, **Cursor**, **Claude Code**, and **Claude Desktop**.",
        "**Token management:** View active API keys and personal access tokens (prefix, scopes, last-used timestamp) and revoke any token immediately without touching the CLI.",
        "**Filtered AI audit trail:** Inspect AI/MCP write mutations (`actor_type=ai_agent`, `content.create/update/delete`, `content_type.defined`) backed by HydroGo's SHA-256 hash chain.",
      ),
      h2('2. Generate MCP Config via CLI'),
      p("When running as a daemon (`hydro serve`), HydroGo exposes MCP over **Streamable HTTP (`2025-03-26`) & SSE** at `GET /api/v1/mcp` and `POST /api/v1/mcp`. Generate ready-to-paste `mcpServers` JSON snippets directly from your project root:"),
      code('bash', `# Local stdio config (picks up config.yaml automatically if present)
hydro mcp config --config config.yaml

# Remote / local HTTP Streamable MCP config (for Antigravity & hosted instances)
hydro mcp config --url http://localhost:8080/api/v1/mcp`),
      h2('2. Client Configuration'),
      h3('Google Antigravity'),
      p("Antigravity automatically discovers `AGENTS.md` and `.agents/skills/*/SKILL.md` in any workspace initialized with `hydro new` or `hydro agents init`. Add HydroGo MCP globally in `~/.gemini/config/mcp_config.json` using either Streamable HTTP (recommended while `hydro serve` is running) or stdio:"),
      code('json', `{
  "mcpServers": {
    "hydrogo": {
      "url": "http://localhost:8080/api/v1/mcp"
    }
  }
}`),
      p("Or use local stdio transport (`hydro mcp config --config /abs/path/to/config.yaml`) and check **Additional Options (...) > MCP Servers** inside Antigravity to verify connected tools."),
      h3('Cursor'),
      p("Add the configuration to `.cursor/mcp.json` in your project root or configure in **Cursor Settings > Features > MCP**:"),
      ul(
        "**Name:** `hydrogo`",
        "**Type:** `command`",
        "**Command:** `hydro mcp`",
      ),
      h3('Claude Desktop'),
      p("Add the `hydrogo` server block to your `claude_desktop_config.json`:"),
      ul(
        "**macOS:** `~/Library/Application Support/Claude/claude_desktop_config.json`",
        "**Windows:** `%APPDATA%\\Claude\\claude_desktop_config.json`",
        "**Linux:** `~/.config/Claude/claude_desktop_config.json`",
      ),
      h3('Claude Code (CLI)'),
      p("Connect HydroGo directly from the command line:"),
      code('bash', "claude mcp add hydrogo -- hydro mcp --config config.yaml"),
      h2('3. Project Instructions & Agent Skills (`hydro agents init`)'),
      p("`hydro new` automatically writes `AGENTS.md`, `CLAUDE.md` (`@AGENTS.md`), `.mcp.json`, and 5 focused skill files under `.agents/skills/` so coding agents follow your exact project layout, database dialect, CSRF rules, and validation CLI."),
      p("Add or refresh these files in any existing workspace:"),
      code('bash', `hydro agents init --preset saas
# Writes AGENTS.md, CLAUDE.md, .mcp.json, and:
#   .agents/skills/hydrogo-schemas/SKILL.md
#   .agents/skills/hydrogo-api-and-sdk/SKILL.md
#   .agents/skills/hydrogo-auth-and-security/SKILL.md
#   .agents/skills/hydrogo-databases-and-deploy/SKILL.md
#   .agents/skills/hydrogo-mcp-and-testing/SKILL.md`),
    ),

    page(
      'tools-and-security',
      'Available Tools & Audit',
      "The core tools exposed by HydroGo's MCP server and the SHA-256 cryptographic audit chain.",
      h2('Core MCP Tools'),
      table(
        ['Tool Name', 'Alias', 'Description'],
        ['`list_content_types`', '`schema_list`', 'Introspects all active collection schemas, field validations, and declarative access rules.'],
        ['`define_content_type`', '`schema_apply`', 'Dynamically creates or updates a YAML collection schema at runtime without server restart.'],
        ['`query_collection`', '`content_query`', 'Queries records in any collection with filtering, sorting, pagination, and full-text search.'],
        ['`mutate_record`', '`content_mutate`', 'Creates, updates, or deletes records in dynamic collections with cryptographic audit logging.'],
        ['`system_info`', '—', 'Inspects runtime status, registered content types, active tenant, and audit chain status.'],
        ['`system_verify_audit`', '—', 'Runs cryptographic SHA-256 chain verification on `hydro_audit_logs` to prove tamper-evident integrity.'],
        ['`workflow_list`', '—', 'Lists loaded YAML workflow definitions, triggers, and steps (when `workflows` module is active).'],
        ['`workflow_runs`', '—', 'Queries recent durable workflow runs with `workflow_id`, `status`, and `limit` filters (when `workflows` module is active).'],
      ),
      h2('Prompt Example: Dynamic Collection Scaffolding'),
      p("Give this prompt to Cursor or Claude Code:"),
      code('markdown', `Connect to HydroGo MCP. Create a new collection schema for 'vehicles' with fields:
- brand (text, required)
- model (text, required)
- daily_rate (number, required)
- available (boolean)

Then insert 2 sample rental cars.`),
      h2('What Happens Under the Hood'),
      ol(
        "The AI agent invokes `define_content_type` with the structured schema JSON.",
        "HydroGo writes `content-types/vehicles.yaml`, runs an atomic zero-downtime database migration across SQLite, Postgres, or MySQL, and registers `/api/v1/content/vehicles`.",
        "The agent calls `mutate_record` with `operation: \"create\"` to seed the initial rows.",
        "The new collection and records appear instantly inside the Svelte 5 Admin Studio under `/admin/content/vehicles` with zero build step.",
      ),
      h2('Cryptographic Audit Trail'),
      p("All agent mutations are recorded into the `hydro_audit_logs` ledger. Each log entry contains the actor identity, timestamp, JSON diff payload, and a SHA-256 hash chained to the previous entry (`hydro audit verify` checks chain integrity)."),
      note("To inspect agent mutations via CLI: `hydro audit list --limit 20 --json`"),
    ),
  ],
};
