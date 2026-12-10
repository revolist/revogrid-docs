import type {
  AiMetricsResult,
  AiResultContent,
  AiTableResult,
} from '@revolist/ui/ai';
import {
  groups,
  mobileProject,
  portalProject as portal,
  portfolioTotals,
  projects,
  useShowcaseFormatting,
  type ShowcaseLabels,
} from './showcaseData';
import {
  portfolioSpendPercent,
  portalStartAdjustment,
} from './showcasePortfolio';

export interface AssistantExample {
  prompt: string;
  answer: string;
  result?: AiResultContent;
}

const highestBudgetGroup = groups.reduce((highest, group) =>
  group.budget > highest.budget ? group : highest,
);
const review = groups.find((group) => group.status === 'Review')!;
const commerce = projects.find((project) => project.id === 'COM')!;
const resizedStart = portal.hour + portalStartAdjustment;

function substitute(template: string, values: Record<string, string | number>) {
  return template.replace(/\{(\w+)\}/g, (token, key: string) =>
    String(values[key] ?? token),
  );
}

function metrics(
  title: string,
  ...items: AiMetricsResult['items']
): AiMetricsResult {
  return { kind: 'metrics', title, items };
}

function statusBudgetTable(
  labels: ShowcaseLabels,
  money: (budget: number) => string,
): AiTableResult {
  return {
    kind: 'table',
    title: labels.budgetByStatus,
    columns: [{ label: labels.status }, { label: labels.sum, numeric: true }],
    rows: [
      ...groups.map((group) => [labels[group.status], money(group.budget)]),
      [labels.grandTotal, money(portfolioTotals.budget)],
    ],
  };
}

export function useShowcaseAssistantExample(
  view: string,
  labels: ShowcaseLabels,
) {
  const { clock, dateAt, money, percent } = useShowcaseFormatting();
  const examples: Record<string, () => AssistantExample> = {
    grid: () => ({
      prompt: labels.assistantGridPrompt,
      answer: substitute(labels.assistantGridAnswer, {
        count: projects.length,
      }),
      result: metrics(
        labels.totalBudget,
        { label: labels.sum, value: money(portfolioTotals.budget) },
        {
          label: labels.average,
          value: money(portfolioTotals.budget / projects.length),
        },
      ),
    }),
    pivot: () => ({
      prompt: labels.assistantPivotPrompt,
      answer: substitute(labels.assistantPivotAnswer, {
        status: labels[highestBudgetGroup.status],
      }),
      result: statusBudgetTable(labels, money),
    }),
    charts: () => ({
      prompt: labels.assistantChartsPrompt,
      answer: substitute(labels.assistantChartsAnswer, {
        percent: percent(portfolioSpendPercent),
        budget: money(portfolioTotals.budget),
      }),
      result: metrics(
        labels.totalBudget,
        { label: labels.totalBudget, value: money(portfolioTotals.budget) },
        { label: labels.spent, value: money(portfolioTotals.spent) },
        {
          label: labels.remaining,
          value: money(portfolioTotals.budget - portfolioTotals.spent),
        },
      ),
    }),
    gantt: () => ({
      prompt: labels.assistantGanttPrompt,
      answer: substitute(labels.assistantGanttAnswer, {
        predecessor: commerce.name,
        project: portal.name,
      }),
      result: metrics(
        labels.finishToStart,
        {
          label: labels.finishDate,
          value: dateAt(commerce.start + commerce.duration - 1),
        },
        { label: labels.startDate, value: dateAt(portal.start) },
      ),
    }),
    scheduler: () => ({
      prompt: labels.assistantSchedulerPrompt,
      answer: substitute(labels.assistantSchedulerAnswer, {
        project: portal.name,
        day: labels.calendarDays.split('|')[portal.day],
        minutes: Math.abs(portalStartAdjustment) * 60,
      }),
      result: metrics(
        portal.name,
        { label: labels.previousStart, value: clock(portal.hour) },
        { label: labels.newStart, value: clock(resizedStart) },
      ),
    }),
    kanban: () => ({
      prompt: labels.assistantKanbanPrompt,
      answer: substitute(labels.assistantKanbanAnswer, {
        count: review.members.length,
        progress: percent(review.progress),
      }),
      result: metrics(labels.Review, {
        label: labels.sum,
        value: money(review.budget),
      }),
    }),
  };
  return (gridEditTurn: boolean): AssistantExample => {
    if (gridEditTurn) {
      const rename = {
        project: mobileProject.name,
        name: labels.gridRenamedProject,
      };
      return {
        prompt: substitute(labels.assistantGridEditPrompt, rename),
        answer: substitute(labels.assistantGridEditAnswer, rename),
      };
    }
    return examples[view]();
  };
}
