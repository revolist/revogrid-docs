---
title: RevoGrid Agent Skills
description: Install RevoGrid Agent Skills and MCP for Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI, OpenCode, and other coding agents.
---

# RevoGrid Agent Skills

Use RevoGrid Agent Skills with Claude Code, Codex, Cursor, GitHub Copilot, or another supported AI coding agent. Build a Core grid or a product-specific workflow, check Pro requirements, plan an upgrade, or review the grid’s design. Each skill contains instructions and examples your agent can use in your project.

[RevoGrid MCP](/guide/mcp) is an optional connection that lets the agent look up RevoGrid APIs, examples, and migration notes. The skills also work from local references and the types installed in your project. If your assistant can only read links, share the [Markdown documentation](/guide/ai-agents/llms).

## AI agent benchmark: real development tasks

In our December 2026 AI agent benchmark, we evaluated 48 solutions generated with Codex across three rounds on RevoGrid Core 4.35.0, covering editing validation and CSV export. In the final round, **4 of 4 attempts with Agent Skills** passed strict TypeScript, a production build and browser checks on their first try, compared with **1 of 4 without additional resources**. MCP alone and Skills + MCP also passed 4 of 4 attempts each.

The tasks closely resemble existing Core skill examples, and the skill instructions and relevant references were supplied explicitly. This small study does not measure automatic skill discovery or establish equivalent results for other agents, frameworks or Pro products.

[Read the benchmark and reproduce the results](/blog/revogrid-ai-agent-benchmark).

## Install the skills and MCP

Open a terminal in your app’s project root and run this with Node.js 22.20 or newer.

```sh
npx --yes --package=github:revolist/skills revogrid-setup
```

Setup installs the four shared workflow skills and six product skills and adds the public MCP server for detected clients that support combined project setup. The public server needs no token.

### Choose your coding agent

To target a specific agent, add its flag to the setup command. For example, run this from your project for Claude Code.

```sh
npx --yes --package=github:revolist/skills revogrid-setup --agent claude-code
```

| Coding agent | Flag to add | Where to check MCP |
| --- | --- | --- |
| [Claude Code](https://github.com/revolist/skills/blob/main/docs/agents/claude-code.md) | `--agent claude-code` | Run `/mcp` in Claude Code. |
| [OpenAI Codex](https://github.com/revolist/skills/blob/main/docs/agents/codex.md) | `--agent codex` | Open the MCP view or run `codex mcp list`. |
| [Cursor](https://github.com/revolist/skills/blob/main/docs/agents/cursor.md) | `--agent cursor` | Open Cursor’s MCP settings. |
| [GitHub Copilot CLI and VS Code](https://github.com/revolist/skills/blob/main/docs/agents/github-copilot.md) | `--agent github-copilot` | Run `/mcp` in Copilot CLI or **MCP: List Servers** in VS Code. |
| [Gemini CLI](https://github.com/revolist/skills/blob/main/docs/agents/gemini-cli.md) | `--agent gemini-cli` | Run `/mcp` in Gemini CLI. |
| [OpenCode](https://github.com/revolist/skills/blob/main/docs/agents/opencode.md) | `--agent opencode` | Run `opencode mcp list`. |

Use `--agent vscode` or `--agent github-copilot-cli` to configure just one Copilot client. These flags configure the local editor or terminal client. Repeat `--agent` to select more than one agent.

For OpenCode 2, add `--skills-only` and follow the [OpenCode MCP steps](/guide/mcp#OpenCode). The combined installer writes the OpenCode 1 config format.

::: details More coding agents

Combined setup uses user scope for [Windsurf](https://github.com/revolist/skills/blob/main/docs/agents/windsurf.md) (`--agent windsurf --global`), [Cline](https://github.com/revolist/skills/blob/main/docs/agents/cline.md) (`--agent cline --global`), and [Google Antigravity](https://github.com/revolist/skills/blob/main/docs/agents/antigravity.md) (`--agent antigravity --global`). Check the server in the client’s MCP settings after setup.

For project setup, you can also use `--agent zed` for Zed, `--agent junie` for JetBrains Junie, `--agent kiro-cli` for Kiro CLI, `--agent amp` for Amp, `--agent kilo` for Kilo Code, or `--agent droid` for Factory Droid. Reopen the client in the project and check that it loads the skills and the MCP server.

If your client needs a different setup, use the [skills-only or manual installation instructions](https://github.com/revolist/skills/tree/main/docs/agents#other-agents-and-restricted-environments).

:::

Install the grid itself through your project’s package manager. Paid packages have their own [access and license requirements](/pricing). If you’ve customized an installed skill, back it up before rerunning setup.

### Install only the skills

Run the standard installer and select your agent and scope.

```sh
npx skills add revolist/skills
```

Add `--skill revogrid` to install just the Core skill. The combined setup supports repeatable `--skill` flags for a focused set, for example:

```sh
npx --yes --package=github:revolist/skills revogrid-setup --skill revogrid --skill revogrid-pro --skill revogrid-pivot
```

This selects Core, shared Pro guidance and Pivot without the other product skills. You can also add `--skills-only` to the combined setup command. For manual use, point your agent to `SKILL.md` in the complete skill folder so it can also read the references and scripts.

## Try it in an existing project

Reopen your agent in the same project and approve the project or server if prompted. Use `$revogrid` in Codex, `/revogrid` in Claude Code, or pick `revogrid` from Cursor’s slash menu. You can also ask for the skill by name in your prompt.

> Use the revogrid skill to find my grid. Tell me which file supplies the rows and which RevoGrid version the app uses. Report your findings before editing.

You should get a file path and an installed version, or a note that the agent could only read the version range in `package.json`. In a monorepo, point the agent’s [local project inspector](https://github.com/revolist/skills#inspect-a-project) to the package that owns the screen. To check MCP separately, [ask for a lookup and inspect the tool call](/guide/mcp#Check-your-connection).

## Agent Skills or MCP?

- **Agent Skills** give your agent implementation workflows, examples and verification steps. Use them when building, modifying or reviewing an integration.
- **RevoGrid MCP** retrieves API documentation, examples and migration references. Use it when you need to check APIs against a particular package version or find supporting documentation.

In the [published AI agent study](/blog/revogrid-ai-agent-benchmark), replaying the same 24 MCP requests returned records for 24 of 24 after the index rebuild, rather than 4 of 24 before it. A returned record does not guarantee that the result is relevant to your task.

Start with the skill relevant to your task. Use MCP when additional documentation is needed, and verify any implementation against the installed package declarations and your application's tests. For example:

> Use the relevant RevoGrid skill to inspect my project and identify the installed package and wrapper versions. Check the relevant APIs against the installed TypeScript declarations. Use RevoGrid MCP if you need additional documentation. Implement the requested change and verify it through type checking and relevant browser tests. Report any behavior you could not verify.

## Pick a skill and try a prompt

### Build or change a Core grid

> Use the revogrid skill to make the Name column sortable. Keep it Core only.

Click **Name** and check that the full rows move together. [Read `revogrid`](https://github.com/revolist/skills/blob/main/skills/revogrid/SKILL.md).

### Check what a paid feature needs

> Use the revogrid-pro skill to tell me which edition and packages my proposed feature needs. Give me a plan first.

Look for the relevant product package, its license requirement, and a check of your installed dependencies. [Read `revogrid-pro`](https://github.com/revolist/skills/blob/main/skills/revogrid-pro/SKILL.md).

### Plan an upgrade

> Use the revogrid-upgrade skill to find my installed grid version and plan an update to the latest stable release. Show me which files would change.

Look for the installed Core and wrapper versions, the target version, and one interaction to test after upgrading. [Read `revogrid-upgrade`](https://github.com/revolist/skills/blob/main/skills/revogrid-upgrade/SKILL.md).

### Review how the grid works on a phone

> Use the revogrid-design skill to review my orders grid at phone width. Check whether I can still see the order name and reach the Edit button.

Look for findings from the actual screen and a way to confirm each suggested fix. [Read `revogrid-design`](https://github.com/revolist/skills/blob/main/skills/revogrid-design/SKILL.md).

For a complete example, [build a React grid with a coding agent and MCP](/blog/coding-with-ai-revogrid).

## Choose a product skill

Use the product skill that matches the actual workflow. For an app combining several products, install the relevant skills and name them together in the prompt. The shared `revogrid-pro` skill handles edition selection, installation and plugin integration; each product skill handles its own behavior and acceptance checks. Read the installed public declarations rather than treating an example as a complete API list.

| Product | Example prompt | Skill |
| --- | --- | --- |
| Pivot | Use `revogrid-pivot` to build a sales Pivot report by region and month. Compare leaf values, subtotals and the grand total with the raw records, including negative and zero values. | [Read `revogrid-pivot`](https://github.com/revolist/skills/blob/main/skills/revogrid-pivot/SKILL.md) |
| Gantt | Use `revogrid-gantt` to add task dependencies and a calendar exception. Check successor dates and dependency endpoints after scrolling. | [Read `revogrid-gantt`](https://github.com/revolist/skills/blob/main/skills/revogrid-gantt/SKILL.md) |
| Scheduler | Use `revogrid-scheduler` to build a resource timeline with event drag and resize. Check overlap handling within one resource and across different resources. | [Read `revogrid-scheduler`](https://github.com/revolist/skills/blob/main/skills/revogrid-scheduler/SKILL.md) |
| Spreadsheet | Use `revogrid-spreadsheet` to import a two-sheet XLSX workbook, edit a formula and export it. Reopen the result and verify sheet values, formulas and number formats for the selected provider. | [Read `revogrid-spreadsheet`](https://github.com/revolist/skills/blob/main/skills/revogrid-spreadsheet/SKILL.md) |
| Kanban | Use `revogrid-kanban` to move a card between lanes. Verify the persisted stage after reload and handle rejected or conflicting writes. | [Read `revogrid-kanban`](https://github.com/revolist/skills/blob/main/skills/revogrid-kanban/SKILL.md) |
| Financial Reporting (preview) | Use `revogrid-reporting` to build a budget-versus-actual statement. Reconcile totals to source postings and verify drill-through for a variance. Check that the preview package is available. | [Read `revogrid-reporting`](https://github.com/revolist/skills/blob/main/skills/revogrid-reporting/SKILL.md) |

Installing a skill does not install its product package or grant license entitlement. Start from the edition and package versions available in the project.

## Choose a framework

Each starter includes a prompt tailored to that integration.

- [JavaScript](/guide/#Coding-with-AI-agents) and [TypeScript](/guide/ts/#Coding-with-AI-agents)
- [React](/guide/react/#Coding-with-AI-agents), [Vue 3](/guide/vue3/#Coding-with-AI-agents), [Angular](/guide/angular/#Coding-with-AI-agents) and [Svelte](/guide/svelte/#Coding-with-AI-agents)
- [Vue 2](/guide/vue2/#Coding-with-AI-agents), [Stencil](/guide/stencil/#Coding-with-AI-agents), [TanStack Table](/guide/tanstack/#Coding-with-AI-agents) and [Dash for Python](/guide/dash/getting-started#Coding-with-AI-agents)

For integrations outside the built-in wrapper examples, give the agent the matching guide and ask it to check the installed API. For Python, use the Dash component reference instead of the JavaScript project inspector.

Looking for AI features inside your application? Try the [in-grid AI assistant demo](/demo/ai-agent).
