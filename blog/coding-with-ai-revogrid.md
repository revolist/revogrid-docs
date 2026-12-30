---
title: Build a React data grid with AI agents and RevoGrid MCP
description: Set up RevoGrid Agent Skills and MCP, ask your coding agent to build a two-row React grid, and test which cells users can edit.
excerpt: Install the RevoGrid skills, give your coding agent a small React task, and check the result in your browser.
cardTitle: Build a React grid with your coding agent
date: 2026-12-26
author: RevoGrid Team
category: Data Grid
image: /blog/coding-with-ai-revogrid.webp
imageAlt: A coding agent prompt and React code beside a RevoGrid MCP lookup and the two-order app preview.
tags:
  - React
  - Data Grid
  - AI Agents
  - MCP
---

# Build a React data grid with AI agents and RevoGrid MCP

Start with two orders. You want someone to change order **101** from **Draft** to **Ready**, with the order number locked. Give your coding agent those two behaviors and you’ll have a quick way to check the code it writes. This walkthrough uses the MIT-licensed RevoGrid Core and its React wrapper.

<figure class="article-evidence">
  <img src="/blog/coding-with-ai-revogrid.webp" alt="A coding agent prompt and React code beside a RevoGrid MCP lookup and the two-order app preview." width="1280" height="720" fetchpriority="high" />
</figure>

## Set up your coding agent

Use an existing React and TypeScript app or create one with Vite. Run these commands with Node.js 22.20 or newer. In an existing app, use its package manager and keep its installed RevoGrid version.

```sh
npm create vite@latest orders-grid -- --template react-ts --no-interactive
cd orders-grid
npm install
npm install @revolist/react-datagrid
```

From the app folder, install RevoGrid Agent Skills and connect the public MCP server. This command targets Claude Code.

```sh
npx --yes --package=github:revolist/skills revogrid-setup --agent claude-code
```

Replace `claude-code` with `codex`, `cursor`, `github-copilot`, `gemini-cli`, or `opencode` for those clients. To let setup detect the agents in your project, omit `--agent claude-code`. The [agent setup guide](/guide/ai-agents/#Choose-your-coding-agent) covers OpenCode 2, Windsurf, Cline, Antigravity, and more coding agents.

Reopen the project in your agent and approve the project or server if prompted. The public server needs no RevoGrid token. If the RevoGrid tools are missing from your session, follow your client’s [MCP connection steps](/guide/mcp#Install-in-AI-coding-tools).

The **`revogrid` skill** gives your agent a workflow for inspecting the app, checking installed types, and testing edits. **RevoGrid MCP** gives the agent a way to look up documentation and examples. The agent makes the code changes in your project. Your React app uses the grid packages at runtime.

## Ask for one small change

Paste this into your coding agent from the app folder. To select the skill directly, use `/revogrid` in Claude Code, `$revogrid` in Codex, or the slash menu in Cursor. The prompt names the skill so you can also use it in other clients.

```text
Use the revogrid skill in this React app. Check the installed RevoGrid versions.
Use RevoGrid MCP to find the React Getting Started guide and a Core React grid
example. Check the grid props and column options against the installed types.

In src/App.tsx, show two orders: 101 is Draft and 102 is Shipped. Make Status
editable and keep Order read-only. Use RevoGrid Core and the React wrapper.
Keep the rows in memory for this example.

Tell me which docs you used, run the app's build, and if you can open a browser,
check that I can change Draft to Ready and that the Order cell stays read-only.
```

If you want to check MCP on its own first, ask the agent to call `search_revogrid_docs` for `RevoGrid React Getting Started` with `framework: react` and show you the result. For an example, ask it to call `find_examples` for `react datagrid` with `framework: react` and `requiresPro: false`. If the result is for a different version or the server is unavailable, give the agent the [React quick start](/guide/react/) and ask it to verify the API in your installed declarations.

## Compare the result

Here is a complete `src/App.tsx` for the starter app, tested with React wrapper and Core version 4.35.0. `source` holds the orders. Each column's `prop` matches a field on those rows. The `readonly` option locks the Order column, and Status uses the default text editor.

```tsx
import { RevoGrid } from '@revolist/react-datagrid';
import { useState } from 'react';

const columns = [
  { prop: 'order', name: 'Order', readonly: true },
  { prop: 'status', name: 'Status' },
];

export default function App() {
  const [source] = useState(() => [
    { order: 101, status: 'Draft' },
    { order: 102, status: 'Shipped' },
  ]);

  return (
    <RevoGrid columns={columns} source={source} style={{ height: '200px' }} />
  );
}
```

Run `npm run dev` in the Vite app and open the URL it prints.

1. Double-click **Draft** in row **101**, type **Ready**, and press **Enter**. Row **102** still shows **Shipped**.
2. Double-click **101** in the **Order** column. The cell should stay out of edit mode.
3. Reload the page. Order **101** shows **Draft** again because the example keeps its rows in memory.

If the agent reports a passing build, still try the two cells. The build checks that the code compiles. The browser check tells you whether a person can edit the intended field.

## Give the agent its next task

For a small follow-up, try “Use `revogrid` to add a read-only Customer column. After the change, verify that order 101’s Status is still editable.” Use the same approach in other frameworks by starting with the corresponding [framework guide](/guide/ai-agents/#Choose-a-framework).

When your task changes, name the [RevoGrid skill](/guide/ai-agents/) that fits. Ask `revogrid-design` to check the orders grid at phone width, `revogrid-pro` to identify which package and license you need, `revogrid-pivot` to build and verify a Pivot report, or `revogrid-upgrade` to check your package versions and plan an upgrade before changing dependencies.

[Try the editing and CSV benchmark](/blog/revogrid-ai-agent-benchmark) to see how skill instructions and MCP affected two common tasks for AI coding agents.
