<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useData } from 'vitepress';
import type { SalesChannel } from './report';
import type { SalesPreviewState } from './mount';

const host = ref<HTMLElement>();
const { isDark } = useData();
const channel = ref<SalesChannel>('');
const updating = ref(false);
const state = ref<SalesPreviewState>({
  ready: false,
  loading: true,
  error: '',
  region: '',
  grandTotal: null,
});
const disabled = computed(
  () => !state.value.ready || state.value.loading || updating.value,
);
const total = computed(() =>
  state.value.grandTotal === null
    ? ''
    : new Intl.NumberFormat('en-US').format(state.value.grandTotal),
);
let example:
  Awaited<ReturnType<typeof import('./mount').mountSalesPivot>> | undefined;
let controller: AbortController | undefined;
let disposed = false;

async function start() {
  example?.destroy();
  controller?.abort();
  const attempt = new AbortController();
  controller = attempt;
  channel.value = '';
  state.value = { ...state.value, ready: false, loading: true, error: '' };
  try {
    const { mountSalesPivot } = await import('./mount');
    if (disposed || attempt.signal.aborted || !host.value) return;
    const mounted = await mountSalesPivot(host.value, {
      dark: isDark.value,
      signal: attempt.signal,
      onState(next) {
        if (!disposed && !attempt.signal.aborted) state.value = next;
      },
    });
    if (disposed || attempt.signal.aborted) mounted.destroy();
    else {
      example = mounted;
      example.setTheme(isDark.value);
    }
  } catch (cause) {
    if (!disposed && !attempt.signal.aborted) {
      state.value = {
        ...state.value,
        loading: false,
        error:
          cause instanceof Error
            ? cause.message
            : 'The sales report could not load.',
      };
    }
  }
}

async function changeChannel(event: Event) {
  const next = (event.target as HTMLSelectElement).value as SalesChannel;
  const previous = channel.value;
  channel.value = next;
  updating.value = true;
  try {
    await example?.setChannel(next);
  } catch (cause) {
    if (!disposed) {
      channel.value = previous;
      state.value = {
        ...state.value,
        error:
          cause instanceof Error
            ? cause.message
            : 'The filter could not be applied.',
      };
    }
  } finally {
    updating.value = false;
  }
}

watch(isDark, (dark) => example?.setTheme(dark));
onMounted(start);
onBeforeUnmount(() => {
  disposed = true;
  controller?.abort();
  example?.destroy();
});
</script>

<template>
  <section
    class="sales-pivot-example"
    aria-label="Interactive sales Pivot report"
  >
    <header>
      <div>
        <h3>Sales by region and quarter</h3>
        <p>Seven sample sales records · one region per page</p>
      </div>
      <label>
        Sales channel
        <select :value="channel" :disabled="disabled" @change="changeChannel">
          <option value="">All channels</option>
          <option value="Online">Online</option>
          <option value="Direct">Direct</option>
        </select>
      </label>
    </header>
    <p class="sales-pivot-status" role="status" aria-live="polite">
      <template v-if="state.ready && !state.loading">
        Showing {{ state.region }} · Grand total {{ total }}
      </template>
      <template v-else-if="state.loading">Loading the sales report…</template>
    </p>
    <p v-if="state.error" class="sales-pivot-error" role="alert">
      {{ state.error }}
      <button type="button" @click="start">Try again</button>
    </p>
    <div
      ref="host"
      class="sales-pivot-canvas"
      :aria-busy="state.loading || updating"
    />
    <p class="sales-pivot-note">
      This preview calculates the sample sales in your browser. The Node.js
      example below runs the same report in SQLite.
    </p>
  </section>
</template>

<style scoped>
.sales-pivot-example {
  margin: 24px 0;
  padding: 20px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 12px;
  background: var(--vp-c-bg);
}
.sales-pivot-example header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  flex-wrap: wrap;
  gap: 16px;
}
.sales-pivot-example h3 {
  margin: 0;
  font-size: 18px;
}
.sales-pivot-example header p,
.sales-pivot-status,
.sales-pivot-note {
  color: var(--vp-c-text-2);
  font-size: 13px;
  line-height: 1.6;
}
.sales-pivot-example header p {
  margin: 4px 0 0;
}
.sales-pivot-example label {
  display: grid;
  gap: 5px;
  font-size: 13px;
}
.sales-pivot-example select,
.sales-pivot-example button {
  padding: 6px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg-soft);
  color: var(--vp-c-text-1);
  font: inherit;
}
.sales-pivot-example select:disabled {
  opacity: 0.6;
}
.sales-pivot-example select:focus-visible,
.sales-pivot-example button:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 3px;
}
.sales-pivot-status {
  min-height: 21px;
  margin: 14px 0 8px;
}
.sales-pivot-canvas {
  width: 100%;
  min-width: 0;
  min-height: 320px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  overflow: hidden;
}
.sales-pivot-error {
  color: var(--vp-c-danger-1);
}
.sales-pivot-note {
  margin: 12px 0 0;
}
@media (max-width: 640px) {
  .sales-pivot-example {
    padding: 12px;
  }
}
</style>
