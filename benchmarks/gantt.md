---
title: RevoGrid Gantt Browser Benchmark
description: Reproducible browser measurements for RevoGrid Gantt rendering, navigation, task editing, scheduling, hierarchy, memory, and DOM virtualization.
pageClass: benchmarks-page
aside: false
outline: false
head:
  - - meta
    - name: keywords
      content: RevoGrid Gantt benchmark, JavaScript Gantt performance, 10000 task Gantt, Gantt scrolling FPS, Gantt memory benchmark
---

<script setup>
import GanttBenchmarkResults from '../.vitepress/theme/GanttBenchmarkResults.vue'
</script>

# RevoGrid Gantt browser benchmark

> [10,000 editable tasks and 19,796 dependencies in a live browser demo](https://gantt.rv-grid.com/?example=big-data)

Each result is the median of five measured runs after one warm-up. The raw samples, browser version, and machine specifications are available below.

[Open the interactive benchmark](https://gantt.rv-grid.com/?example=benchmark) · [Raw JSON](/benchmarks/gantt/latest.json) · [Raw CSV](/benchmarks/gantt/latest.csv) · [Dataset generator](https://github.com/revolist/gantt/blob/main/src/examples/benchmark/gantt-benchmark-data.ts) · [Playwright runner](https://github.com/revolist/gantt/blob/main/scripts/run-gantt-benchmark.mjs)

## Results for 10,000 tasks and 19,796 dependencies

These are five-run medians from the normal-density project. Both runs used headless Chromium 147 on an Apple M1 Pro at 1440 × 900. December used Gantt 4.7.1, Core 4.34.0, and a newer macOS build. The differences include those environment changes.

| Measurement | August 10, 2026 | December 10, 2026 |
| --- | ---: | ---: |
| Data applied to interactive | 637 ms | 601.1 ms |
| Vertical scrolling | 56.7 FPS | 60 FPS |
| Horizontal scrolling | 60 FPS | 60 FPS |
| Move preview | 157.5 ms | 174.9 ms |
| Move release to committed paint | 634.2 ms | 455.9 ms |
| Resize preview | 189.5 ms | 183.1 ms |
| Resize release to committed paint | 525.9 ms | 475.8 ms |

Group collapse took 29.5 ms in December versus 18.1 ms in August. Initial whole-page JavaScript heap rose from 35.6 to 66.8 MiB.

Scrolling values are capped at 60 FPS. Load timing starts when the generated project is applied to the grid. The [August samples](/benchmarks/gantt/reference-2026-08-10.csv) and [December samples](/benchmarks/gantt/reference-2026-12-10.csv) include every repetition.

<ClientOnly>
  <GanttBenchmarkResults />
</ClientOnly>

## Dataset matrix

The reference run covers 100, 1,000, 5,000, and 10,000 total task rows at three deterministic dependency densities:

| Density | Target relationship count | Construction |
| --- | ---: | --- |
| Sparse | 0.5 × task count | Forward-only leaf relationships |
| Normal | 1.9796 × task count | The 10,000-task case contains exactly 19,796 relationships |
| High | 4 × task count | Multiple unique forward relationships per leaf task |

Every project uses deterministic 25-row hierarchy groups. Dependencies connect leaf tasks only, remain unique and acyclic, and use stable IDs. Initial load, vertical navigation, editing, dependency, hierarchy, memory, and DOM cases use a three-month timeline; horizontal navigation uses the same case matrix across twenty years.

## Measurement definitions

- **Interactive:** the grid has fired `aftergridrender`, the Gantt plugin snapshot contains the exact task and dependency counts, the timeline viewport exists, a leaf task bar is mounted and hit-testable, and two animation frames have completed.
- **Navigation:** scripted viewport traversal records frame intervals, raw FPS, a 60 Hz-capped value, frames over 20 ms, and browser long tasks over 50 ms.
- **Move and resize:** Playwright drives the real pointer interaction. Results separate pointer-down-to-preview from pointer-up-to-committed-paint latency.
- **Dependency update:** one public dependency-collection replacement is timed through recalculated snapshot and painted schedule.
- **Hierarchy:** public Tree plugin collapse/expand operations are timed through projected and painted rows.
- **Memory:** Chromium heap is sampled five times after initial readiness and after the scripted interaction loop, with garbage collection requested through the DevTools protocol.
- **DOM footprint:** mounted row elements, unique logical rows, cells, task bars, dependency elements, and all page nodes are retained in the raw results.

Each case/scenario/run opens an isolated browser page. Dataset generation and navigation-to-interactive are published separately from source-apply-to-interactive so fixture construction and module loading are not hidden inside the chart-render number.

## Run it locally

Check out [the December 10 benchmark revision](https://github.com/revolist/gantt/tree/d44f6725ab9a26b565edf3fb4c0442889d8a1ee9) and save the [dependency measurement patch](/benchmarks/gantt/dependency-update-observer.patch) in the repository root. From that directory, run:

```sh
git apply dependency-update-observer.patch
pnpm install --frozen-lockfile
pnpm exec playwright install chromium
pnpm benchmark:run
```

The runner writes the samples, reference screenshot, and walkthrough video under `benchmarks/results/`. The patch waits for the edited lag value in the plugin snapshot and then for paint. The August harness waited for a full-grid render event, so the two dependency-update timings use different completion signals.

## Reference image and video

![RevoGrid Gantt browser benchmark with 10,000 tasks, exact dependency count, live metrics, and virtualized timeline](/benchmarks/gantt/gantt-benchmark-reference.png)

<video controls muted playsinline preload="metadata" poster="/benchmarks/gantt/gantt-benchmark-reference.png" style="width: 100%; border-radius: 12px;">
  <source src="/benchmarks/gantt/gantt-benchmark-walkthrough.webm" type="video/webm">
</video>

## Known limitations

- A separate diagnostic run overlapped the start of the December 100-task measurements. The 1,000-, 5,000-, and 10,000-task cases ran after it finished.
- Results describe the documented machine and exact Chromium build, not every user device.
- The reference harness uses Vanilla TypeScript; React, Vue, and Angular wrapper overhead is excluded.
- Chromium heap values cover the complete page and are not RevoGrid-only allocations.
- Headless Chromium frame pacing differs from a physical display, so both raw and 60 Hz-capped FPS are retained.
- The deterministic projects are synthetic and local. Network, backend persistence, mobile hardware, custom application renderers, and vendor products are not included.
- Interaction recalculation measurements include the associated browser render. The separate Enterprise scheduler microbenchmark isolates the scheduling engine.

## Comparison policy

Do not compare these values directly with a vendor’s published number unless the browser, machine, task/dependency graph, hierarchy, timeline, renderers, virtualization settings, readiness definition, and interaction script are all normalized. Use this repository’s harness unchanged for an apples-to-apples comparison.
