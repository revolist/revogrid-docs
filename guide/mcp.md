---
title: RevoGrid MCP for AI Agents
description: Connect Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI, or OpenCode to RevoGrid MCP for docs, examples, and API lookups.
head:
  - - meta
    - name: keywords
      content: RevoGrid MCP, AI agents, Codex, Cursor, Claude Code, VS Code MCP, TypeScript data grid, RevoGrid docs
---

# RevoGrid MCP for AI Agents

Connect RevoGrid MCP to your coding agent so it can look up a React starter, check whether Pivot requires Pro, or find migration notes for an upgrade. MCP stands for Model Context Protocol. Your agent calls the server from its own tools while it works in your project.

Pair MCP with [Agent Skills](/guide/ai-agents/) for instructions on how to inspect your project, make changes, and test them. Use the [Markdown documentation](/guide/ai-agents/llms) if your assistant can only read links.

## What the MCP server provides

The public RevoGrid MCP server is read-only. It searches a catalog of docs, examples, public API symbols, and migration notes. Results can include the framework, indexed version, and whether a feature requires Pro. It also offers implementation plans and static checks for imports and configuration. Run your app and its tests to verify behavior.

## Install in AI coding tools

Use the [RevoGrid agent setup](/guide/ai-agents/#Install-the-skills-and-MCP) to install the skills and configure MCP together. For a manual connection, use the hosted endpoint.

```text
https://mcp.rv-grid.com
```

Use Streamable HTTP. The public endpoint needs no token. For Windsurf, Cline, Antigravity, and more clients, follow the [setup for your coding agent](/guide/ai-agents/#Choose-your-coding-agent).

### Claude Code

```bash
claude mcp add --transport http revogrid https://mcp.rv-grid.com
```

### Codex

```bash
codex mcp add revogrid --url https://mcp.rv-grid.com
```

### Cursor

Open MCP settings and add this entry to `.cursor/mcp.json`.

```json
{
  "mcpServers": {
    "revogrid": {
      "url": "https://mcp.rv-grid.com"
    }
  }
}
```

### GitHub Copilot in VS Code

Open **MCP: Add Server...** and choose a remote HTTP MCP server, or add this entry to `.vscode/mcp.json`.

```json
{
  "servers": {
    "revogrid": {
      "url": "https://mcp.rv-grid.com",
      "type": "http"
    }
  }
}
```

### GitHub Copilot CLI

In Copilot CLI, enter `/mcp add`. Name the server `revogrid`, choose **HTTP**, paste the endpoint above, and save. [Copilot CLI MCP setup](https://docs.github.com/en/copilot/how-tos/copilot-cli/customize-copilot/add-mcp-servers).

### Gemini CLI

```bash
gemini mcp add --transport http revogrid https://mcp.rv-grid.com
```

### OpenCode

In OpenCode 2, register the endpoint from your project and check its status.

```bash
opencode mcp add revogrid --url https://mcp.rv-grid.com
opencode mcp list
```

This writes the server under `mcp.servers`. For OpenCode 1, use the [project configuration example](https://github.com/revolist/skills/blob/main/docs/agents/opencode.md#check-the-optional-mcp-connection).

When a config file already has MCP servers, add `revogrid` to the existing server map.

## Check your connection

Reopen the agent, enable the server in its MCP settings, and approve it if prompted. Then try a read-only lookup.

> Use RevoGrid MCP to search for “RevoGrid React Getting Started” for React. Give me the starter link and tell me which packages it uses.

Look for a RevoGrid tool call in the session and a link to the [React quick start](/guide/react/). If the tool is missing, check the active workspace, the server URL, and your client’s trust settings. You can still give your agent the starter link directly.

## Use a lookup in your project

> In my React orders grid, use RevoGrid MCP to look up column sorting. Check the installed types first, then make the Order column sortable using Core only. Tell me what to click to verify it.

Click **Order** and watch the full rows move with their order numbers. Ask the agent to show which version it checked. If the catalog has no example for that version, use the matching framework guide and verify the options against the project’s installed declarations. Send public package names, versions, and option names to MCP. Keep application data, source, and credentials local.

## Check the package and license before recommending a solution

A successful example or a result from the hosted MCP server shows how an API works. It does not establish that the package is installed or licensed in the target application.

- For an MIT-only request, start with `@revolist/revogrid` and the matching framework wrapper if needed. Check each requested feature against the [feature table](/pro/feature-table).
- For paid grid features, check Pro Lite coverage first. Pivot, Gantt, Scheduler and Kanban require Pro Advanced or Enterprise. A public showcase repository does not make the component MIT-licensed.
- For a spreadsheet request, verify formulas, workbook import and export separately. Cell editing alone does not establish workbook compatibility.

Use the [current pricing page](/pricing) for plan names, per-developer prices and source access. Consult the [Pro MCP guide](https://pro.rv-grid.com/guides/ai-mcp/) for paid modules. Keep trial installation instructions separate from production dependencies.

Try this before generating code:

```text
Our Vue app needs inline editing and a pivot table. Identify the package and
minimum plan for each requirement, cite the supporting pages, and explain
which part we can ship with MIT-only dependencies. Flag any uncertainty.
```

## Related pages

- [Build a React grid with a coding agent and MCP](/blog/coding-with-ai-revogrid)
- [Quick Start](/guide/)
- [Overview](/guide/overview)
- [Examples](https://rv-grid.com/demo/)
- [Migration](/guide/migration)
- [Typings](/guide/types/README)
