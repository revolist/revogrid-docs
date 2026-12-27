---
title: Do RevoGrid Agent Skills and MCP help Codex and GitHub Copilot?
description: Compare 96 Codex and GitHub Copilot submissions before and after a RevoGrid MCP index fix. Try editing and CSV export with the actual generated code.
excerpt: The same 45 requests found records 5 times before the fix and 42 times after it. Try the passing code and see why a successful lookup can still lead to a broken paste.
cardTitle: RevoGrid Agent Skills and MCP in 96 coding tests
date: 2026-12-27
author: RevoGrid Team
category: Data Grid
image: /blog/coding-with-ai-revogrid.webp
imageAlt: A coding agent prompt above React code and an orders grid.
tags:
  - AI Agents
  - MCP
  - TypeScript
  - Data Grid
---

<script setup>
import OrderTest from './agent-benchmark/OrderTest.vue'
</script>

# Do RevoGrid Agent Skills and MCP help Codex and GitHub Copilot?

We gave Codex and GitHub Copilot CLI two jobs in RevoGrid Core 4.35.0. Reject an entire paste if one quantity is negative, and return a sorted CSV without downloading it. The first time, the hosted MCP server returned records for just **5 of 45 MCP calls**, all from Core 4.29.0.

After we rebuilt the production index, **42 of the same 45 requests** found records for Core 4.35.0. We also ran 32 new coding sessions against the live service. With MCP alone, 4 of 8 submissions passed, up from 2 of 8 in the first round.

For these two tasks, start with the [Core skill](/guide/ai-agents/) and give the agent a browser check. In the live round, **15 of 16 submissions with skill instructions passed**, compared with 5 of 16 without them. The skill includes examples close to both tasks.

## Try the paste that exposed the bug

Click **Quantity** to sort. Double-click **11** on order **A-30**, replace it with **0** and press **Enter**. Look for an update with the order ID and a numeric zero. The log shows what the app would save. It stays in memory.

Copy the two lines below, click the zero once and paste. Both quantities should stay unchanged, with no new saves.

```text
4.5
-1
```

<OrderTest task="editing" />

Now paste a valid pair into the same cell. You should see two new saves, one for **A-30** and one for **B-10**.

```text
4.5
6.25
```

This example runs the first Codex submission with MCP alone from the local rerun. Codex looked up `afteredit` and `beforerangeedit` by name. The article supplies the grid, rows and log. The submitted code checks a single value in `beforeedit` and the entire paste in `beforerangeedit`. It waits for `afteredit` to publish changes. Try editing **Notes** too. Text skips numeric validation and still gets saved.

::: details Read the submitted editing code
<<< ./agent-benchmark/editing.ts
:::

## What changed when we fixed MCP?

We ran 32 fresh sessions in each round. Each score counts how many submissions passed strict TypeScript, a production build and the browser tests on the first try.

| Resources | Original hosted | Local fix | Live fix |
| --- | ---: | ---: | ---: |
| Task alone | 1/8 | 1/8 | 1/8 |
| MCP | 2/8 | 4/8 | 4/8 |
| Skill | 6/8 | 8/8 | 8/8 |
| Skill and MCP | 8/8 | 7/8 | 7/8 |
| Total | 17/32 | 20/32 | 20/32 |

The skill-only group also gained two passes, even though it never contacted MCP. With only two attempts per client and task, we can’t attribute the improvement in generated code to the server change alone.

### Why 40 lookups came back empty

The hosted catalog still used its October 15 snapshot. A required package had been retired, and the refresh rejected the whole catalog when it couldn’t find that package. The previous index stayed online. Asking for an exact 4.35.0 match against a 4.29.0 index correctly returned nothing.

We kept the checks for each current product, made the retired bundle optional and rebuilt from [Core sources declaring 4.35.0](https://github.com/revolist/revogrid/tree/acd57312acde20a2f4a935a5578d7b30cfa73d52). We also indexed the grid’s public event map. A lookup for `beforeedit` now returns the event, while `BeforeEdit` returns the TypeScript type. For plain searches where no document contains every term, PostgreSQL can now consider partial matches within the same filters.

We first tested the fix locally. Then we deployed it to [RevoGrid MCP](https://mcp.rv-grid.com/ready) and rebuilt the production catalog on December 27 using [Core 4.35.0](https://github.com/revolist/revogrid/tree/e9e22b1eb5b9041468eca10bcf0b1ab48c23a888).

- **Same queries.** Both the local and live servers returned Core 4.35.0 records for the same 42 of 45 original requests. The three misses requested version 4.29.0 or asked for the exact names `ExportPlugin` and `export`. The plugin is named `ExportFilePlugin`.
- **Fresh queries.** The agents chose their own queries again. Locally, **42 of 45 MCP calls** returned records. On the live server, **39 of 42 fresh calls** returned records. A match means at least one record came back. A broad search can still rank an unrelated page first.

Try asking your agent to “Use [RevoGrid MCP](/guide/mcp) to inspect `beforerangeedit` in `@revolist/revogrid` at my installed version. Show the version you found and how to get each row’s ID. Check the installed types before changing my code.” Use one symbol per exact lookup. For a question with several keywords, use `search_revogrid_docs`.

### Live results by client and task

| Resources | Codex edits | Codex CSV | Copilot edits | Copilot CSV | Total |
| --- | ---: | ---: | ---: | ---: | ---: |
| Task alone | 0/2 | 1/2 | 0/2 | 0/2 | 1/8 |
| MCP | 2/2 | 2/2 | 0/2 | 0/2 | 4/8 |
| Skill | 2/2 | 2/2 | 2/2 | 2/2 | 8/8 |
| Skill and MCP | 2/2 | 2/2 | 1/2 | 2/2 | 7/8 |

Seven live submissions failed TypeScript and five failed in Chromium. With MCP alone, Codex passed all four attempts. All four Copilot attempts failed to compile.

In one MCP-only CSV attempt, Copilot found five records, then ten results on a second search. The CLI showed a preview of the 20.1 KB response. An exact lookup for `ExportPlugin` missed. Copilot submitted `grid.exportToCsv({ download: false })`, which failed TypeScript because the grid has no such method. Try looking up `ExportFilePlugin` directly and checking its `exportString` method against the example below.

See the [live submissions, queries and replay](/blog/revogrid-ai-agent-benchmark-live.json).

### Local rerun and live failures

The local rerun had the same scores in every cell of the table, but different failures. Eight submissions failed TypeScript and four failed in Chromium locally. Look at the two Copilot editing failures with both resources. The local answer passed a possibly missing row to a function that required an object. The live answer assumed a column key was always a string. When you handle a range edit, check that `models[index]` exists and allow numeric column keys too.

Compare the [original submissions and queries](/blog/revogrid-ai-agent-benchmark.json) with the [rerun, including the 45 replayed requests](/blog/revogrid-ai-agent-benchmark-rerun.json). All three files include the prompts, source code and grader output.

## Try CSV export without downloading a file

Click **Order ID** to sort, then **Preview CSV**. Check that **A-30** comes first, its note stays in one field despite the comma, and **C-20** keeps its zero. **Cancel export** runs the same export with a listener that cancels `beforeexport`. The result should be `null`.

<OrderTest task="csv" />

The first Copilot submission with both resources in the local rerun uses the built-in `ExportFilePlugin` and calls `exportString`. We enabled exporting in the host. The [skill’s CSV reference](https://github.com/revolist/skills/blob/3ca1faff8f7ed08ab2c4a343a26003942e00df1e/skills/revogrid/references/csv.md) already contains almost this entire solution. This task measures how well an agent applies an available example.

<<< ./agent-benchmark/csv.ts

One Copilot answer with MCP alone called `grid.getPlugins().get(ExportFilePlugin)`. TypeScript caught the mistake. `getPlugins()` returns a promise for an array. The passing code above asks for a single plugin with `await grid.getPlugin(ExportFilePlugin)`.

## How we ran the benchmark

We used the public [editing and CSV tasks and browser checks](https://github.com/revolist/skills/tree/3ca1faff8f7ed08ab2c4a343a26003942e00df1e/evals/code) for MIT-licensed RevoGrid Core. We clarified that notes must be saved even though only quantities need validation. We ran each task twice per setup in fresh CLI sessions and empty working directories, reversing the submission order for the second batch. We asked for TypeScript only, with no browsing, local files, compiler feedback or repairs. We removed enclosing Markdown fences where needed.

- **Codex CLI 0.180.0-alpha.5.1** used its default model at medium effort. A separate check reported `gpt-6.3-astra`. The individual traces did not identify the model.
- **GitHub Copilot CLI 1.0.129** used automatic routing. Its traces reported `gpt-6-luna` throughout.
- **Skill delivery** used the [Core instructions](https://github.com/revolist/skills/blob/3ca1faff8f7ed08ab2c4a343a26003942e00df1e/skills/revogrid/SKILL.md) plus the editing or CSV reference. This tests the supplied guidance. Automatic skill discovery remains untested. Four Copilot sessions in the local rerun and one in the live round also tried unsuccessfully to load a local skill.
- **MCP access** used the hosted service in round one and the local PostgreSQL-backed service in round two. Round three used the reindexed hosted service. All 16 MCP sessions in each round made calls. We asked for at most three read-only lookups. One Copilot CSV session in round two made four. We counted all four. In the live round, Copilot showed previews for two large responses. We counted records in the structured server responses and marked those calls with `previewOnly` in the live download.
- **Grading** used Node 24.22.1, TypeScript 5.9.3, Vite 8.4.4, Playwright 1.62.1 and Chromium 151.0.7922.34 on an Apple M1 Pro running macOS 27.2.1. All 11 evaluator controls passed. Each candidate had to type-check, build and pass the browser assertions. Paste events were synthetic. We scored correctness only, so there was no timing warm-up.

Claude Code and Cursor were signed out, Gemini CLI lacked authentication, and OpenCode could not complete generation within the available access and quota. We excluded them from the scores. Two repetitions on familiar tasks are too few to rank clients or predict a pass rate for another project.

## Replay a submission

Download the [local rerun results](/blog/revogrid-ai-agent-benchmark-rerun.json) as `results.json` in an empty directory. Extract and read the first Copilot editing attempt with no extra resources.

```sh
node -e "const rows = require('./results.json').submissions; process.stdout.write(rows.find(r => r.client === 'Copilot' && r.mode === 'baseline' && r.task === 'editing' && r.run === 1).source)" > candidate.ts
cat candidate.ts
```

After reviewing the code, use a disposable environment without credentials. With Node 24 and Git installed, run the pinned evaluator from the same directory.

```sh
git clone https://github.com/revolist/skills.git
git -C skills checkout 3ca1faff8f7ed08ab2c4a343a26003942e00df1e
cd skills/evals/code
npm ci
npx playwright install chromium
node run.mjs --reviewed editing ../../../candidate.ts
```

Expect a nonzero exit with **Invalid range was not canceled**. Change the selector to `r.mode === 'skill'`, extract the file again and rerun the evaluator. That submission should finish with `"passed":true`.
