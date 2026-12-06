type Interval = { startDateTime: string; endDateTime: string };
type Requirement = Interval & { id: string; required: number };

// Coverage counts resources overlapping a requirement. Splitting at every shift
// boundary makes the active resource set constant inside each requirement.
export function splitDemand<T extends Requirement>(
  demands: readonly T[],
  shifts: readonly Interval[],
): T[] {
  return demands.flatMap((demand) => {
    const start = Date.parse(demand.startDateTime);
    const end = Date.parse(demand.endDateTime);
    const cuts = new Set([start, end]);
    for (const shift of shifts) {
      for (const boundary of [shift.startDateTime, shift.endDateTime]) {
        const time = Date.parse(boundary);
        if (time > start && time < end) cuts.add(time);
      }
    }
    const times = [...cuts].sort((a, b) => a - b);
    return times.slice(0, -1).map((time, index) => ({
      ...demand,
      id: `${demand.id}:${time}`,
      startDateTime: new Date(time).toISOString(),
      endDateTime: new Date(times[index + 1]).toISOString(),
    }));
  });
}
