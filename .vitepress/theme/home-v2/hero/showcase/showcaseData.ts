import { computed } from 'vue';
import { useData } from 'vitepress';
import noah from '../../../../../scripts/product-film/assets/noah.webp';
import maya from '../../../../../scripts/product-film/assets/maya.webp';
import leo from '../../../../../scripts/product-film/assets/leo.webp';
import sophia from '../../../../../scripts/product-film/assets/sophia.webp';
import nina from '../../../../../scripts/product-film/assets/nina.webp';
import liam from '../../../../../scripts/product-film/assets/liam.webp';
import type { FilmProject } from '../../../../../scripts/product-film/data.mjs';
import { groups, portfolio } from './showcasePortfolio';

export { groups, portfolioTotals } from './showcasePortfolio';

const portraits: Record<string, string> = {
  noah,
  maya,
  leo,
  sophia,
  nina,
  liam,
};

export const projects = portfolio.map((row) => ({
  ...row,
  photo: portraits[row.portrait],
}));
export const portalProject = projects.find((row) => row.id === 'CPT')!;
export const mobileProject = projects.find((row) => row.id === 'MOB')!;
export const largestBudgetProject = projects.reduce((highest, project) =>
  project.budget > highest.budget ? project : highest,
);

export const groupFor = (row: FilmProject) =>
  groups.find((group) => group.status === row.status)!;
export type ShowcaseLabels = Record<string, string>;

export function useShowcaseFormatting() {
  const { lang } = useData();
  const currency = computed(
    () =>
      new Intl.NumberFormat(lang.value, {
        style: 'currency',
        currency: 'USD',
        maximumFractionDigits: 0,
      }),
  );
  const compact = computed(
    () =>
      new Intl.NumberFormat(lang.value, {
        style: 'currency',
        currency: 'USD',
        notation: 'compact',
        maximumFractionDigits: 0,
      }),
  );
  const hours = computed(
    () =>
      new Intl.DateTimeFormat(lang.value, {
        timeZone: 'UTC',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
      }),
  );
  const dates = computed(
    () =>
      new Intl.DateTimeFormat(lang.value, {
        timeZone: 'UTC',
        month: 'short',
        day: 'numeric',
      }),
  );
  const percent = computed(
    () => new Intl.NumberFormat(lang.value, { style: 'percent' }),
  );
  return {
    dateAt: (day: number) => dates.value.format(Date.UTC(2026, 3, 6 + day)),
    money: (budget: number) => currency.value.format(budget * 1000),
    shortMoney: (budget: number) => compact.value.format(budget * 1000),
    percent: (value: number) => percent.value.format(value / 100),
    clock: (hour: number) =>
      hours.value.format(
        Date.UTC(2026, 3, 6, Math.floor(hour), (hour % 1) * 60),
      ),
  };
}
