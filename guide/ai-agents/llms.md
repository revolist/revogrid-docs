---
title: RevoGrid LLM Documentation
description: Choose a RevoGrid Markdown index, full documentation export or targeted Pro reference for a coding agent.
---

# LLM documentation

If your assistant can read links, give it the smallest index that covers the task. Include your framework, installed versions and whether the app must use Core only.

| Source | Use it for |
| --- | --- |
| [Core index](https://rv-grid.com/llms.txt) | Finding a specific guide and opening its normalized Markdown directly. |
| [Individual Core Markdown](https://rv-grid.com/llms/guide/installation.md) | Reading just one selected guide, including its resolved source-code snippets. The index links to other individual exports. |
| [Core full text](https://rv-grid.com/llms-full.txt) | Importing the complete generated collection into a tool that indexes documents. |
| [Pro index](https://pro.rv-grid.com/llms.txt) | Looking up paid modules, their setup and associated APIs. |
| [Pro reference files](https://pro.rv-grid.com/llms-skill.txt) | Reading individual topics from the split documentation collection. |

## Example request

> Open https://rv-grid.com/llms.txt and follow the React quick start link. Show me how to display two rows with Name and Status columns. Check the wrapper import against the version in my project.

Look for the React wrapper import, a `source` array with two records, and `columns` with `prop` values that match the row fields.

The Markdown exports identify the original website page with a `Source` URL. Interactive Vue components are omitted, so open that page when you need to run an example. If your tool cannot open links, attach the relevant Markdown pages as text. Public exports describe the published documentation and may differ from the installed release.

## Related resources

- [Agent Skills](/guide/ai-agents/) teach an agent how to inspect a project and verify changes.
- [RevoGrid MCP](/guide/mcp) lets an agent query examples, feature availability, types and migration notes.
- [Pro documentation sources](https://pro.rv-grid.com/guides/ai-agent-documentation/) include a downloadable archive of split Pro references. For ready-to-use development workflows, install the public Agent Skills above.
- [How RevoGrid publishes documentation for agents](/blog/llms-docs) explains how the indexes and reference files work.
