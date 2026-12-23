import { ENTITIES, INCOME, isIncomeCredit } from './accounts.ts';
import { ACTUAL_THROUGH, FORECAST_MONTHS } from './periods.ts';
import {
  matchesEntity,
  matchesJournal,
  journalAmount,
  planningId,
  planningKey,
  reportingCurrency,
  scenarioAmount,
  translate,
} from './valuation.ts';
import type { Journal } from './generator.ts';
import type {
  PivotFact,
  PlanningRow,
  ReportOptions,
  ReportPeriod,
} from './types.ts';

export function makePlanning(
  options: ReportOptions,
  journals: readonly Journal[],
): PlanningRow[] {
  const planned = new Map<string, number>();
  const lastActual = new Map<string, number>();
  for (const journal of journals) {
    if (!journal.account) continue;
    const id = planningId(journal.entity.id, journal.account.id);
    if (journal.month > ACTUAL_THROUGH)
      planned.set(planningKey(id, journal.month), journal.plan);
    if (
      journal.month === ACTUAL_THROUGH &&
      (journal.debit === journal.account.id ||
        journal.credit === journal.account.id)
    ) {
      lastActual.set(id, (lastActual.get(id) ?? 0) + journal.amount);
    }
  }
  return ENTITIES.filter((entity) => matchesEntity(entity, options)).flatMap(
    (entity) =>
      INCOME.filter(
        (account) =>
          !options.departments?.length ||
          options.departments.includes(account.department),
      ).map((account) => {
        const id = planningId(entity.id, account.id);
        const baseline: Record<string, number> = {};
        const values: Record<string, number> = {};
        for (const month of FORECAST_MONTHS) {
          const key = planningKey(id, month);
          const plan = planned.get(key) ?? 0;
          baseline[month] = scenarioAmount(
            plan,
            isIncomeCredit(account),
            'Base Case',
          );
          const override = options.overrides?.[key];
          values[month] =
            typeof override === 'number' &&
            Number.isSafeInteger(override) &&
            override >= 0 &&
            override <= 10_000_000_000
              ? override
              : scenarioAmount(plan, isIncomeCredit(account), options.scenario);
        }
        return {
          id,
          accountId: account.id,
          account: account.label,
          entity: entity.id,
          entityName: entity.name,
          currency: entity.currency,
          department: account.department,
          values,
          baseline,
          historical: { [ACTUAL_THROUGH]: lastActual.get(id) ?? 0 },
        };
      }),
  );
}

export function makePivot(
  journals: readonly Journal[],
  options: ReportOptions,
  period?: ReportPeriod,
): PivotFact[] {
  const currency = reportingCurrency(options);
  const facts = new Map<string, PivotFact>();
  for (const journal of journals) {
    const { account, entity, month } = journal;
    if (!account || !matchesJournal(journal, options)) continue;
    if (period && (month < period.start || month > period.end)) continue;
    if (journal.debit !== account.id && journal.credit !== account.id) continue;
    const key = `${entity.id}:${account.id}:${month}`;
    const fact = facts.get(key) ?? {
      fiscalYear: month.slice(0, 4),
      quarter: `Q${Math.ceil(Number(month.slice(5)) / 3)}`,
      month,
      region: entity.region,
      country: entity.country,
      entity: entity.name,
      department: account.department,
      costCenter: `${entity.id.toUpperCase()}-${account.department.slice(0, 3).toUpperCase()}`,
      account: account.label,
      product: account.product ?? 'Unallocated',
      customerSegment:
        account.id === 'self-service'
          ? 'SMB'
          : account.product
            ? 'Enterprise'
            : 'Unallocated',
      scenario: options.scenario ?? 'Base Case',
      actual: 0,
      revenue: 0,
      expenses: 0,
      grossProfit: 0,
      ebitda: 0,
      netIncome: 0,
      budget: 0,
      forecast: 0,
      variance: 0,
    };
    const convert = (value: number) =>
      translate(value, entity.currency, currency);
    const income = isIncomeCredit(account);
    const sign = income ? 1 : -1;
    const actual = month <= ACTUAL_THROUGH ? convert(journal.amount) : 0;
    const budget = convert(journalAmount(journal, options, 'budget'));
    const forecast = convert(journalAmount(journal, options, 'blended'));
    fact.actual += actual * sign;
    fact.budget += budget * sign;
    fact.forecast += forecast * sign;
    if (month <= ACTUAL_THROUGH) fact.variance += (actual - budget) * sign;
    if (account.group === 'revenue') fact.revenue += actual;
    if (!income) fact.expenses += actual;
    if (account.group === 'revenue' || account.group === 'cost-of-revenue')
      fact.grossProfit += actual * sign;
    if (account.group !== 'other') fact.ebitda += actual * sign;
    fact.netIncome += actual * sign;
    facts.set(key, fact);
  }
  return [...facts.values()].map((fact) => ({
    ...fact,
    actual: fact.actual / 100,
    revenue: fact.revenue / 100,
    expenses: fact.expenses / 100,
    grossProfit: fact.grossProfit / 100,
    ebitda: fact.ebitda / 100,
    netIncome: fact.netIncome / 100,
    budget: fact.budget / 100,
    forecast: fact.forecast / 100,
    variance: fact.variance / 100,
  }));
}
