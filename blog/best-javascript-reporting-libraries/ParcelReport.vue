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
let resize;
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
    function fitColumns(width) {
      const extra = Math.max(0, Math.floor((width - 288) / 4));
      grid.columns = [
        { prop: 'id', name: 'Ref', size: 54 + extra },
        { prop: 'amount', name: 'USD', size: 68 + extra },
        { prop: 'service', name: 'Service', size: 72 + extra },
        { prop: 'team', name: 'Team', size: 90 + extra },
      ];
    }
    fitColumns(host.value.clientWidth);
    resize = new ResizeObserver(([entry]) =>
      fitColumns(entry.contentRect.width),
    );
    resize.observe(host.value);
    grid.style.height = '198px';
    grid.style.minHeight = '0';
    refresh();
    host.value.replaceChildren(grid);
  } catch {
    failed.value = true;
  }
});
onBeforeUnmount(() => {
  resize?.disconnect();
  grid?.remove();
});

function download(name, content, type) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(new Blob([content], { type }));
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}

function downloadDetails() {
  // All fields in this fixture are fixed identifiers, labels or integer cents.
  const lines = visible.value.map(({ id, team, service, cents }) =>
    [id, team, service, cents].join(','),
  );
  download(
    `parcel-details-${selected.value || 'all'}.csv`,
    ['Ref,Team,Service,Cents', ...lines].join('\r\n'),
    'text/csv;charset=utf-8',
  );
}

const building = ref(false);
const workbookFailed = ref(false);
async function downloadWorkbook() {
  building.value = true;
  workbookFailed.value = false;
  const snapshot = rows.value;
  try {
    const { parcelWorkbook } = await import('./parcel-pivot.mjs');
    const bytes = await parcelWorkbook(snapshot);
    if (!host.value) return;
    download(
      'parcel-all-services.xlsx',
      bytes,
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );
  } catch {
    workbookFailed.value = true;
  } finally {
    building.value = false;
  }
}

function downloadStatement() {
  download(
    'parcel-statement.html',
    statementHtml(rows.value),
    'text/html;charset=utf-8',
  );
}
</script>

<template>
  <section class="blog-demo-card parcel" aria-label="Parcel billing example">
    <header>
      <strong>Parcel charges</strong>
      <label
        ><input v-model="withCredit" :disabled="building" type="checkbox" /> Apply $24 credit for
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
    <div class="detail-actions">
      <p aria-live="polite" aria-atomic="true">
        {{ selected || 'All charges' }} · {{ visible.length }} lines ·
        {{ money(total(visible)) }}
      </p>
      <button type="button" @click="downloadDetails">
        Download {{ selected || 'all' }} CSV
      </button>
    </div>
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
      <button type="button" :disabled="building" @click="downloadWorkbook">
        {{ building ? 'Building workbook…' : 'Download all services XLSX' }}
      </button>
      <button type="button" @click="downloadStatement">
        Download printable HTML
      </button>
    </footer>
    <p v-if="workbookFailed" role="alert">
      Workbook generation failed. Try again or download the printable statement.
    </p>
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
@media (max-width: 520px) {
  .grid-host :deep(.rgCell),
  .grid-host :deep(revogr-header .rgHeaderCell .header-content) {
    padding-inline: 5px;
    font-size: 13px;
  }
}
.detail-actions {
  margin: 0.75rem 0;
}
.grid-host {
  min-width: 0;
}
.detail-actions,
header,
.tools,
footer,
label {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}
.detail-actions,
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
