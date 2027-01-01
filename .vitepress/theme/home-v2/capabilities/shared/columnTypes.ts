import type { ColumnTypes } from '@revolist/revogrid';
import NumberColumnType from '@revolist/revogrid-column-numeral';
import SelectColumnType from '@revolist/revogrid-column-select';

const selectColumnType = new SelectColumnType();
selectColumnType.syncCellTemplate = true;

export const capabilityColumnTypes: ColumnTypes = {
  ownerSelect: selectColumnType,
  select: selectColumnType,
  growthNumber: new NumberColumnType('0,0'),
  progressNumber: new NumberColumnType('0.0'),
  budgetCurrency: new NumberColumnType('$0,0'),
};
