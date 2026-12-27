<script setup>
import { computed, onMounted, onBeforeUnmount, ref, watch } from 'vue';
import { useData } from 'vitepress';
import { charges, credit, money, total, statementHtml } from './statement.mjs';

const { isDark } = useData();
const host = ref();
const failed = ref(false);
const withCredit = ref(false);
const field = ref('service');
const selected = ref('');
const rows = computed(() =>
  withCredit.value ? [...charges, credit] : charges,
);
const groups = computed(() => [
  ...new Set(rows.value.map((row) => row[field.value])),
]);
const details = (group) =>
  rows.value.filter((row) => !group || row[field.value] === group);
const visible = computed(() => details(selected.value));
const theme = computed(() => (isDark.value ? 'darkCompact' : 'compact'));
let grid;
function refresh() {
  if (!grid) return;
  grid.theme = theme.value;
  grid.source = visible.value.map((row) => ({
    ...row,
    amount: money(row.cents),
  }));
}
watch([visible, theme], refresh);
onMounted(async () => {
  try {
    const { defineCustomElements } = await import('@revolist/revogrid/loader');
    await defineCustomElements();
    if (!host.value) return;
    grid = document.createElement('revo-grid');
    grid.readonly = true;
    grid.hideAttribution = true;
    grid.columns = [
      { prop: 'id', name: 'Ref', size: 80 },
      { prop: 'amount', name: 'USD', size: 90 },
      { prop: 'service', name: 'Service', size: 95 },
      { prop: 'team', name: 'Team', size: 110 },
    ];
    grid.style.height = '198px';
    grid.style.minHeight = '0';
    refresh();
    host.value.replaceChildren(grid);
  } catch {
    failed.value = true;
  }
});
onBeforeUnmount(() => grid?.remove());

function download() {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(
    new Blob([statementHtml(rows.value)], { type: 'text/html;charset=utf-8' }),
  );
  link.download = 'parcel-statement.html';
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}
</script>

<template>
  <section class="blog-demo-card parcel" aria-label="Parcel billing example">
    <header>
      <strong>Parcel charges</strong>
      <label
        ><input v-model="withCredit" type="checkbox" /> Apply $24 credit for
        S-204</label
      >
    </header>
    <div class="tools">
      <label
        >Group by
        <select v-model="field" @change="selected = ''">
          <option value="service">Service</option>
          <option value="team">Team</option>
        </select>
      </label>
      <button
        v-for="group in ['', ...groups]"
        :key="group"
        type="button"
        :aria-pressed="selected === group"
        @click="selected = group"
      >
        {{ group || 'All' }} {{ money(total(details(group))) }}
      </button>
    </div>
    <p aria-live="polite" aria-atomic="true">
      {{ selected || 'All charges' }} · {{ visible.length }} lines ·
      {{ money(total(visible)) }}
    </p>
    <div ref="host" class="grid-host"></div>
    <p v-if="withCredit">C-204 reverses the $24 charge for S-204.</p>
    <p v-if="failed" role="alert">
      Could not load the grid. The full statement is still available.
    </p>
    <footer>
      <span
        >Full statement · {{ rows.length }} lines ·
        <strong>{{ money(total(rows)) }}</strong></span
      >
      <button type="button" @click="download">Download printable HTML</button>
    </footer>
  </section>
</template>

<style scoped>
.parcel {
  padding: 1rem;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  font-size: 0.9rem;
  font-variant-numeric: tabular-nums;
}
.grid-host {
  min-width: 0;
}
header,
.tools,
footer,
label {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}
header,
footer {
  justify-content: space-between;
}
header strong {
  font-size: 1.1rem;
}
.tools,
footer {
  margin-top: 1rem;
}
button,
select {
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  min-height: 44px;
  cursor: pointer;
  padding: 0.35rem 0.65rem;
  font: inherit;
}
select {
  appearance: auto;
}
button:hover,
select:hover {
  border-color: var(--vp-c-brand-1);
}
button[aria-pressed='true'],
footer button {
  color: var(--vp-button-brand-text);
  background: var(--vp-button-brand-bg);
}
button:focus-visible,
select:focus-visible,
input:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}
.parcel p {
  margin: 0.75rem 0;
  color: var(--vp-c-text-2);
  font-size: inherit;
}
</style>
