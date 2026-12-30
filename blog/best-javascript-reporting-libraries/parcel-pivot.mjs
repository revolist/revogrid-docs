import { createPivotController } from '@revolist/pivot/headless';

export const report = {
  kind: 'revogrid:pivot.report',
  version: 1,
  aggregationSemantics: 'local',
  fields: ['team', 'service', 'cents'].map((id) => ({ id, sourceProp: id })),
  rows: ['team'],
  columns: ['service'],
  filters: [],
  measures: [
    { id: 'net', fieldId: 'cents', aggregator: 'sum', label: 'Net cents' },
  ],
  totals: { grandTotal: true },
};

export async function parcelWorkbook(source) {
  const controller = createPivotController({ report, source });
  try {
    const result = await controller.refresh();
    if (result.status !== 'committed') throw new Error('Pivot refresh failed');
    return controller.exportXlsx();
  } finally {
    controller.dispose();
  }
}
