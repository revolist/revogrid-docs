import { explainStatement } from './finance/explanation.ts';
import type { ReportRow } from './finance/types.ts';

export type BridgeKind = 'variance' | 'cash';
export type BridgeStep = {
  label: string;
  cents: number;
  favorable?: boolean;
};
export type BridgeData = {
  account: string;
  summary: BridgeStep[];
  steps: BridgeStep[];
};

const cashMovements = [
  ['operating-activities', 'Operating'],
  ['investing-activities', 'Investing'],
  ['financing-activities', 'Financing'],
  ['fx-effect', 'Exchange rates'],
] as const;

export function makeStatementBridge(
  rows: readonly ReportRow[],
  periodId: string,
  kind: BridgeKind,
  comparisonLabel: string,
  selectedRowId?: string,
): BridgeData | undefined {
  const byId = new Map(rows.map((row) => [row.id, row]));
  if (kind === 'cash') {
    const opening = byId.get('opening-cash')?.cells[periodId]?.actual;
    const closing = byId.get('closing-cash')?.cells[periodId]?.actual;
    if (opening == null || closing == null) return;

    const movements: BridgeStep[] = [];
    for (const [id, label] of cashMovements) {
      const cents = byId.get(id)?.cells[periodId]?.actual;
      if (cents == null) return;
      movements.push({ label, cents, favorable: cents >= 0 });
    }
    const movement = movements.reduce((sum, step) => sum + step.cents, 0);
    if (opening + movement !== closing) return;
    const initial = { label: 'Opening cash', cents: opening };
    const final = { label: 'Closing cash', cents: closing };
    return {
      account: 'Cash',
      summary: [initial, { label: 'Net change', cents: movement }, final],
      steps: [initial, ...movements, final],
    };
  }

  const selected = selectedRowId && byId.get(selectedRowId);
  const subtotal =
    selected && ['group', 'calculated'].includes(selected.kind)
      ? selected
      : byId.get('ebitda');
  const cell = subtotal?.cells[periodId];
  if (
    !subtotal ||
    cell?.actual == null ||
    cell.comparison == null ||
    cell.variance == null
  )
    return;
  const actualLabel = cell.basis === 'forecast' ? 'Forecast' : 'Actual';
  const { drivers } = explainStatement(
    'profit-loss',
    rows,
    subtotal,
    periodId,
    'variance',
    {
      actual: actualLabel,
      comparison: comparisonLabel,
    },
  );
  if (!drivers.length && cell.variance !== 0) return;

  const difference = { label: 'Difference', cents: cell.variance };
  return {
    account: subtotal.label,
    summary: [
      { label: comparisonLabel, cents: cell.comparison },
      { label: actualLabel, cents: cell.actual },
      difference,
    ],
    steps: [
      ...drivers.map(({ label, value }) => ({
        label,
        cents: value,
        favorable:
          subtotal.polarity === 'neutral'
            ? undefined
            : subtotal.polarity === 'lower'
              ? value <= 0
              : value >= 0,
      })),
      difference,
    ],
  };
}
