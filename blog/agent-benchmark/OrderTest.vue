<script setup lang="ts">
import { onMounted, ref } from 'vue';

const props = defineProps<{ task: 'editing' | 'csv' }>();
const editing = props.task === 'editing';
const host = ref<HTMLElement>();
const message = ref(editing ? 'No saves yet.' : 'No export yet.');
const ready = ref(false);
const changes = ref<string[]>([]);
let grid: HTMLRevoGridElement;
let cancel = false;

onMounted(async () => {
  if (!customElements.get('revo-grid')) {
    const { defineCustomElements } = await import('@revolist/revogrid/loader');
    await defineCustomElements();
  }
  await customElements.whenDefined('revo-grid');
  if (!host.value) return;
  grid = document.createElement('revo-grid');
  grid.style.cssText = 'height: 160px; min-height: 0; width: 100%';
  const id = {
    prop: 'id',
    name: 'Order ID',
    readonly: true,
    sortable: true,
    size: 96,
  };
  const quantity = {
    prop: 'quantity',
    name: 'Quantity',
    sortable: true,
    size: 100,
  };
  const notes = { prop: 'notes', name: 'Notes', size: editing ? 122 : 170 };
  grid.columns = editing ? [id, quantity, notes] : [id, notes, quantity];
  grid.source = editing
    ? [
        { id: 'B-10', quantity: 22, notes: 'alpha' },
        { id: 'C-20', quantity: 33, notes: 'beta' },
        { id: 'A-30', quantity: 11, notes: 'gamma' },
      ]
    : [
        { id: 'B-10', notes: 'line 1\nline 2', quantity: 22 },
        { id: 'C-20', notes: 'He said "yes"', quantity: 0 },
        { id: 'A-30', notes: 'comma, inside', quantity: 11 },
      ];
  if (editing) {
    grid.range = true;
    grid.useClipboard = true;
    const { attachEditing } = await import('./editing');
    attachEditing(grid, (patch) => {
      changes.value = [...changes.value.slice(-3), JSON.stringify(patch)];
      message.value = 'Latest saves in memory';
    });
    grid.addEventListener('beforeedit', (e) => {
      if (e.defaultPrevented) message.value = 'Invalid quantity. No new save.';
    });
    grid.addEventListener('beforerangeedit', (e) => {
      if (e.defaultPrevented) message.value = 'Paste rejected. No new saves.';
    });
  } else {
    grid.exporting = true;
    grid.readonly = true;
    grid.addEventListener('beforeexport', (e) => {
      if (cancel) e.preventDefault();
    });
  }
  if (!host.value) return;
  host.value.append(grid);
  await grid.componentOnReady?.();
  ready.value = true;
});

async function preview(canceled: boolean) {
  ready.value = false;
  cancel = canceled;
  try {
    const { exportOrders } = await import('./csv');
    message.value = (await exportOrders(grid)) ?? 'null — export canceled';
  } catch {
    message.value = 'Export failed. Reload the example and try again.';
  } finally {
    cancel = false;
    ready.value = true;
  }
}
</script>

<template>
  <div class="order-test" :data-task="task">
    <div ref="host" class="grid-host"></div>
    <div v-if="!editing" class="actions">
      <button :disabled="!ready" @click="preview(false)">Preview CSV</button>
      <button :disabled="!ready" @click="preview(true)">Cancel export</button>
    </div>
    <output aria-live="polite">{{ [message, ...changes].join('\n') }}</output>
  </div>
</template>

<style scoped>
.order-test {
  margin: 20px 0;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  overflow: hidden;
}
.grid-host {
  min-height: 160px;
  background: white;
  color: #17243b;
  font-size: 14px;
}
.grid-host :deep(revo-grid) {
  border: 0;
}
.actions {
  display: flex;
  padding: 12px;
  gap: 8px;
  flex-wrap: wrap;
}
button {
  font: inherit;
  font-size: 14px;
  border-radius: 6px;
  padding: 6px 12px;
  background: var(--vp-c-default-soft);
}
button:first-child {
  background: #254fbb;
  color: white;
}
button:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}
output {
  display: block;
  padding: 14px;
  background: var(--vp-c-bg-soft);
  font: 13px/1.6 var(--vp-font-family-mono);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}
</style>
