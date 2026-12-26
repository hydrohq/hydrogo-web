import { sections } from "../data/hydro-docs";
import type { Block, DocPage, DocSection } from "../data/hydro-docs/types";

function normalizeHref(href: string): string {
  if (href.startsWith("doc:")) {
    const clean = href.slice(4);
    return `https://hydrogo.dev/docs#${clean}`;
  }
  if (href.startsWith("#/docs/")) {
    const clean = href.slice(7);
    return `https://hydrogo.dev/docs#${clean}`;
  }
  return href;
}

function normalizeLinks(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\(doc:([^#)]+)(?:#([^)]+))?\)/g, (_match, label, path, heading) => {
      const anchor = heading ? `#${heading}` : "";
      return `[${label}](https://hydrogo.dev/docs#${path}${anchor})`;
    })
    .replace(/\[([^\]]+)\]\(#\/docs\/([^)]+)\)/g, (_match, label, path) => {
      return `[${label}](https://hydrogo.dev/docs#${path})`;
    });
}

function blockToMarkdown(block: Block): string {
  switch (block.type) {
    case "p":
      return `${normalizeLinks(block.text)}\n\n`;

    case "h2":
      return `## ${block.text}\n\n`;

    case "h3":
      return `### ${block.text}\n\n`;

    case "code": {
      const header = block.title ? `// ${block.title}\n` : "";
      return `\`\`\`${block.lang || "text"}\n${header}${block.code}\n\`\`\`\n\n`;
    }

    case "tabs": {
      return (
        block.tabs
          .map((tab) => {
            const header = tab.title ? `// ${tab.title}\n` : "";
            return `**${tab.label}**:\n\`\`\`${tab.lang || "text"}\n${header}${tab.code}\n\`\`\`\n`;
          })
          .join("\n") + "\n"
      );
    }

    case "callout": {
      const alertType =
        block.kind === "warning" ? "[!WARNING]" : block.kind === "tip" ? "[!TIP]" : "[!NOTE]";
      const title = block.title ? ` **${block.title}**\n>` : "";
      return `> ${alertType}${title} ${normalizeLinks(block.text)}\n\n`;
    }

    case "table": {
      const head = `| ${block.head.join(" | ")} |`;
      const sep = `| ${block.head.map(() => "---").join(" | ")} |`;
      const rows = block.rows
        .map((row) => `| ${row.map((c) => normalizeLinks(c).replace(/\n/g, " ")).join(" | ")} |`)
        .join("\n");
      return `${head}\n${sep}\n${rows}\n\n`;
    }

    case "list": {
      return (
        block.items
          .map((item, idx) => {
            const prefix = block.ordered ? `${idx + 1}.` : "-";
            return `${prefix} ${normalizeLinks(item)}`;
          })
          .join("\n") + "\n\n"
      );
    }

    case "cards": {
      return (
        block.items
          .map((item) => `- **[${item.title}](${normalizeHref(item.href)})**: ${normalizeLinks(item.text)}`)
          .join("\n") + "\n\n"
      );
    }

    case "diagram": {
      return `*Architecture Diagram: ${block.name} (Single-binary layout: Embedded SQLite + Memory Buffer + stdlib net/http Router + Admin SPA)*\n\n`;
    }

    default:
      return "";
  }
}

function pageToMarkdown(page: DocPage, sectionTitle: string): string {
  let md = `\n---\n\n# ${page.title}\n\n`;
  md += `*Section: ${sectionTitle}*  \n`;
  if (page.description) {
    md += `*${page.description}*\n\n`;
  }
  for (const block of page.blocks) {
    md += blockToMarkdown(block);
  }
  return md;
}

function sectionToMarkdown(section: DocSection): string {
  let md = `\n================================================================================\n`;
  md += `# SECTION: ${section.title.toUpperCase()}\n`;
  md += `================================================================================\n\n`;
  for (const page of section.pages) {
    md += pageToMarkdown(page, section.title);
  }
  return md;
}

export function generateLlmsTxt(): string {
  let content = `# HydroGo

> The single-binary Go CMS, CRM/ERP-lite primitives, commerce backend, and AI-native application engine.

HydroGo is a single-binary application engine written in Go, licensed under PolyForm Shield 1.0.0. It combines SQLite WAL / PostgreSQL forced RLS / MySQL, declarative YAML content types (with \`confirm:\`/\`require_text\`, \`format:\` semantic CRM/ERP fields, \`conversions:\`, \`lines\`, \`views\`), an embedded 13-language (LTR + RTL) Svelte 5 Admin Studio with spreadsheet inline editing (\`PATCH\`), 30-day collection Trash, personal Favorites, and inbound comms timelines, universal commerce pipelines, built-in verification (\`hydro verify --live\`, \`hydro generate tests --ui --check\`, \`confirmguard\`, Go fuzzing), and a native Model Context Protocol (MCP) server.

## Core URLs
- [HydroGo Home](https://hydrogo.dev/): Product overview, 3-tab quickstart, live API explorer, benchmarks.
- [Live Admin Demo](https://hydrogo.dev/demo/): Interactive in-browser Admin Studio sandbox (zero backend required).
- [Release Changelog](https://hydrogo.dev/changelog): Full release history through v0.23.0.
- [CMS & Schemas](https://hydrogo.dev/cms): Declarative YAML content models, Svelte 5 Studio, SQLite/Postgres/MySQL.
- [Headless Commerce](https://hydrogo.dev/commerce): Variants, atomic stock holds, coupons, refunds, 0% platform fees.
- [AI Agents & MCP](https://hydrogo.dev/mcp): Embedded stdio + Streamable HTTP MCP server, OAuth 2.1, agent skills.
- [Security & RLS](https://hydrogo.dev/security): Forced PostgreSQL RLS, Argon2id, SHA-256 audit chain, hydro doctor.
- [Signed Auto-Updates](https://hydrogo.dev/updates): Ed25519 manifest checks, migration gate, 60s readiness rollback.
- [Compare Stacks](https://hydrogo.dev/compare): Honest comparisons vs. WordPress + Woo, Strapi + Medusa, PocketBase, Payload, code-first Go frameworks.
- [Deploy Guides](https://hydrogo.dev/deploy): Hetzner, Oracle ARM64, DigitalOcean, Shared Hosting (CGI/FastCGI).
- [Engineering Notes](https://hydrogo.dev/blog): Production commerce notes, self-update internals, and database isolation.
- [HydroGo Documentation](https://hydrogo.dev/docs): Full developer guide and API documentation.
- [GitHub](https://github.com/hydrohq/hydrogo): Source repository.
- [Arda Labs Studio](https://ardalabs.dev/): Engineering studio and creator of HydroGo.

## Comprehensive Full Text Context for LLMs
- [Full Documentation (llms-full.txt)](https://hydrogo.dev/llms-full.txt): Complete, unified markdown export containing all 17 HydroGo sections, code samples, REST API tables, YAML schemas, and MCP specifications.

## Core & Enterprise Add-on Modules
- **Core (free to use under PolyForm Shield):** Single-binary executable, SQLite WAL / Postgres RLS / MySQL, REST/SSE & MCP APIs, embedded Svelte 5 admin studio with schema-driven product relation tabs, cart & catalog, Ed25519-signed updates with opt-in auto-updates & 60s health rollback, and one-anonymous-ping-per-install telemetry that is on by default and can be switched off (HYDRO_TELEMETRY=0, DO_NOT_TRACK=1, or the Admin toggle).
- **Enterprise add-on modules (commercial, not included in Core):** Regional payment gateways (PayTR, iyzico, Wire/EFT), multi-carrier shipping connectors (Yurtiçi Kargo, Geliver), fiscal e-invoicing (BizimHesap), SMS/IYS/WhatsApp Business messaging, private signed update gateway, and custom integrations by Arda Labs (contact: info@ardalabs.dev).

## Documentation Index
`;

  for (const sec of sections) {
    content += `\n### ${sec.title}\n`;
    for (const page of sec.pages) {
      const url = `https://hydrogo.dev/docs#${sec.id}/${page.id}`;
      content += `- [${page.title}](${url}): ${page.description}\n`;
    }
  }

  content += `\n## Contact & Source Code
- Website: https://hydrogo.dev
- Parent Studio: https://ardalabs.dev
- Email: info@ardalabs.dev
- GitHub: https://github.com/hydrohq/hydrogo
- License: PolyForm Shield 1.0.0
`;

  return content;
}

export function generateLlmsFullTxt(): string {
  let md = `# HydroGo - Complete Technical Documentation

> Official comprehensive technical context for AI assistants, LLMs, and software agents.
> Source: https://hydrogo.dev
> Updated: 2026-12-26 (v0.23.0)

================================================================================
# HYDROGO FRAMEWORK OVERVIEW & ARCHITECTURE
================================================================================

HydroGo is a single-binary Go CMS, commerce backend, and application engine.
- **Repository:** https://github.com/hydrohq/hydrogo
- **License:** PolyForm Shield 1.0.0
- **Admin Panel:** Embedded Svelte 5 single-page application served directly from the Go binary.
- **Performance:** High concurrency compiled Go runtime with low resource usage and fast response times.
- **Autonomous AI Layer:** Built-in Model Context Protocol (MCP) server for Claude, Cursor, and AI agent integration.
- **Stewardship:** Built and maintained by Arda Labs (https://ardalabs.dev).

`;

  for (const section of sections) {
    md += sectionToMarkdown(section);
  }

  md += `\n================================================================================\n`;
  md += `# END OF DOCUMENTATION\n`;
  md += `For live updates, visit https://hydrogo.dev or view https://hydrogo.dev/docs\n`;

  return md;
}
