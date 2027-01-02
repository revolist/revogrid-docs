import type { ColumnTypes } from '@revolist/revogrid';
import NumberColumnType from '@revolist/revogrid-column-numeral';
import SelectColumnType from '@revolist/revogrid-column-select';
import { ownerCellTemplate } from './columns';

const ownerSelectColumnType = new SelectColumnType();
ownerSelectColumnType.cellTemplate = (h, schema, additionalData) => {
  // The select column forwards the grid's cell context to its renderer.
  const cell = schema as Parameters<typeof ownerCellTemplate>[1];
  const content = ownerCellTemplate(h, cell, additionalData);
  if (!content || typeof content === 'string') return [];
  return Array.isArray(content) ? content : [content];
};
ownerSelectColumnType.syncCellTemplate = true;

const selectColumnType = new SelectColumnType();
selectColumnType.syncCellTemplate = true;

export const capabilityColumnTypes: ColumnTypes = {
  ownerSelect: ownerSelectColumnType,
  select: selectColumnType,
  growthNumber: new NumberColumnType('0,0'),
  progressNumber: new NumberColumnType('0.0'),
  budgetCurrency: new NumberColumnType('$0,0'),
};
