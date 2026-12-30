---
title: Do RevoGrid Agent Skills and MCP help AI coding agents?
description: See how RevoGrid Agent Skills and MCP support AI coding agents on editing and CSV export. Try both tasks and compare 48 benchmark submissions.
excerpt: Try two tasks for AI coding agents. Reject an invalid paste and preview sorted CSV. See how the skill and MCP affected results in a 48-submission benchmark.
cardTitle: RevoGrid skills and MCP for AI coding agents
date: 2026-12-27
author: RevoGrid Team
category: Data Grid
image: /blog/revogrid-ai-agent-benchmark.webp
imageAlt: The RevoGrid demo rejects a mixed paste. In the live round, the benchmark agent passed 1 of 4 attempts with the task alone and 4 of 4 with the skill, MCP, or both.
tags:
  - AI Agents
  - MCP
  - TypeScript
  - Data Grid
---

<script setup>
import OrderTest from './agent-benchmark/OrderTest.vue'
</script>

# Do RevoGrid Agent Skills and MCP help AI coding agents?

If you ask an AI coding agent to validate a paste, can it reject the whole batch when one quantity is negative? Can it return sorted CSV without opening a download? We used those two tasks to test what happens when an agent has access to RevoGrid Agent Skills, MCP, or both. The benchmark ran in RevoGrid Core 4.35.0 using one coding agent, with two attempts per task in each setup.

In the live round, the benchmark agent passed **1 of 4 attempts with the task alone**. It passed **4 of 4 with the skill, 4 of 4 with MCP and 4 of 4 with both**. Adding MCP matched the skill’s score in all three rounds. The skill already includes examples close to both tasks, so there was little room for a higher score.

Start with the [Core skill](/guide/ai-agents/) for an implementation example. Add [MCP](/guide/mcp) when you want to check a method or event against your installed version. Both demos below run the first live submission for each task with the skill and MCP together.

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

The agent looked up `beforeedit`, `beforerangeedit` and `afteredit` by name. The article supplies the grid, rows and log. The submitted code checks a single value in `beforeedit` and the entire paste in `beforerangeedit`. It waits for `afteredit` to publish changes. Try editing **Notes** too. Text skips numeric validation and still gets saved.

::: details Read the submitted editing code
<<< ./agent-benchmark/editing.ts
:::

## What changed when we fixed MCP?

Each round included 16 submissions from the same agent. A pass required strict TypeScript, a production build and browser checks on the first try.

| Resources | Original hosted | Local fix | Live fix |
| --- | ---: | ---: | ---: |
| Task alone | 1/4 | 1/4 | 1/4 |
| MCP | 2/4 | 4/4 | 4/4 |
| Skill | 4/4 | 4/4 | 4/4 |
| Skill and MCP | 4/4 | 4/4 | 4/4 |
| Total | 11/16 | 13/16 | 13/16 |

With MCP alone, both CSV attempts passed in the first round, but both editing attempts failed. After the fix, all four passed. Replaying the same requests lets us measure how retrieval changed. Two coding attempts per task are too few to establish why the generated code improved.

### Why 20 lookups came back empty

The hosted catalog still used its October 15 snapshot. A required package had been retired, and the refresh rejected the whole catalog when it couldn’t find that package. The previous index stayed online. Asking for an exact 4.35.0 match against a 4.29.0 index correctly returned nothing.

We kept the checks for each current product, made the retired bundle optional and rebuilt from [Core sources declaring 4.35.0](https://github.com/revolist/revogrid/tree/acd57312acde20a2f4a935a5578d7b30cfa73d52). We also indexed the grid’s public event map. A lookup for `beforeedit` now returns the event, while `BeforeEdit` returns the TypeScript type. For plain searches where no document contains every term, PostgreSQL can now consider partial matches within the same filters.

We first tested the fix locally. Then we deployed it to [RevoGrid MCP](https://mcp.rv-grid.com/ready) and rebuilt the production catalog on December 27 using [Core 4.35.0](https://github.com/revolist/revogrid/tree/e9e22b1eb5b9041468eca10bcf0b1ab48c23a888).

- **Same queries.** Only 4 of 24 original MCP calls returned records, all for Core 4.29.0. Replaying those exact calls against each rebuilt index returned Core 4.35.0 records for **24 of 24**.
- **Fresh queries.** The agent chose its own queries again. All **21 of 21 local calls** and **22 of 22 live calls** returned records for Core 4.35.0. A match means at least one result came back. A broad search can still rank an unrelated page first.

Try asking your agent to “Use [RevoGrid MCP](/guide/mcp) to inspect `beforerangeedit` in `@revolist/revogrid` at my installed version. Show the version you found and how to get each row’s ID. Check the installed types before changing my code.” Use one symbol per exact lookup. For a question with several keywords, use `search_revogrid_docs`.

### Live results by task

| Resources | Editing | CSV | Total |
| --- | ---: | ---: | ---: |
| Task alone | 0/2 | 1/2 | 1/4 |
| MCP | 2/2 | 2/2 | 4/4 |
| Skill | 2/2 | 2/2 | 4/4 |
| Skill and MCP | 2/2 | 2/2 | 4/4 |

Without either resource, both editing attempts compiled but failed to save a zero. That’s why the first demo asks you to replace 11 with 0. One CSV attempt also passed an unsupported `type` option to the CSV formatter. TypeScript caught that error before the browser opened.

Compare the [original submissions](/blog/revogrid-ai-agent-benchmark.json), [local rerun](/blog/revogrid-ai-agent-benchmark-rerun.json) and [live submissions, queries and replay](/blog/revogrid-ai-agent-benchmark-live.json). The downloads include the runner metadata, prompts, source code and grader output.

## Try CSV export without downloading a file

Click **Order ID** to sort, then **Preview CSV**. Check that **A-30** comes first, its note stays in one field despite the comma, and **C-20** keeps its zero. **Cancel export** runs the same export with a listener that cancels `beforeexport`. The result should be `null`.

<OrderTest task="csv" />

The agent looked up `ExportFilePlugin` and `ExportFormat`. The submitted code uses the built-in `ExportFilePlugin` and calls `exportString`. We enabled exporting in the host. The [skill’s CSV reference](https://github.com/revolist/skills/blob/3ca1faff8f7ed08ab2c4a343a26003942e00df1e/skills/revogrid/references/csv.md) already contains almost this entire solution. This task measures how well an agent applies an available example.

<<< ./agent-benchmark/csv.ts

`getPlugins()` returns a promise for an array. To get just the exporter, use `await grid.getPlugin(ExportFilePlugin)` as shown above.

## How we ran the benchmark

We used the public [editing and CSV tasks and browser checks](https://github.com/revolist/skills/tree/3ca1faff8f7ed08ab2c4a343a26003942e00df1e/evals/code) for MIT-licensed RevoGrid Core. We clarified that notes must be saved even though only quantities need validation. We ran each task twice per setup in fresh CLI sessions and empty working directories, reversing the submission order for the second batch. We asked for TypeScript only, with no browsing, local files, compiler feedback or repairs. We removed enclosing Markdown fences where needed.

- **Codex CLI 0.180.0-alpha.5.1** used its default model at medium effort. A separate check reported `gpt-6.3-astra`. The individual traces did not identify the model.
- **Skill delivery** used the [Core instructions](https://github.com/revolist/skills/blob/3ca1faff8f7ed08ab2c4a343a26003942e00df1e/skills/revogrid/SKILL.md) plus the editing or CSV reference. This tests the supplied guidance. Automatic skill discovery remains untested.
- **MCP access** used the original hosted service, a local PostgreSQL instance and finally the rebuilt production index. All eight MCP-enabled sessions per round made at least one lookup. We allowed up to three read-only calls per session.
- **Grading** used Node 24.22.1, TypeScript 5.9.3, Vite 8.4.4, Playwright 1.62.1 and Chromium 151.0.7922.34 on an Apple M1 Pro running macOS 27.2.1. All 11 evaluator controls passed. Each candidate had to type-check, build and pass the browser assertions. Paste events were synthetic. We scored correctness only, so there was no timing warm-up.

These scores apply to the runner and setup above. To evaluate the coding agent you use, run the same prompts and browser checks with its skill and MCP integrations.

## Replay a submission

Download the [live results](/blog/revogrid-ai-agent-benchmark-live.json) as `results.json` in an empty directory. Save this script as `extract-candidate.mjs` next to `results.json`. It selects the first editing attempt with no extra resources.

```js
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const { submissions } = JSON.parse(readFileSync('results.json', 'utf8'));
const candidate = submissions.find(
  (row) => row.mode === 'baseline' && row.task === 'editing' && row.run === 1,
);
assert.ok(candidate, 'No matching submission in results.json');
process.stdout.write(candidate.source);
```

Generate and read the candidate file.

```sh
node extract-candidate.mjs > candidate.ts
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

Expect a nonzero exit with **Zero edit was not committed**. Change the selector to `row.mode === 'both'`, extract the file again and rerun the evaluator. That submission should finish with `"passed":true`.
