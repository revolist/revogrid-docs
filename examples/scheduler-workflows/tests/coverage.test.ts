import assert from 'node:assert/strict';
import { test } from 'node:test';
import { splitDemand } from '../shared/coverage.ts';
import { shiftSeed, staffingDemand } from '../shared/fixtures.ts';

test('splits a whole-day demand at a partial shift end, exposing the afternoon gap', () => {
  const intervals = splitDemand(staffingDemand, shiftSeed);
  assert.equal(intervals.length, 2);
  const assigned = intervals.map(
    (interval) =>
      new Set(
        shiftSeed
          .filter(
            (shift) =>
              Date.parse(shift.startDateTime) <
                Date.parse(interval.endDateTime) &&
              Date.parse(shift.endDateTime) >
                Date.parse(interval.startDateTime),
          )
          .map((shift) => shift.resourceId),
      ).size,
  );
  assert.deepEqual(assigned, [2, 1]);
  assert.equal(intervals[0].endDateTime, '2026-06-09T13:00:00.000Z');
});

test('staggered half-hour shifts cannot hide a gap inside a coarse demand window', () => {
  const shifts = [
    {
      startDateTime: '2026-06-09T09:00:00Z',
      endDateTime: '2026-06-09T09:15:00Z',
    },
    {
      startDateTime: '2026-06-09T09:30:00Z',
      endDateTime: '2026-06-09T10:00:00Z',
    },
  ];
  const intervals = splitDemand(
    [
      {
        id: 'hour',
        required: 1,
        startDateTime: '2026-06-09T09:00:00Z',
        endDateTime: '2026-06-09T10:00:00Z',
      },
    ],
    shifts,
  );
  assert.equal(intervals.length, 3);
  assert.equal(intervals[1].startDateTime, '2026-06-09T09:15:00.000Z');
  assert.equal(intervals[1].endDateTime, '2026-06-09T09:30:00.000Z');
});
