export const bookingResources = [
  { id: 'room-a', name: 'Room A', capacity: 1, color: '#2563eb' },
  { id: 'room-b', name: 'Room B', capacity: 1, color: '#7c3aed' },
  {
    id: 'projector',
    name: 'Portable projector',
    capacity: 1,
    color: '#0f766e',
  },
];

export const bookingAvailability = [
  ...['08', '09', '10', '11', '12'].map((day) => ({
    id: `open-${day}`,
    kind: 'working' as const,
    title: 'Opening hours',
    startDateTime: `2026-06-${day}T08:00:00.000Z`,
    endDateTime: `2026-06-${day}T18:00:00.000Z`,
  })),
  {
    id: 'maintenance',
    resourceId: 'room-a',
    kind: 'blocked' as const,
    title: 'Projector maintenance',
    startDateTime: '2026-06-08T13:00:00.000Z',
    endDateTime: '2026-06-08T15:00:00.000Z',
  },
];

export const bookingSeed = [
  {
    id: 'workshop',
    resourceId: 'room-a',
    title: 'Customer workshop',
    startDateTime: '2026-06-08T09:00:00.000Z',
    endDateTime: '2026-06-08T11:00:00.000Z',
  },
  {
    id: 'interview',
    resourceId: 'room-b',
    title: 'Interview',
    startDateTime: '2026-06-08T11:00:00.000Z',
    endDateTime: '2026-06-08T12:00:00.000Z',
  },
];

export type Booking = (typeof bookingSeed)[number] & {
  metadata: { revision: string };
};

export const employees = [
  { id: 'ana', name: 'Ana', role: 'support', group: 'Service', capacity: 1 },
  {
    id: 'bruno',
    name: 'Bruno',
    role: 'support',
    group: 'Service',
    capacity: 1,
  },
  {
    id: 'clara',
    name: 'Clara',
    role: 'support',
    group: 'Service',
    capacity: 1,
  },
];

export const shiftAvailability = [
  ...['08', '09', '10', '11', '12'].map((day) => ({
    id: `shift-hours-${day}`,
    kind: 'working' as const,
    title: 'Support working hours',
    startDateTime: `2026-06-${day}T09:00:00.000Z`,
    endDateTime: `2026-06-${day}T17:00:00.000Z`,
  })),
  {
    id: 'ana-time-off',
    resourceId: 'ana',
    kind: 'holiday' as const,
    title: 'Ana: approved time off',
    startDateTime: '2026-06-09T00:00:00.000Z',
    endDateTime: '2026-06-10T00:00:00.000Z',
  },
];

export const shiftSeed = [
  {
    id: 'bruno-tue',
    resourceId: 'bruno',
    title: 'Support',
    type: 'shift',
    status: 'confirmed',
    startDateTime: '2026-06-09T09:00:00.000Z',
    endDateTime: '2026-06-09T17:00:00.000Z',
  },
  {
    id: 'clara-tue',
    resourceId: 'clara',
    title: 'Support',
    type: 'shift',
    status: 'confirmed',
    startDateTime: '2026-06-09T09:00:00.000Z',
    endDateTime: '2026-06-09T13:00:00.000Z',
  },
];

export const staffingDemand = [
  {
    id: 'tuesday-support',
    label: 'Tuesday support',
    role: 'support',
    required: 2,
    startDateTime: '2026-06-09T09:00:00.000Z',
    endDateTime: '2026-06-09T17:00:00.000Z',
  },
];
