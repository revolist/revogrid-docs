---
title: RevoGrid Agent Skills
description: Install RevoGrid skills for AI coding agents, connect the public RevoGrid MCP server and choose a development or upgrade workflow.
---

# RevoGrid Agent Skills

Give your coding agent instructions for building a grid, checking which features require Pro, or upgrading an existing app. The skills work with local project files and can use [RevoGrid MCP](/guide/mcp) for API lookups. You can also share [Markdown documentation](/guide/ai-agents/llms) with your agent.

## Install the skills and MCP

Run this in your RevoGrid project with Node 22.20+.

```sh
npx --yes --package=github:revolist/skills revogrid-setup
```

Setup installs the skills and configures public MCP for detected clients such as Claude Code, Codex, Cursor, GitHub Copilot, Gemini CLI and OpenCode. Add `--agent cursor` or another [client ID](https://github.com/revolist/skills#install-skills-and-mcp) to select a client explicitly. Reopen your agent and approve the project or server if prompted.

The [skills repository](https://github.com/revolist/skills) includes three workflows. Installing them leaves your grid dependencies and license unchanged.

| Skill | When to use it |
| --- | --- |
| [`revogrid`](https://github.com/revolist/skills/tree/main/skills/revogrid) | Set up a grid, debug rendering or validate edits and pasted ranges. |
| [`revogrid-pro`](https://github.com/revolist/skills/tree/main/skills/revogrid-pro) | Check package and license requirements, then integrate a plugin without losing existing settings. |
| [`revogrid-upgrade`](https://github.com/revolist/skills/tree/main/skills/revogrid-upgrade) | Compare installed and target versions, identify affected files and test an upgrade. |

To install skills without MCP, add `--skills-only`. To install only Core, run `npx skills add revolist/skills --skill revogrid`.

## Try it in an existing project

Start with a read-only request. Name the skill explicitly if your agent does not select it automatically.

> Use the revogrid skill to find the grid in this app. Tell me which framework wrapper it uses, which Core version the wrapper resolves and where the rows come from. Leave the files unchanged.

The Core skill includes a [local project inspector](https://github.com/revolist/skills#inspect-a-project). In a monorepo, point it at the package containing the screen. If dependencies are missing, the agent can report declared ranges and flag unknown installed versions. Review paths and identifiers before sharing the report.

## Example prompts

**Build with Core**

> Use revogrid to add a quantity column to the orders grid. Accept zero, reject negative edits and reject a paste containing any negative quantity. Use only Core. Test each case after sorting.

**Check a paid feature**

> Use revogrid-pro to check whether my installed packages support interactive Pivot. Identify the required package and show a Core-only alternative for fixed totals before changing dependencies.

**Plan an upgrade**

> Use revogrid-upgrade to compare our installed version with the latest stable release. List breaking changes that affect this app by file, including wrapper dependencies. Give me a test plan and leave the lockfile unchanged.

## Choose a framework

Each starter includes a prompt tailored to that integration.

- [JavaScript](/guide/#Coding-with-AI-agents) and [TypeScript](/guide/ts/#Coding-with-AI-agents)
- [React](/guide/react/#Coding-with-AI-agents), [Vue 3](/guide/vue3/#Coding-with-AI-agents), [Angular](/guide/angular/#Coding-with-AI-agents) and [Svelte](/guide/svelte/#Coding-with-AI-agents)
- [Vue 2](/guide/vue2/#Coding-with-AI-agents), [Stencil](/guide/stencil/#Coding-with-AI-agents), [TanStack Table](/guide/tanstack/#Coding-with-AI-agents) and [Dash for Python](/guide/dash/getting-started#Coding-with-AI-agents)

For integrations outside the built-in wrapper examples, give the agent the matching guide and ask it to check the installed API. For Python, use the Dash component reference instead of the JavaScript project inspector.

Looking for AI features inside your application? Try the [in-grid AI assistant demo](/demo/ai-agent).
