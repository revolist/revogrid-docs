Both plugins count grid focus events and window resizes. Each instance owns its counters and releases its window listener when it is removed.

```ts [focus-counters.ts]
import {
  BasePlugin,
  definePlugin,
  type PluginProviders,
} from '@revolist/revogrid';

export class ClassFocusCounter extends BasePlugin {
  private focusCount = 0;
  private resizeCount = 0;

  private countResize = () => {
    this.resizeCount++;
  };

  constructor(grid: HTMLRevoGridElement, providers: PluginProviders) {
    super(grid, providers);
    this.addEventListener('beforecellfocus', () => {
      this.focusCount++;
    });
    window.addEventListener('resize', this.countResize);
  }

  getCounts() {
    return { focus: this.focusCount, resize: this.resizeCount };
  }

  override destroy() {
    window.removeEventListener('resize', this.countResize);
    super.destroy();
  }
}

export const FunctionFocusCounter = definePlugin(
  ({ addEventListener, onDestroy }) => {
    let focusCount = 0;
    let resizeCount = 0;

    addEventListener('beforecellfocus', () => {
      focusCount++;
    });

    const countResize = () => {
      resizeCount++;
    };
    window.addEventListener('resize', countResize);
    onDestroy(() => window.removeEventListener('resize', countResize));

    return { getCounts: () => ({ focus: focusCount, resize: resizeCount }) };
  },
  { name: 'function-focus-counter' },
);
```

In a Vite TypeScript app with `@revolist/revogrid@4.35.0`, add the controls and a grid host to your HTML.

```html
<button id="toggle-counter">Toggle function counter</button>
<button id="toggle-grid">Mount or unmount</button>
<button id="read-counters">Read counters</button>
<div id="grid-host"></div>
<output id="counters" aria-live="polite"></output>
<script type="module" src="/src/main.ts"></script>
```

Save the definitions above as `src/focus-counters.ts`, then add the entry point.

```ts [main.ts]
import { defineCustomElements } from '@revolist/revogrid/loader';
import { ClassFocusCounter, FunctionFocusCounter } from './focus-counters';

await defineCustomElements();
await customElements.whenDefined('revo-grid');

const host = document.querySelector('#grid-host')!;
const output = document.querySelector('#counters')!;
let grid: HTMLRevoGridElement | undefined;

function mount() {
  const next = document.createElement('revo-grid');
  next.style.height = '240px';
  next.columns = [{ prop: 'name', name: 'Name', sortable: true }];
  next.source = [{ name: 'Grace' }, { name: 'Ada' }];
  next.plugins = [ClassFocusCounter, FunctionFocusCounter];
  grid = next;
  host.append(next);
}

document.querySelector('#toggle-counter')!.addEventListener('click', () => {
  if (!grid) return;
  const plugins = grid.plugins;
  grid.plugins = plugins.includes(FunctionFocusCounter)
    ? plugins.filter((plugin) => plugin !== FunctionFocusCounter)
    : [...plugins, FunctionFocusCounter];
});

document.querySelector('#toggle-grid')!.addEventListener('click', () => {
  if (grid) {
    grid.remove();
    grid = undefined;
    output.textContent = '';
  } else {
    mount();
  }
});

document.querySelector('#read-counters')!.addEventListener('click', async () => {
  const instance = grid;
  const classCounter = await instance?.getPlugin(ClassFocusCounter);
  const functionCounter = await instance?.getPlugin(FunctionFocusCounter);
  if (instance === grid) {
    output.textContent = JSON.stringify({
      class: classCounter?.getCounts() ?? null,
      function: functionCounter?.getCounts() ?? null,
    });
  }
});

mount();
```

Focus different cells and read the counters. Click **Name** to sort with both plugins registered. Toggle the function plugin off, focus another cell, and confirm the class counter still changes. Toggle it back on and read its fresh count. Unmount and remount the grid to create new instances of both plugins.
