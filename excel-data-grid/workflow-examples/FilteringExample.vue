<script setup lang="ts">
import RevoGrid from '@revolist/vue3-datagrid';
// These Pro plugins add filter inputs and selection filters.
import {
  AdvanceFilterPlugin,
  FilterHeaderPlugin,
  FIlTER_SELECTION,
} from '@revolist/revogrid-pro';
import '@revolist/revogrid-pro/styles.css';

const rows = [
  { customer: 'Nordlys Telecom', region: 'EMEA', revenue: 125000 },
  { customer: 'Aurora Capital', region: 'AMER', revenue: 98000 },
  { customer: 'Brightwater', region: 'EMEA', revenue: 175000 },
];
const columns = [
  {
    name: 'Customer',
    prop: 'customer',
    size: 180,
    filter: ['string'],
    sortable: true,
  },
  {
    name: 'Region',
    prop: 'region',
    size: 120,
    filter: [FIlTER_SELECTION],
    sortable: true,
  },
  {
    name: 'Revenue',
    prop: 'revenue',
    size: 120,
    filter: ['number'],
    sortable: true,
  },
];
const plugins = [AdvanceFilterPlugin, FilterHeaderPlugin];
const filter = { selection: { sourceRowTypes: ['rgRow'] } };
</script>

<template>
  <RevoGrid
    :source="rows"
    :columns="columns"
    :plugins="plugins"
    :filter="filter"
    resize
    style="height: 300px"
  />
</template>
