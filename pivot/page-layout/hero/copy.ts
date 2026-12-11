export const sceneOrder = [
  'pivot',
  'trends',
  'breakdown',
  'variance',
  'answers',
] as const;
export type Scene = 'grid' | (typeof sceneOrder)[number];

export const defaultTourCopy = {
  title: 'Pivot, charts and AI walkthrough',
  views: { grid: 'Data Grid', pivot: 'Pivot', charts: 'Charts' },
  topOverruns: 'Largest overruns',
  assistant: {
    assistantTitle: 'AI assistant',
    assistantShortTitle: 'AI',
    assistantWelcome: 'Ask about this view',
    assistantPlaceholder: 'Ask about this view…',
    assistantWorking: 'Reading this view…',
  },
  steps: {
    pivot: {
      prompt: 'Pivot budget by workstream and region, per quarter',
      answer:
        'Grouped {count} monthly rows by workstream and region, with quarters across the top and budget totals in each cell.',
    },
    trends: {
      prompt: 'Plot monthly spend for each workstream',
      answer:
        'Plotted monthly spend for all four workstreams. Experience peaked in August during the launch.',
    },
    breakdown: {
      prompt: 'Break spend down by region, quarter by quarter',
      answer:
        'Grouped spend by region for each quarter. The ticks mark planned budget and turn red when spending goes over.',
    },
    variance: {
      prompt: 'Show variance between spend and budget',
      answer:
        'Switched to variance. Red cells are over budget and blue cells are under.',
    },
    answers: {
      prompt: 'Where are we most over budget?',
      answer:
        'Experience in EMEA had the largest overrun in Q3. The highlighted cell shows the difference.',
    },
  },
  table: {
    raw: 'Monthly project budget and spend',
    pivot: 'Budget by workstream and region',
    variance: 'Variance by workstream and region',
    project: 'Project',
    rows: 'Rows',
    columns: 'Columns',
    values: 'Values',
    quarter: 'Quarter',
    rowCount: '{count} rows',
    workstream: 'Workstream',
    region: 'Region',
    month: 'Month',
    budget: 'Budget',
    spent: 'Spent',
    varianceColumn: 'Variance',
    total: 'Total',
    grandTotal: 'Grand total',
    under: 'Under budget',
    over: 'Over budget',
  },
  charts: {
    trends: 'Monthly spend by workstream',
    breakdown: 'Spend by region, per quarter',
    totalSpent: '{amount} spent',
    launch: 'Experience launch',
    budget: 'Budget',
  },
};

export type TourCopy = typeof defaultTourCopy;
