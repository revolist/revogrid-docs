<script setup lang="ts">
import { computed, onMounted, onBeforeUnmount, ref, useId, watch } from 'vue';
import { useData, withBase } from 'vitepress';
import { Button, Dropdown } from '@revolist/ui/vue';
import type {
  EventSchedulerConfig,
  EventSchedulerPlugin,
  EventSchedulerRemoteCommandReceipt,
} from '@revolist/scheduler';
import {
  bookingSeed,
  bookingResources,
} from '../../examples/scheduler-workflows/shared/fixtures';
import '@revolist/scheduler/styles.css';
import '@revolist/revogrid-pro/styles.css';
import '@revolist/ui/styles.css';

const { isDark } = useData();
const theme = computed(() => (isDark.value ? 'dark' : 'light'));
const responseLabelId = useId();
const responseOptions = [
  { value: 'accept', label: 'Accept move' },
  { value: 'reject', label: 'Reject move' },
  { value: 'lose', label: 'Save, then lose reply' },
];
const rooms = bookingResources.slice(0, 2).map((room) => ({
  ...room,
  avatarUrl: withBase(`/blog/react-resource-booking-calendar/${room.id}.webp`),
}));
const host = ref<HTMLElement>();
const mode = ref('accept');
const notice = ref('Loading bookings…');
const busy = ref(true);
const unknown = ref(false);
const workshop = {
  ...bookingSeed[0],
  title: 'Workshop',
  metadata: { revision: '1' },
};
const savedStart = ref(workshop.startDateTime.slice(11, 16));
const receipts = new Map<string, EventSchedulerRemoteCommandReceipt>();
let scheduler: EventSchedulerPlugin | undefined;
let grid: HTMLRevoGridElement | undefined;
let disposed = false;
let observer: ResizeObserver | undefined;

watch(isDark, (dark) => {
  if (grid) grid.theme = dark ? 'darkCompact' : 'compact';
});

onMounted(async () => {
  try {
    const [{ defineCustomElements }, { EventSchedulerPlugin }] =
      await Promise.all([
        import('@revolist/revogrid/loader'),
        import('@revolist/scheduler'),
      ]);
    await defineCustomElements();
    if (disposed || !host.value) return;
    const element = document.createElement('revo-grid');
    grid = element;
    element.theme = isDark.value ? 'darkCompact' : 'compact';
    element.plugins = [EventSchedulerPlugin];
    const config: EventSchedulerConfig = {
      view: 'resourceTimeline',
      weekStartDate: '2026-06-08',
      dateRange: { start: '2026-06-08', end: '2026-06-08' },
      timeZone: 'UTC',
      editable: true,
      allowDelete: false,
      locale: 'en-GB',
      slotMinutes: 60,
      resourcePanel: false,
      labels: { resourceColumn: 'Room' },
      timelineHeaderRows: [{ id: 'time', unit: 'time' }],
      rowSize: 60,
      currentTimeMarker: false,
      allowCreate: false,
      allowMove: false,
      allowResize: false,
      eventEditor: false,
      remote: {
        enabled: true,
        mode: 'remote',
        optimistic: true,
        rollbackOnError: true,
        refreshPolicy: 'changed-range',
        query: { retry: 0, refetchOnWindowFocus: false },
        loadResources: () => ({ resources: rooms }),
        loadEvents: () => ({
          events: [{ ...workshop }, { ...bookingSeed[1] }],
          rangeComplete: true,
        }),
        loadAvailability: () => ({ availability: [] }),
        commands: {
          resourceId: 'article-workshop',
          async submit({ operationId, command }) {
            const response = mode.value;
            await new Promise((resolve) => setTimeout(resolve, 650));
            if (response === 'reject' || !command.event) {
              return {
                operationId,
                status: 'rejected',
                message: 'Room change declined.',
              };
            }
            workshop.startDateTime = command.event.startDateTime;
            workshop.endDateTime = command.event.endDateTime;
            savedStart.value = workshop.startDateTime.slice(11, 16);
            workshop.metadata = {
              revision: String(Number(workshop.metadata.revision) + 1),
            };
            const receipt = {
              revision: workshop.metadata.revision,
              operationId,
              status: 'accepted' as const,
              changes: { event: { ...workshop } },
            };
            receipts.set(operationId, receipt);
            if (response === 'lose')
              throw new Error('Reply lost after commit.');
            return receipt;
          },
          recover: ({ operationId }) =>
            Promise.resolve(
              receipts.get(operationId) ?? { operationId, status: 'unknown' },
            ),
        },
      },
    };
    const statuses = {
      pending: 'Saving the proposed time…',
      committed: 'Accepted. The receipt confirms the workshop time.',
      rejected: 'Rejected. The workshop is back at its previous time.',
      unknown: 'Reply lost. Look up the receipt to confirm the saved time.',
    };
    for (const [status, message] of Object.entries(statuses)) {
      element.addEventListener(
        'event-scheduler-remote-mutation-' + status,
        () => {
          notice.value = message;
          unknown.value = status === 'unknown';
          busy.value = status === 'pending';
        },
      );
    }
    const hostElement = host.value;
    let lastWidth = 0;
    function fitTimeline() {
      const width = hostElement.clientWidth;
      if (!width || lastWidth === width) return;
      lastWidth = width;
      const compact = width < 500;
      const resourceColumnSize = compact ? 76 : 130;
      const start = compact ? '09:00' : '08:00';
      const end = compact ? '13:00' : '14:00';
      element.eventScheduler = {
        ...config,
        timeRange: { start, end },
        resourceColumnSize,
        timelineColumnSize: Math.floor(
          (width - resourceColumnSize - 2) / (compact ? 4 : 6),
        ),
      };
    }
    fitTimeline();
    hostElement.append(element);
    observer = new ResizeObserver(fitTimeline);
    observer.observe(hostElement);
    await element.componentOnReady();
    const installed = await element.getPlugins();
    if (disposed) return;
    scheduler = installed.find(
      (p): p is EventSchedulerPlugin => p instanceof EventSchedulerPlugin,
    );
    if (!scheduler) throw new Error('Scheduler unavailable');
    await scheduler.refreshVisibleRange();
    busy.value = false;
    notice.value = 'Ready to move the workshop.';
  } catch {
    notice.value = 'The schedule could not load. Reload the page to try again.';
  }
});
onBeforeUnmount(() => {
  disposed = true;
  observer?.disconnect();
  grid?.remove();
});
function move() {
  const later = savedStart.value === '09:00';
  scheduler?.editEvent('workshop', {
    startDateTime:
      workshop.startDateTime.slice(0, 11) +
      (later ? '11:00' : '09:00') +
      ':00.000Z',
    endDateTime:
      workshop.startDateTime.slice(0, 11) +
      (later ? '13:00' : '11:00') +
      ':00.000Z',
  });
}
async function recover() {
  for (const id of scheduler?.getRemoteState().unknownMutationIds ?? [])
    await scheduler?.recoverRemoteMutation(id);
}
</script>
<template>
  <section
    class="blog-demo-card blog-demo-card--padded receipt-example"
    aria-label="Interactive booking and receipt"
    :data-theme="theme"
  >
    <header class="receipt-header">
      <strong>Meeting rooms</strong><span>Mon 8 June · UTC</span>
    </header>
    <div class="blog-demo-grid-frame receipt-frame">
      <div ref="host" class="schedule-grid"></div>
      <div class="receipt-actions">
        <div class="receipt-response">
          <span :id="responseLabelId">API response</span>
          <Dropdown
            v-model="mode"
            class-name="rv-select"
            :source="responseOptions"
            :config="{ ariaLabelledBy: responseLabelId, theme }"
            :disabled="busy || unknown"
          />
        </div>
        <Button v-if="unknown" type="button" size="compact" :on-click="recover">
          Look up receipt
        </Button>
        <Button
          v-else
          type="button"
          variant="primary"
          size="compact"
          :disabled="busy"
          :on-click="move"
        >
          Move to {{ savedStart === '09:00' ? '11:00' : '09:00' }}
        </Button>
      </div>
      <p role="status">
        {{ notice }} <strong>Stored start · {{ savedStart }} UTC</strong>
      </p>
    </div>
  </section>
</template>
<style scoped>
.receipt-example .receipt-frame {
  background: var(--vp-c-bg);
  border-radius: 12px;
  overflow: hidden;
}
.receipt-header,
.receipt-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}
.receipt-header {
  justify-content: space-between;
  margin-bottom: 12px;
}
.receipt-header span {
  font-size: 0.82rem;
  color: var(--vp-c-text-2);
}
.schedule-grid {
  container: receipt-timeline / inline-size;
  height: 163px;
  width: 100%;
  position: relative;
  overflow: hidden;
}
.schedule-grid :deep(revo-grid) {
  height: 100%;
  width: 100%;
  min-height: 0;
  --revo-grid-header-padding: 0 4px;
}
@container receipt-timeline (max-width: 499px) {
  .schedule-grid :deep(.event-scheduler-resource-cell__avatar) {
    display: none;
  }
  .schedule-grid :deep(.event-scheduler-event__content--timeline) {
    padding-inline: 2px;
  }
  .schedule-grid :deep(.event-scheduler-event__title) {
    font-size: 11px;
    font-weight: 600;
    white-space: normal;
    overflow-wrap: anywhere;
  }
}
@container receipt-timeline (max-width: 310px) {
  .schedule-grid
    :deep(
      .event-scheduler-event--short .event-scheduler-event__content--timeline
    ) {
    padding-inline: 0;
    letter-spacing: -0.02em;
  }
}
.receipt-actions {
  padding: 16px;
}
.receipt-response {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.82rem;
}
.receipt-response :deep(.rv-select) {
  width: auto;
}
.receipt-example p {
  margin: 0;
  padding: 0 16px 16px;
  font-size: 0.88rem;
}
.receipt-example p strong {
  display: block;
}
</style>
