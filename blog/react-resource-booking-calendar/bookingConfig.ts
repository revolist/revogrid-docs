import type {
  EventSchedulerConfig,
  EventSchedulerEventChangedDetail,
} from '@revolist/scheduler';

export function createBookingConfig(
  onAccepted: (detail: EventSchedulerEventChangedDetail) => void,
): EventSchedulerConfig {
  return {
    view: 'resourceTimeline',
    weekStartDate: '2026-06-08',
    dateRange: { start: '2026-06-08', end: '2026-06-08' },
    timeZone: 'UTC',
    locale: 'en-GB',
    timeRange: { start: '07:00', end: '19:00' },
    slotMinutes: 30,
    snapMinutes: 30,
    resourceColumnSize: 160,
    timelineColumnSize: 42,
    rowSize: 68,
    currentTimeMarker: false,
    editable: true,
    allowCreate: true,
    allowMove: true,
    allowResize: true,
    allowDelete: false,
    allowMultiResourceAssignment: false,
    selection: { clipboard: false, bulkActions: false },
    conflicts: {
      enabled: true,
      scope: 'same-resource',
      policy: 'mark',
      rules: {
        overlap: 'error',
        'outside-availability': 'error',
        'blocked-time': 'error',
        'invalid-duration': 'error',
      },
      messages: {
        overlap: 'This resource already has a booking in that time.',
        'outside-availability': 'Bookings must stay between 08:00 and 18:00.',
        'blocked-time': 'Room A is unavailable from 13:00 to 15:00.',
      },
    },
    nonWorkingTime: {
      enabled: true,
      workingDays: [1, 2, 3, 4, 5],
      workingHours: { start: '08:00', end: '18:00' },
    },
    onEventCreate: onAccepted,
    onEventUpdate: onAccepted,
    onEventMove: onAccepted,
    onEventResize: onAccepted,
  };
}
