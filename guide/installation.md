---
title: RevoGrid Installation
description: Install RevoGrid with npm, pnpm, yarn, bun, or a CDN, then register the Web Components loader for JavaScript or TypeScript projects.
head:
  - - meta
    - name: keywords
      content: RevoGrid installation, npm data grid, JavaScript web component grid, TypeScript grid install, CDN data grid
---

# RevoGrid Installation

You can use RevoGrid in three common ways:

- package manager installation for app projects
- direct CDN usage for prototypes or no-build pages
- framework wrappers for React, Angular, Vue, and Svelte

If you are not sure where to start, use the package-manager flow and register the custom elements loader once in your application entrypoint.

<!--@include: ./parts/_framework.md-->

Using a coding agent? [Install RevoGrid Agent Skills](/guide/ai-agents/) and ask it to find the starter for your framework and check which package your project uses.

## Install from a package manager

Install the core package:

::: code-group

```npm
npm i @revolist/revogrid
```

```pnpm
pnpm add @revolist/revogrid
```

```yarn
yarn add @revolist/revogrid
```

```bun
bun add @revolist/revogrid
```
:::

## Register the Web Components loader

RevoGrid ships as Web Components. Register them once before rendering any grid:

```ts
import { defineCustomElements } from '@revolist/revogrid/loader';

defineCustomElements();
```

This is the standard entrypoint for JavaScript and TypeScript applications. If you are using a framework wrapper, its own installation guide will show the package to install and the wrapper-specific setup.

## CommonJS applications

The package exposes CommonJS entry points for Core and the loader:

```js
const { BasePlugin } = require('@revolist/revogrid');
const { defineCustomElements } = require('@revolist/revogrid/loader');
```

Importing these entry points does not require browser globals. Call
`defineCustomElements()` in the browser to register the Web Components.
For server rendering, use the [hydrate entry point](/guide/ssr).

## Minimal JavaScript or TypeScript setup

Paste this complete example into your browser entry module on a blank page.
It includes the loader registration above. If you already registered the loader,
start at `const grid`.

```ts
import { defineCustomElements } from '@revolist/revogrid/loader';

defineCustomElements();

const grid = document.createElement('revo-grid');
grid.style.height = '320px';

grid.columns = [
  { prop: 'name', name: 'Name' },
  { prop: 'email', name: 'Email' },
];

grid.source = [
  { name: 'Ada Lovelace', email: 'ada@example.com' },
  { name: 'Grace Hopper', email: 'grace@example.com' },
];

document.body.append(grid);
```

You should see Ada Lovelace and Grace Hopper. Double-click a name to edit it,
then press Enter to commit the change.

## No-build integration

For a quick proof of concept, load the grid directly from a CDN.

### Script tag

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@revolist/revogrid@latest/dist/revo-grid/revo-grid.esm.js"></script>
```

### ES modules

```html
<script type="module">
  import { defineCustomElement as defineRevoGrid } from 'https://cdn.jsdelivr.net/npm/@revolist/revogrid@latest/standalone/revo-grid.js/+esm';

  defineRevoGrid();
</script>
```

Use the module version when you want to register the standalone custom element from an ES module.

## Which package should you install?

- Core JavaScript/TypeScript: `@revolist/revogrid`
- React wrapper: start at [React Data Grid](/guide/react/)
- Angular wrapper: start at [Angular Data Grid](/guide/angular/)
- Vue 3 wrapper: start at [Vue 3 Data Grid](/guide/vue3/)
- Svelte wrapper: start at [Svelte Data Grid](/guide/svelte/)

Evaluating Pro or Pro Advanced modules? Use [Get Pro Trial](/trial) to install the 30-day trial, review public demos, and understand the path from evaluation to production.

## Common next steps

- [Quick Start](/guide/): first grid in plain JavaScript.
- [TypeScript Data Grid](/guide/ts/): typed columns and data models.
- [Standalone and ES Modules](/guide/standalone): framework-free module usage.
- [SSR](/guide/ssr): when the browser-only runtime affects your app shell.
