---
title: JavaScript Data Grid Overview
description: Understand RevoGrid architecture, virtualized rendering, data ownership, framework integrations, and how to choose between local and server-side workflows.
---

<script setup>
import Grid from '@/demo/vue/DemoHR.vue'
</script>
<style lang="scss" scoped>
.example {
    max-width: 100%;    
}
:deep() {
    .demo-page-wrapper .demo-container {
        width: 100%;
    }
}
</style>

# JavaScript Data Grid Overview

RevoGrid is a framework-independent JavaScript data grid built with Web Components. The core renders a virtualized viewport, provides editing and interaction, and exposes events and methods for a host application to integrate its data and state.

Virtualization reduces the number of DOM cells that need to exist at once; it is not a database, a network cache, or a guarantee of any particular dataset size. Most applications also need to decide how to manage [pinned rows](./defs.md#Row-pinning), [columns](./defs.md#Column), [grouping](./defs.md#Row-grouping), [focus](./defs.md#Focus), and [range selections](./defs.md#Range).

The interactive grid below is an example of a local dataset with user interaction.

<div class="example">
<Grid />
</div>

## Motivation

RevoGrid separates the rendering and interaction layer from the application that owns business data. This lets you build a local spreadsheet-style experience or connect the same grid to a remote data controller without requiring one particular framework or backend.

## Magic behind the scene

RevoGrid's core is built with [Stencil](https://stenciljs.com/) Web Components and a reactive DOM. Framework wrappers expose the same grid through framework-appropriate integrations.

### Architecture at a glance

```text
App / backend data and view state
            |
            v
     source + columns
            |
            v
   Row/column data and projected order
      (sort, filter, grouping)
            |
            v
   Dimension and viewport state
      (sizes, pins, scroll ranges)
            |
            v
      Rendered grid cells

User interaction -> grid events / plugin logic -> app or grid-owned edits
```

| Layer | Responsibility |
| --- | --- |
| Application | Stable record IDs, backend queries, permissions, persistence, retry and conflict policy. |
| Core data | Row and column inputs, local projection and virtual indexes; source objects can be edited in place. |
| Dimensions and viewports | Layout sizes, visible ranges and pinned regions. |
| Rendering and interactions | Visible cells, templates, editing, selection, clipboard, keyboard and scroll handling. |
| Plugins | Extend behavior through the plugin lifecycle, events and public methods. |

The stores and providers underpin the grid, but their internal implementation is not an application state-management contract. Prefer public props, methods and events. For extension points see the [plugin system](/guide/plugin/) and [programmatic control](/guide/programmatic-control). A virtual row index is not a stable database ID: sorting, filtering, grouping and pinning can change its meaning. See [Understanding Viewports](/guide/viewports).

<!--@include: ./parts/_reactive.md-->

### Choose who owns the data

| Workload | Recommended approach |
| --- | --- |
| Local draft or import tool | Let the grid edit its loaded row objects; read the source when saving. |
| Shared application store | Keep grid-facing row identity stable; synchronize changed fields by record ID. |
| Large or sensitive backend dataset | Load a bounded remote window. Apply access control, sorting, filtering and aggregation over the intended scope on the server. |
| Cross-view workspace | Keep shared records and saved view preferences in application state; restore each view's supported filters, sorting and position explicitly. |

Data can be virtualized in the DOM while the entire local source still occupies browser memory. Sorting, filtering and aggregation can work across all loaded rows, not just the visible screen. If a browser cannot afford the payload, use remote windows rather than increasing the render buffer. See [Performance](/guide/performance), [Data loading and syncing](/guide/data-sync), [State persistence](/guide/state-persistence) and [Server-side data](/guide/server-side-data).

## Framework Native Support

Use the appropriate wrapper for your application and its framework-specific cell/editor integrations. Wrapper support does not mean every bundler, server-rendering mode or custom component combination has identical behavior. Test the actual production build, hydration, editing and cleanup in your target browser. For Next.js and other server-rendered shells, see [SSR](/guide/ssr).

<!--@include: ./parts/_framework.md-->

## Why to choose?

The grid offers virtual rendering and common table and spreadsheet interactions without requiring you to implement a virtualized grid from scratch. Use the existing editors and cell templates where they fit, and measure the workloads that matter to your application rather than assuming a generic benchmark will predict responsiveness.

### Editions and integration boundaries

Core is the MIT-licensed data grid. Pro Lite adds commercial grid features, including Excel workflows, Charts and additional editing and formatting capabilities. Pivot, Kanban, Gantt and Scheduler require Pro Advanced. Check the current [feature comparison](/pro/feature-table) and [licensing guide](/guide/licensing) for the applicable package and tier.

For an enterprise evaluation:

- Browser rendering is not authorization. Enforce data access and validated writes on the backend, including export authorization.
- Audit the actual application and enabled plugins under your required Content Security Policy (CSP), network rules and package-access conditions. See [Security](/guide/security).
- Excel values-only import, editing an existing workbook and exporting a new workbook are different contracts. Validate the required file formats, cached formula values, styles and worksheet features with real files. See [Excel export](/guide/data-grid-export-excel).
- Treat package versions, production build and actual browser checks as part of the acceptance criteria. A public Trial test is not a test of a licensed build.

## Where to apply?

- ### Financial Modeling and Analysis

Financial institutions and fintech startups can leverage RevoGrid for complex financial modeling and analysis. Use the grid for editing and displaying financial models, and verify rounding rules, formula semantics, aggregation scope and exported totals in your application.

- ### Project Management Tools

Project management software can benefit from RevoGrid's capabilities to track tasks, deadlines, and progress across multiple projects. The grid's flexibility and performance make it suitable for creating detailed project dashboards that enhance team collaboration and efficiency.

- ### E-Commerce Dashboards

E-commerce platforms can use RevoGrid to manage large inventories, track orders, and analyze customer data. Test frequent inventory updates while users scroll, sort, filter or edit. Keep product and order identities stable across refreshes.

- ### Healthcare Data Management

Healthcare applications can benefit from RevoGrid's ability to handle large datasets, such as patient records, appointment schedules, and treatment histories. Keep medical-record access, audit and data protection in the application and backend; verify what is delivered to the browser.

- ### Educational Platforms

Educational software, including learning management systems (LMS), can use RevoGrid to display and manage student data, course materials, and grades. The grid's customizable nature allows for the creation of intuitive interfaces that cater to the diverse needs of educators and students.

- ### Real Estate Portals

Real estate platforms can utilize RevoGrid to display property listings, including detailed information such as images, descriptions, prices, and agent contacts. Use lightweight custom cells and lazy-loaded images; an image-heavy layout has different resource costs from a text-only grid.

- ### Logistics and Supply Chain Management

For logistics and supply chain applications, RevoGrid can manage and display shipping schedules, inventory levels, and transport routes. Measure live updates and edit conflicts with realistic dispatch data and confirm the server preserves authoritative schedules.


## Find guides for your framework

<!--@include: ./parts/_framework.md-->
