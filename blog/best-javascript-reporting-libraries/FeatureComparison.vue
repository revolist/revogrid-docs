<script setup lang="ts">
import { computed, ref } from 'vue';
import { Button as UiButton } from '@revolist/ui/vue';
import '@revolist/ui/styles.css';
import { comparisons } from './features';

const props = defineProps<{ group: keyof typeof comparisons }>();
const comparison = computed(() => comparisons[props.group]);
const selected = ref<string[]>([]);
const columns = computed(() =>
  comparison.value.tools
    .map(([name, url], index) => ({ name, url, index }))
    .filter(
      ({ name }) => !selected.value.length || selected.value.includes(name),
    ),
);

const rows = computed(() =>
  comparison.value.rows.map(([feature, ...cells]) => ({
    feature,
    values: columns.value.map(({ name, index }) => {
      const cell = cells[index];
      return {
        name,
        ...(typeof cell === 'string'
          ? { text: cell, included: false, href: undefined }
          : cell),
      };
    }),
  })),
);

function toggle(name: string) {
  const next = selected.value.includes(name)
    ? selected.value.filter((tool) => tool !== name)
    : [...selected.value, name];
  selected.value = next.length === comparison.value.tools.length ? [] : next;
}
</script>

<template>
  <div class="feature-comparison">
    <div
      class="shortlist"
      role="group"
      :aria-label="'Filter ' + comparison.title"
    >
      <UiButton
        size="compact"
        :variant="selected.length ? 'secondary' : 'primary'"
        :aria-pressed="!selected.length"
        @click="selected = []"
        >All {{ comparison.tools.length }}</UiButton
      >
      <UiButton
        v-for="[name] in comparison.tools"
        :key="name"
        size="compact"
        :variant="selected.includes(name) ? 'primary' : 'secondary'"
        :aria-pressed="selected.includes(name)"
        @click="toggle(name)"
        >{{ name }}</UiButton
      >
    </div>
    <div class="hint" role="status">
      <template v-if="selected.length">
        Showing {{ columns.length }} of {{ comparison.tools.length }}. Select
        tools to add or remove columns.
      </template>
      <template v-else-if="columns.length > 5">
        Select tools to compare side by side, or scroll across to see all
        {{ columns.length }}.
      </template>
      <template v-else>Select tools to compare them side by side.</template>
    </div>
    <div
      class="matrix-scroll"
      tabindex="0"
      role="region"
      :aria-label="comparison.title + ' comparison'"
    >
      <table
        :aria-label="comparison.title"
        :style="{ '--columns': columns.length }"
      >
        <thead>
          <tr>
            <th scope="col">Feature</th>
            <th v-for="tool in columns" :key="tool.name" scope="col">
              <a :href="tool.url">{{ tool.name }}</a>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="{ feature, values } in rows" :key="feature">
            <th scope="row">{{ feature }}</th>
            <td v-for="cell in values" :key="cell.name">
              <span
                v-if="cell.included"
                class="check"
                aria-label="Included"
                role="img"
                >✓</span
              >
              <a v-if="cell.href" :href="cell.href">{{ cell.text }}</a>
              <template v-else>{{ cell.text }}</template>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<style scoped>
.feature-comparison {
  margin: 20px 0;
  container-type: inline-size;
}
.shortlist {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
.hint {
  margin: 8px 0 12px;
  color: var(--vp-c-text-2);
  font-size: 13px;
  line-height: 1.5;
}
.matrix-scroll {
  overflow: auto;
  border: 1px solid var(--vp-c-divider);
  border-radius: 10px;
}
.matrix-scroll:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 2px;
}
.feature-comparison table {
  display: table;
  table-layout: fixed;
  border-spacing: 0;
  border-collapse: separate;
  width: 100%;
  min-width: calc(118px + var(--columns) * 112px);
  margin: 0;
  overflow: visible;
}
.feature-comparison :is(th, td) {
  border: 0;
  padding: 11px 8px;
  font-size: 13px;
  line-height: 1.45;
  vertical-align: middle;
  text-align: left;
  white-space: normal;
  overflow-wrap: anywhere;
}
.feature-comparison th {
  color: var(--vp-c-text-1);
  font-weight: 600;
  background: var(--vp-c-bg-soft);
}
.feature-comparison tbody :is(td, th) {
  border-top: 1px solid var(--vp-c-divider);
  background: var(--vp-c-bg);
}
.feature-comparison tbody tr:hover > * {
  background: var(--vp-c-bg-soft);
}
.feature-comparison th:first-child {
  position: sticky;
  left: 0;
  width: 118px;
  box-shadow: 1px 0 var(--vp-c-divider);
}
.feature-comparison thead a {
  font-weight: 600;
  color: var(--vp-c-text-1);
  font-size: 12px;
  letter-spacing: -0.02em;
}
.feature-comparison a {
  color: inherit;
  text-decoration: underline;
  text-decoration-color: var(--vp-c-text-3);
  text-underline-offset: 3px;
}
.feature-comparison a:hover {
  color: var(--vp-c-brand-1);
}
.check {
  color: var(--vp-c-brand-1);
  font-weight: 700;
  margin-right: 4px;
}
@container (max-width: 500px) {
  .shortlist {
    gap: 8px;
  }
  .shortlist :deep(button) {
    min-height: 32px;
  }
  .feature-comparison table {
    min-width: calc(96px + var(--columns) * 110px);
  }
  .feature-comparison :is(th, td) {
    padding-inline: 6px;
  }
  .feature-comparison th:first-child {
    width: 96px;
  }
}
</style>
