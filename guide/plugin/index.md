---
title: RevoGrid Plugin System
description: Create RevoGrid plugins with definePlugin or BasePlugin, and use events, providers, and lifecycle cleanup to extend the grid.
---

# Plugin System

[<Badge type="tip">Interface: PluginBaseComponent</Badge>](../types/Interface.PluginBaseComponent)
[<Badge type="tip">TypeAlias: PluginProviders</Badge>](../types/TypeAlias.PluginProviders)


RevoGrid offers a powerful and flexible plugin system that allows you to extend its functionality. By creating custom plugins, you can add new features, modify existing behavior, and integrate RevoGrid with other libraries or frameworks.

## Creating a Plugin

You can define a plugin with the `definePlugin` function or create a class that extends `BasePlugin`. Both approaches receive access to the grid, providers, and lifecycle utilities.

### Function plugins with `definePlugin`

Call `definePlugin` once at module scope, then pass the returned definition in the grid's `plugins` property. The setup function runs for each grid using the plugin. Its context provides `revogrid`, `providers`, `addEventListener`, `removeEventListener`, `watch`, `emit`, and `onDestroy`.

Define the plugin in a shared module:

```typescript [cell-logger.ts]
import { definePlugin } from '@revolist/revogrid';

export const CellLogger = definePlugin(({ addEventListener, onDestroy }) => {
  let focusCount = 0;

  addEventListener('beforecellfocus', (event) => {
    focusCount++;
    console.log('Cell focused:', event.detail);
  });

  onDestroy(() => console.log('Cell logger removed'));

  return { getFocusCount: () => focusCount };
}, { name: 'cell-logger' });
```

Register the same definition with the grid in your framework. Each example uses a `cell-logger.ts` file beside the component and the framework's RevoGrid wrapper.

::: code-group

```javascript [JavaScript / TypeScript]
import { defineCustomElements } from '@revolist/revogrid/loader';
import { CellLogger } from './cell-logger';

defineCustomElements();
await customElements.whenDefined('revo-grid');
// Add <revo-grid></revo-grid> to your HTML before running this code.
const grid = document.querySelector('revo-grid');
if (!grid) throw new Error('Add a revo-grid element to the page');
await grid.componentOnReady();
grid.columns = [{ name: 'Name', prop: 'name' }];
grid.source = [{ name: 'Ada' }, { name: 'Grace' }];
grid.plugins = [...(grid.plugins ?? []), CellLogger];

const logger = await grid.getPlugin(CellLogger);
console.log(logger?.getFocusCount());
```

```tsx [React]
import { RevoGrid } from '@revolist/react-datagrid';
import { CellLogger } from './cell-logger';

const columns = [{ name: 'Name', prop: 'name' }];
const source = [{ name: 'Ada' }, { name: 'Grace' }];
const plugins = [CellLogger];

export function App() {
  return <RevoGrid columns={columns} source={source} plugins={plugins} />;
}
```

```vue [Vue]
<script setup lang="ts">
import { VGrid } from '@revolist/vue3-datagrid';
import { CellLogger } from './cell-logger';

const columns = [{ name: 'Name', prop: 'name' }];
const source = [{ name: 'Ada' }, { name: 'Grace' }];
const plugins = [CellLogger];
</script>

<template>
  <VGrid :columns="columns" :source="source" :plugins="plugins" />
</template>
```

```typescript [Angular]
import { Component } from '@angular/core';
import { RevoGrid } from '@revolist/angular-datagrid';
import { CellLogger } from './cell-logger';

@Component({
  selector: 'app-grid',
  standalone: true,
  imports: [RevoGrid],
  template: `<revo-grid [columns]="columns" [source]="source" [plugins]="plugins" />`,
})
export class GridComponent {
  columns = [{ name: 'Name', prop: 'name' }];
  source = [{ name: 'Ada' }, { name: 'Grace' }];
  plugins = [CellLogger];
}
```

```svelte [Svelte]
<script lang="ts">
  import { RevoGrid } from '@revolist/svelte-datagrid';
  import { CellLogger } from './cell-logger';

  const columns = [{ name: 'Name', prop: 'name' }];
  const source = [{ name: 'Ada' }, { name: 'Grace' }];
  const plugins = [CellLogger];
</script>

<RevoGrid {columns} {source} {plugins} />
```

:::

Click different cells to trigger `beforecellfocus`. The JavaScript example retrieves the API immediately after registration, so its initial count is zero. In a framework, access the underlying grid element and call `getPlugin(CellLogger)` when you need the current count.

Listeners and watchers registered through the context are removed automatically when the plugin is removed or the grid is destroyed. Use `onDestroy` to clean up resources you create yourself, such as timers or subscriptions outside the grid. The setup return value is optional; when supplied, it is the public API returned by `grid.getPlugin(CellLogger)`. Keep the same definition reference for registration and lookup: each call to `definePlugin` creates a distinct definition. The optional `name` also allows lookup by name; name lookup returns the plugin host, while lookup by definition returns the setup API.

### Class plugins with `BasePlugin`

For a class-based plugin, extend `BasePlugin`, which provides the grid reference, providers, and utility methods.

#### BasePlugin Class

The `BasePlugin` class serves as a foundational layer for creating plugins. Here's an overview of its interface and capabilities:

<!--@include: ./base.md-->

#### Plugin Lifecycle

1. **Initialization**: When a plugin is created, it initializes with references to the RevoGrid component and its providers.
2. **Event Subscription**: Plugins can subscribe to RevoGrid events using `addEventListener`.
3. **Property Watchers**: Plugins can watch for property changes using `watch`.
4. **Event Emission**: Plugins can emit custom events using `emit`.
5. **Cleanup**: `BasePlugin.destroy()` removes grid listeners and property watchers registered through its helpers. If you override it to release external resources, call `super.destroy()`.


#### Dispatching Events
<!--@include: ./dispatcher.md-->

#### Run class and function plugins together

<!--@include: ./example.md-->



## Use providers for grid state

Inside a plugin, access grid-owned state through its providers and supported grid events. Use the data provider for grid-owned row changes, the column provider for definitions, and the selection, dimension or viewport provider for the corresponding state. If the application owns the rows, route changes through the application's state so the next render preserves them.

The grid can recycle cells during scrolling and sorting. Set cell content through [templates](../jsx.template) and keep row identity in the data. Use the DOM for browser concerns such as measurement, native focus or mounting an overlay.

<!--@include: ../parts/providers.md-->
