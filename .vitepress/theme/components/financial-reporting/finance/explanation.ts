import { STATEMENTS } from './statements.ts';
import type { Measure, ReportRow, ReportView } from './types.ts';

type ValueKind = 'money' | 'percent' | 'points';
type Basis = Extract<Measure, 'actual' | 'comparison'>;

export interface EquationOperand {
  label: string;
  value: number | null;
  operator?: '+' | '−' | '÷';
  rowId?: string;
  basis?: Basis;
  kind: ValueKind;
}

export interface VarianceDriver {
  label: string;
  value: number;
  rowId?: string;
  entityId?: string;
}

export function explainStatement(
  view: ReportView,
  rows: readonly ReportRow[],
  row: ReportRow,
  periodId: string,
  measure: Measure,
  names: Record<Basis, string>,
) {
  const byId = new Map(rows.map((entry) => [entry.id, entry]));
  const definitions = STATEMENTS[view];
  const definitionById = new Map(definitions.map((entry) => [entry.id, entry]));
  const ancestors: ReportRow[] = [];
  for (let parent = row.parentId; parent;) {
    const ancestor = byId.get(parent);
    if (!ancestor) break;
    ancestors.unshift(ancestor);
    parent = ancestor.parentId;
  }
  const cell = row.cells[periodId];
  const definition = definitionById.get(row.id);
  const ratio = row.kind === 'ratio';
  const delta = measure === 'variance' || measure === 'variancePercent';
  let operands: EquationOperand[] = [];
  let drivers: VarianceDriver[] = [];

  if (delta && cell) {
    const kind = ratio ? 'percent' : 'money';
    operands = [
      { label: names.actual, value: cell.actual, basis: 'actual', kind },
      {
        label: names.comparison,
        value: cell.comparison,
        basis: 'comparison',
        operator: '−',
        kind,
      },
    ];
    if (!ratio && definition?.terms?.length && cell.variance != null) {
      // Some reported lines appear in more than one subtree. Combine their
      // weights before ranking them so the driver total always reconciles.
      const weights = new Map<string, number>();
      const visit = (id: string, weight: number) => {
        const terms = definitionById.get(id)?.terms;
        if (terms?.length) {
          for (const [child, sign] of terms) visit(child, weight * sign);
        } else {
          weights.set(id, (weights.get(id) ?? 0) + weight);
        }
      };
      for (const [id, sign] of definition.terms) visit(id, sign);
      drivers = rankVarianceDrivers(
        [...weights].flatMap(([rowId, weight]) => {
          const entry = byId.get(rowId);
          const variance = entry?.cells[periodId]?.variance;
          return entry && variance != null
            ? [{ label: entry.label, rowId, value: variance * weight }]
            : [];
        }),
        cell.variance,
      );
    }
  } else {
    const terms: readonly (readonly [string, number])[] = definition?.ratio
      ? definition.ratio.map((id) => [id, 1] as const)
      : (definition?.terms ?? []);
    if (terms.every(([id]) => byId.has(id))) {
      operands = terms.map<EquationOperand>(([rowId, sign], index) => {
        const entry = byId.get(rowId)!;
        return {
          label: entry.label,
          value: entry.cells[periodId]?.[measure] ?? null,
          rowId,
          operator:
            index && ratio ? '÷' : sign < 0 ? '−' : index ? '+' : undefined,
          kind: entry.kind === 'ratio' ? 'percent' : 'money',
        };
      });
    }
  }
  return { ancestors, operands, drivers };
}

export function rankVarianceDrivers(
  drivers: VarianceDriver[],
  expected: number,
): VarianceDriver[] {
  if (drivers.reduce((sum, driver) => sum + driver.value, 0) !== expected)
    return [];
  const ranked = drivers
    .filter(({ value }) => value !== 0)
    .sort((a, b) => Math.abs(b.value) - Math.abs(a.value));
  const shown = ranked.slice(0, 6);
  if (ranked.length > shown.length) {
    shown.push({
      label: 'Other movements',
      value: ranked
        .slice(shown.length)
        .reduce((sum, driver) => sum + driver.value, 0),
    });
  }
  return shown;
}
