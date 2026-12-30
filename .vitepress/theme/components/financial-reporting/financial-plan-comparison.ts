import type { PlanComparisonContent } from '../../home-v2/planComparison';

const plans = [
  { name: 'Core', detail: 'MIT · free' },
  { name: 'Pro Lite' },
  { name: 'Pro Advanced' },
];

const featureGroups = [
  {
    title: 'Grid foundation',
    features: [
      'Virtual scrolling and pinned columns',
      'Editing, ranges, and clipboard',
      'Sorting and CSV export',
    ],
  },
  {
    title: 'Reporting workflows',
    features: [
      'Tree data and advanced filters',
      'Formulas, undo, and redo',
      'Formatted Excel export',
      'On-demand ledger loading',
    ],
  },
  {
    title: 'Advanced analysis and close',
    features: ['Pivot tables and linked charts', 'Close calendar with Gantt'],
  },
];

export const financialPlanComparison: PlanComparisonContent = {
  index: 'Core vs Pro',
  title: 'Start free with Core. Add Pro for reporting.',
  description:
    'Core covers grid rendering and editing. Pro Lite adds formulas, formatted Excel export, and on-demand ledger loading. Pro Advanced adds Pivot and the Gantt close calendar.',
  tableLabel: 'Financial reporting features by plan',
  plans,
  groups: featureGroups.map((group, minimumTier) => ({
    title: group.title,
    rows: group.features.map((label) => ({
      label,
      included: plans.map((_, tier) => tier >= minimumTier),
    })),
  })),
  secondary: {
    href: '/pro/feature-table',
    label: 'See the full feature table',
  },
};
