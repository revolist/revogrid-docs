<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import RevoGrid from '@revolist/vue3-datagrid';
// InfinityScrollPlugin is a Pro feature.
import { InfinityScrollPlugin } from '@revolist/revogrid-pro';
import '@revolist/revogrid-pro/styles.css';

const columns = [
  { name: 'Order', prop: 'id', size: 130 },
  { name: 'Customer', prop: 'customer', size: 170 },
  { name: 'Amount', prop: 'amount', size: 110 },
];
// A local mock server keeps this example runnable. Replace this function with
// a fetch to your API that accepts filter, sort, offset and limit.
const orders = Array.from({ length: 120 }, (_, i) => ({
  id: `ORD-${1000 + i}`,
  customer: i % 2 ? 'Aurora' : 'Brightwater',
  amount: i * 100,
}));
const query = ref('');
const direction = ref<'asc' | 'desc'>('desc');
const mode = ref<'infinite' | 'paged'>('infinite');
const page = ref(0);
const pageSize = 20;
const gridKey = ref(0);
async function requestRows(offset: number, limit: number) {
  const filtered = orders.filter((row) =>
    row.customer.toLowerCase().includes(query.value.toLowerCase()),
  );
  filtered.sort((a, b) =>
    direction.value === 'asc' ? a.amount - b.amount : b.amount - a.amount,
  );
  return {
    data: filtered.slice(offset, offset + limit),
    total: filtered.length,
  };
}
const pagedRows = ref<typeof orders>([]);
const total = ref(0);
async function refreshPage() {
  const result = await requestRows(page.value * pageSize, pageSize);
  pagedRows.value = result.data;
  total.value = result.total;
}
const infinityScroll = {
  chunkSize: pageSize,
  loadData: async (offset: number, limit: number) => {
    const result = await requestRows(offset, limit);
    return { ...result, hasMore: offset + result.data.length < result.total };
  },
};
const plugins = computed(() =>
  mode.value === 'infinite' ? [InfinityScrollPlugin] : [],
);
watch(
  [query, direction, mode],
  () => {
    page.value = 0;
    gridKey.value++;
    void refreshPage();
  },
  { immediate: true },
);
function nextPage() {
  page.value++;
  void refreshPage();
}
function previousPage() {
  page.value = Math.max(0, page.value - 1);
  void refreshPage();
}
</script>

<template>
  <label>Filter <input v-model="query" placeholder="Customer" /></label>
  <button @click="direction = direction === 'asc' ? 'desc' : 'asc'">
    Sort amount: {{ direction }}
  </button>
  <button @click="mode = 'infinite'">Infinite scroll</button>
  <button @click="mode = 'paged'">Paging</button>
  <RevoGrid
    :key="gridKey"
    :source="mode === 'paged' ? pagedRows : []"
    :columns="columns"
    :plugins="plugins"
    :infinity-scroll.prop="mode === 'infinite' ? infinityScroll : undefined"
    readonly
    style="height: 300px"
  />
  <div v-if="mode === 'paged'">
    <button :disabled="page === 0" @click="previousPage">Previous</button>
    Page {{ page + 1 }}
    <button :disabled="(page + 1) * pageSize >= total" @click="nextPage">
      Next
    </button>
  </div>
</template>
