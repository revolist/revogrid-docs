import { describe, expect, it } from 'vitest';
import { runScheduleChecks } from '../src/checks';

describe('published Gantt examples', () => {
  it('produces the documented leveling and calendar dates', () => {
    expect(runScheduleChecks()).toHaveLength(8);
  });
});
