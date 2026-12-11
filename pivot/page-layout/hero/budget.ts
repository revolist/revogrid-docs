export const budgetYear = 2026;
export const quarters = ['Q1', 'Q2', 'Q3', 'Q4'];
export const workstreams = [
  { id: 'Platform', color: '#257de0' },
  { id: 'Operations', color: '#f47230' },
  { id: 'Security', color: '#00b894' },
  { id: 'Experience', color: '#f2a600' },
];
export const regions = [
  { id: 'Americas', color: '#7655eb' },
  { id: 'EMEA', color: '#ea73a3' },
  { id: 'APAC', color: '#12a06f' },
];

// Sample project budgets and variances by quarter, in thousands of dollars.
const projects = [
  ['Commerce API', 0, 0, [66, 72, 78, 84], [-2.4, -3.6, -2.4, 5]],
  ['Data platform', 0, 1, [54, 60, 63, 66], [-2.7, -1.8, -2.4, -3.2]],
  ['Search indexing', 0, 2, [42, 45, 51, 54], [-1.3, -1.8, -2.4, -2]],
  ['Billing automation', 1, 0, [36, 36, 39, 39], [-3.6, -3.6, -4, -4.4]],
  ['Usage reporting', 1, 1, [30, 30, 33, 33], [-3, -3.1, -3.4, -2.4]],
  ['Research ops', 1, 2, [24, 24, 27, 27], [-2.4, -2.4, -2.8, -2.8]],
  ['Access controls', 2, 0, [27, 27, 30, 42], [-2.8, -2.9, -2.6, -4.5]],
  ['Audit exports', 2, 1, [21, 24, 24, 36], [-2.2, -2.1, -2.5, 3.7]],
  ['Key rotation', 2, 2, [18, 18, 21, 33], [-1.6, -1.9, -2.1, 8.8]],
  ['Mobile app', 3, 0, [48, 54, 72, 54], [-2.9, -3.7, 6.5, -3.5]],
  ['Customer portal', 3, 1, [42, 45, 60, 45], [-2.9, -3.4, 22.7, -3.4]],
  ['Design system', 3, 2, [30, 33, 42, 33], [-2.3, -2.2, -0.1, -2]],
] as const;

export const months = Array.from({ length: 12 }, (_, month) => month);
export const records = [...months].reverse().flatMap((month) =>
  projects.map(([project, workstream, region, budgets, variances]) => {
    const quarter = Math.floor(month / 3);
    const budget = (budgets[quarter] * 1000) / 3;
    const quarterSpend = (budgets[quarter] + variances[quarter]) * 1000;
    const remainder = Math.round(quarterSpend / 3 / 100) * 100;
    const split = [
      remainder - 200,
      remainder + 300,
      quarterSpend - remainder * 2 - 100,
    ];
    if (project === 'Customer portal' && quarter === 2) {
      // The August launch drives the peak in the trend and the Q3 overrun.
      split[0] = 23_000;
      split[1] = 36_700;
      split[2] = 23_000;
    }
    const spent = Math.round(split[month % 3]);
    return {
      project,
      workstream,
      region,
      month,
      quarter,
      budget,
      spent,
      variance: spent - budget,
    };
  }),
);
type Record = (typeof records)[number];

export function summarize(rows: Record[]) {
  const { budget, spent } = rows.reduce(
    (total, row) => ({
      budget: total.budget + row.budget,
      spent: total.spent + row.spent,
    }),
    { budget: 0, spent: 0 },
  );
  return { budget, spent, variance: spent - budget };
}

function byQuarter(rows: Record[]) {
  return quarters.map((_, quarter) =>
    summarize(rows.filter((row) => row.quarter === quarter)),
  );
}

export const matrix = workstreams.map((stream, workstream) => {
  const rows = records.filter((row) => row.workstream === workstream);
  return {
    ...stream,
    rowCount: rows.length,
    quarters: byQuarter(rows),
    total: summarize(rows),
    regions: regions.map((item, region) => {
      const area = rows.filter((row) => row.region === region);
      return { id: item.id, quarters: byQuarter(area), total: summarize(area) };
    }),
  };
});
export const totals = byQuarter(records);
export const total = summarize(records);

export const monthlySpend = workstreams.map((stream, workstream) => ({
  ...stream,
  values: months.map(
    (month) =>
      summarize(
        records.filter(
          (row) => row.month === month && row.workstream === workstream,
        ),
      ).spent,
  ),
}));

export const regionalSpend = regions.map((item, region) => ({
  ...item,
  values: byQuarter(records.filter((row) => row.region === region)),
}));

export const overruns = matrix
  .flatMap((stream) =>
    stream.regions.flatMap((region) =>
      region.quarters.map(({ variance }, quarter) => ({
        workstream: stream.id,
        region: region.id,
        quarter,
        variance,
      })),
    ),
  )
  .sort((a, b) => b.variance - a.variance)
  .slice(0, 3);
