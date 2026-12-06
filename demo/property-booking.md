---
title: Property Booking Scheduler Demo
description: Book properties by the night with conflict prevention, guest capacity checks, and daily occupancy totals.
pageClass: demo-page-class no-x-padding no-top-padding no-bottom-padding
layout: doc
aside: false
footer: false
prev: false
next: false
editLink: false
head:
  - - meta
    - name: keywords
      content: property booking demo, reservation calendar, nightly booking scheduler, occupancy totals, React booking calendar, Vue booking calendar, Angular booking calendar
---

<script setup>
import '@revolist/revogrid-pro/styles.css'
import '@revolist/scheduler/styles.css'
import { defineAsyncComponent, ref } from 'vue'
import EmbeddedShowcaseShell from '../.vitepress/theme/EmbeddedShowcaseShell.vue'
import plusIcon from '@fortawesome/fontawesome-free/svgs/solid/plus.svg?raw'
const booking = ref()
function addBooking() { booking.value?.querySelector('button[aria-label="New booking"]')?.click() }

const PropertyBooking = defineAsyncComponent(() =>
  import('@revogrid-demos/pro-advanced-scheduler/src/examples/property-booking/PropertyBooking.vue')
)
</script>

<DemoPageLayout demo-id="property-booking" embedded-header v-slot="{ setHeaderSlots, title, description }">
  <EmbeddedShowcaseShell :title="title" :description="description" @header-slots-ready="setHeaderSlots">
    <template #leading><button class="rv-btn rv-btn-primary demo-shell__add" type="button" aria-label="New booking" title="New booking" @click="addBooking" v-html="plusIcon" /></template>
    <template #header-controls>
      <a class="rv-btn" href="https://pro.rv-grid.com/guides/event-scheduler/scheduling-rules/#conflict-outcomes" target="_blank" rel="noopener">Booking rules</a>
    </template>
  <div ref="booking" class="demo-main-widget">
    <PropertyBooking />
  </div>
  </EmbeddedShowcaseShell>
</DemoPageLayout>

<style scoped>
.demo-main-widget {
  min-height: 0;
  height: 100%;
  border-radius: 0;
}
.demo-main-widget :deep(.property-booking-demo__toolbar > button[aria-label='New booking']) { display: none; }
.demo-main-widget :deep(.rv-calendar-navigator > .rv-date-picker) { display: none; }
.demo-main-widget :deep(.rv-calendar-navigator > button) { border-radius: 0; box-shadow: none; }
.demo-main-widget :deep(.rv-calendar-navigator > button + button) { margin-inline-start: 0; border-inline-start: 0; }
.demo-main-widget :deep(.rv-calendar-navigator > button:first-child) { border-start-start-radius: 8px; border-end-start-radius: 8px; }
.demo-main-widget :deep(.rv-calendar-navigator > button:nth-child(3)) { border-start-end-radius: 8px; border-end-end-radius: 8px; }
.demo-main-widget :deep(.property-booking-demo) { height: 100%; min-height: 0; }
.demo-main-widget :deep(.property-booking-demo__grid) { min-height: 0; flex: 1 1 0; }
</style>
