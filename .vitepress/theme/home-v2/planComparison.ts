import { getPlan } from '../../../commercial/productCatalog';

export interface PlanComparisonContent {
  index: string;
  title: string;
  description: string;
  tableLabel: string;
  plans: { name: string; detail?: string }[];
  groups: {
    title: string;
    rows: { label: string; included: boolean[] }[];
  }[];
  secondary: { href: string; label: string };
}

const trial = getPlan('pro-lite').trial;
export const comparisonTrial = {
  href: trial.requestUrl ?? '/trial',
  label: `Start ${trial.durationDays}-day Pro trial`,
  detail: `${trial.durationDays}-day trial`,
};

export const comparisonBenefits = [
  `Full Pro trial for ${trial.durationDays} days, no login or key`,
  'No per-deployment fee',
  'Pro Advanced adds original source access and Pivot, Kanban, Gantt and Scheduler',
];
