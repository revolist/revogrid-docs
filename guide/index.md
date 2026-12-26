---
title: JavaScript Data Grid with a Live Example
description: Try an editable JavaScript data grid, sort and filter rows, then build your own with RevoGrid in one HTML file. No framework or build step required.
head:
  - - meta
    - name: keywords
      content: JavaScript data grid, TypeScript data grid, RevoGrid quick start, virtual scrolling grid, editable data grid, web component data table
---

# JavaScript Data Grid Quick Start

RevoGrid is an [MIT-licensed](/guide/licensing) JavaScript data grid. Try editing a cell, sorting the Task column, or filtering by Status in the grid below. If you are evaluating libraries before choosing one, see the [JavaScript data grid overview](/) for product capabilities, including open-source Core and commercial Pro options.

## Quick start in 60 seconds

<QuickStartCdnExample />

To build a two-column grid of your own, save this example as an HTML file and open it in a browser. It loads RevoGrid from a CDN. For an npm project, see [installation](/guide/installation).

```html
<!DOCTYPE html>
<html>
  <body>
    <revo-grid style="height: 150px"></revo-grid>

    <script type="module">
      import { defineCustomElement as defineRevoGrid } from 'https://cdn.jsdelivr.net/npm/@revolist/revogrid@4.23.0/standalone/revo-grid.js/+esm';

      defineRevoGrid();

      const grid = document.querySelector('revo-grid');

      grid.columns = [
        { prop: 'name', name: 'Name' },
        { prop: 'role', name: 'Role' },
      ];

      grid.source = [
        { name: 'Ada Lovelace', role: 'Mathematician' },
        { name: 'Grace Hopper', role: 'Computer scientist' },
      ];
    </script>
  </body>
</html>
```


<!--@include: ./parts/_agent-skills.md-->

> Use revogrid to make the existing role column sortable to this JavaScript grid. Keep the CDN setup and verify that sorting keeps names and roles together.

## Why teams use RevoGrid

- [Virtual rows and columns](/guide/performance) keep rendering fast as datasets grow.
- Built-in [focus](/guide/defs#Focus), [range selection](/guide/defs#Range), [editing](/guide/editing), [sorting](/guide/sorting), [filtering](/guide/filters), [column pinning](/guide/column/pin), and [row pinning](/guide/row/pin) cover common grid workflows.
- The same [`<revo-grid>` core](/guide/defs#Web-Component) works across multiple frameworks.
- Public [methods](/guide/programmatic-control) and [events](/guide/api/events) make it possible to build custom workflows without forking the grid.

<!--@include: ./parts/_framework.md-->

<!--@include: ../guide/demos/js/js.overview.md-->

## Basic setup with a custom cell template

RevoGrid can stay simple for read-only tables, or become interactive with custom renderers, editors, and events. This example adds a richer cell template while keeping the same grid setup:

```typescript
<!--@include: ../demo/js/basic-setup.code.ts-->
```

## Next steps

Choose the path that matches what you are building:

- [Installation](/guide/installation): package managers, CDN usage, and loader setup.
- [Get Pro Trial](/trial): install the 30-day Pro trial and compare public demos before purchasing.
- [Overview](/guide/overview): how the grid is structured and when to use it.
- [Connect MCP](/guide/mcp) or share the [LLM documentation](/guide/ai-agents/llms) with your coding agent.
- [Filtering](/guide/filters): enable built-in filtering and custom filter logic.
- [Editing](/guide/editing): inline editing, events, and read-only behavior.
- [Understanding Viewports](/guide/viewports): physical vs virtual indexes, pinned areas, and event coordinates.
- [Programmatic Grid Control](/guide/programmatic-control): methods such as `setDataAt`, `setCellEdit`, and `scrollToRow`.
- [Advanced Configuration](/guide/advanced-configuration): `columnTypes`, `rowDefinitions`, `trimmedRows`, `additionalData`, and plugin-oriented hooks.

## Framework guides

If you are integrating RevoGrid into an application framework, start with the wrapper guide for your stack:

- [TypeScript](/guide/ts/)
- [React](/guide/react/)
- [Angular](/guide/angular/)
- [Vue 3](/guide/vue3/)
- [Svelte](/guide/svelte/)

## Example

<DemoWidgetFrame
  demo="core-60s"
  framework="ts"
  title="RevoGrid getting started demo"
/>

[![Edit RevoGrid - Quick Start](https://codesandbox.io/static/img/play-codesandbox.svg)](https://codesandbox.io/p/sandbox/revogrid-60s-tlxgwn)

## Embed this live demo

Use the hosted widget in a documentation page or sandbox without installing a
package. The example runs on the demo host with its own sample data; it is not
a way to integrate application records or a production license.

Copy this HTML into a page you control:

```html
<iframe
  id="revogrid-example"
  src="https://demo.rv-grid.com/demo.html?demo=core-60s&amp;framework=ts&amp;widget=1&amp;theme=light"
  title="Interactive RevoGrid quick-start demo"
  width="100%"
  height="320"
  style="display:block;width:100%;border:0"
  loading="lazy"
  referrerpolicy="strict-origin-when-cross-origin"
  allowfullscreen
></iframe>
<p>
  <a href="https://demo.rv-grid.com/core-60s/ts">Open the full demo</a>
</p>
<script type="module">
  const frame = document.querySelector('#revogrid-example');
  const widgetOrigin = 'https://demo.rv-grid.com';

  window.addEventListener('message', (event) => {
    const message = event.data;
    if (
      event.origin !== widgetOrigin ||
      event.source !== frame.contentWindow ||
      message?.source !== 'revogrid-demos' ||
      message?.type !== 'revogrid-demo-widget:resize' ||
      message?.demo !== 'core-60s' ||
      !Number.isFinite(message?.height) ||
      message.height <= 0
    ) {
      return;
    }
    // The source panel needs extra room. Limit what the child can request.
    frame.height = String(Math.min(900, Math.max(300, Math.ceil(message.height))));
  });
</script>
```

Try selecting **Toggle source** inside the widget, then close it again. The
resize listener grows and shrinks the iframe to keep the example usable.
Use `theme=dark` for a dark widget and retain a descriptive iframe title.
If your site restricts frames with Content Security Policy (CSP), allow
`https://demo.rv-grid.com` in its `frame-src` directive.

The frame is cross-origin; do not read its DOM or forward real customer data,
credentials, session tokens or application records into it. Have your consent
and privacy policy cover the hosted third-party experience before using it.
The resize message is display metadata, not a data, authorization or
persistence API. In a single-page application, remove the message listener
when removing the frame. For an application you control, use
[RevoGrid's npm installation](/guide/installation) instead.
