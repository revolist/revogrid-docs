/** Existing advanced-grid examples exposed as individual docs showcases. */
export const ADVANCED_GRID_SHOWCASES = [
  {
    id: 'campaign-performance',
    slug: 'ads-analytics',
    title: 'Ads Analytics',
    description:
      'Explore acquisition and paid media performance across campaigns.',
    directory: 'campaigns',
    source: 'campaigns.ts',
  },
  {
    id: 'product-kpis',
    slug: 'sales-performance',
    title: 'Sales Performance',
    description: 'Compare product revenue, margins, promotions, and targets.',
    directory: 'products',
    source: 'products.ts',
  },
  {
    id: 'sales-to-target',
    slug: 'store-sales-vs-targets',
    title: 'Store Sales vs. Targets',
    description: 'Compare monthly store sales with targets across regions.',
    directory: 'sales-targets',
    source: 'sales-targets.ts',
  },
  {
    id: 'project-budget',
    title: 'Project Budget Tracker',
    description:
      'Track project budgets, actuals, forecasts, and remaining work.',
    directory: 'budget',
    source: 'budget.ts',
  },
  {
    id: 'service-visits',
    slug: 'visit-planner',
    title: 'Visit Planner',
    description:
      'Plan contractor coverage across a rolling facilities schedule.',
    directory: 'visits',
    source: 'visits.ts',
  },
  {
    id: 'category-forecast',
    slug: 'demand-forecast',
    title: 'Demand Forecast',
    description: 'Explore category demand, forecasts, and inventory decisions.',
    directory: 'category-forecast',
    source: 'index.ts',
  },
  {
    id: 'job-schedule',
    slug: 'crew-timesheets',
    title: 'Crew Timesheets',
    description: 'Track crew assignments and hours across venue jobs.',
    directory: 'job-schedule',
    source: 'job-schedule.ts',
  },
  {
    id: 'supplier-quality',
    title: 'Supplier Quality',
    description: 'Review supplier quality, lots, and performance over time.',
    directory: 'supplier-quality',
    source: 'supplier-quality.ts',
  },
  {
    id: 'reliability-index',
    slug: 'service-health',
    title: 'Service Health',
    description: 'Track service objectives, reliability, and incidents.',
    directory: 'reliability-index',
    source: 'reliability-index.ts',
  },
  {
    id: 'scale-up-index',
    slug: 'growth-explorer',
    title: 'Growth Explorer',
    description:
      'Explore company growth rankings and screen businesses by region.',
    directory: 'scale-ups',
    source: 'scale-ups.ts',
  },
  {
    id: 'brand-scorecard',
    title: 'Brand Scorecard',
    description: 'Compare brand performance and plan next-season decisions.',
    directory: 'brands',
    source: 'brands.ts',
  },
  {
    id: 'patient-cohorts',
    slug: 'patient-access',
    title: 'Patient Access',
    description:
      'Explore care navigation signals for referral and appointment planning.',
    directory: 'patient-cohorts',
    source: 'patient-cohorts.ts',
  },
] as const;

export type AdvancedGridShowcaseId =
  (typeof ADVANCED_GRID_SHOWCASES)[number]['id'];
