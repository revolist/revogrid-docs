import type {} from '@revolist/revogrid';
import {
  ExportExcelPlugin,
  type ExcelExportCellData,
} from '@revolist/revogrid-pro';
import { balanceSheetPeriods } from './finance';
import type {
  createFinancialModel,
  ReportOptions,
  ReportPeriod,
  ReportRow,
} from './finance';
import {
  MEASURES,
  reportComparison,
  type Preferences,
  type StatementId,
} from './report-state';
import {
  measureLabel,
  numericValue,
  visibleStatementColumns,
} from './statement-grid';

function download(data: BlobPart, mime: string, name: string) {
  const url = URL.createObjectURL(new Blob([data], { type: mime }));
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

const accountWidth = 38;
const amountWidth = 24;
const percentageWidth = 14;

function projectHeaderRow(row: ExcelExportCellData[], visible: boolean[]) {
  const result: ExcelExportCellData[] = [];
  for (let index = 0; index < row.length; ) {
    const cell = row[index];
    const span = cell?.columnSpan ?? 1;
    const width = visible.slice(index, index + span).filter(Boolean).length;
    if (width > 0) {
      result.push(cell && span > 1 ? { ...cell, columnSpan: width } : cell);
      for (let offset = 1; offset < width; offset++) result.push(null);
    }
    index += span;
  }
  return result;
}

export async function exportGrid(grid: HTMLRevoGridElement) {
  const plugin = (await grid.getPlugins()).find(
    (value): value is ExportExcelPlugin => value instanceof ExportExcelPlugin,
  );
  if (!plugin) throw new Error('The worksheet is still loading.');
  const segments = await Promise.all([
    visibleStatementColumns(grid, 'colPinStart'),
    visibleStatementColumns(grid, 'rgCol'),
    visibleStatementColumns(grid, 'colPinEnd'),
  ]);
  const visibleProps = new Set(segments.flat().map(({ prop }) => prop));
  await plugin.export({
    workbookName: 'Meridian-current-statement.xlsx',
    sheetName: 'Statement',
    exportTransformers: [
      ({ columns, cellRows, headerRowsCount, providerOptions }) => {
        const visible = columns.map(({ prop }) => visibleProps.has(prop));
        return {
          cellRows: cellRows.map((row, index) =>
            index < headerRowsCount
              ? projectHeaderRow(row, visible)
              : columns.flatMap((_, column) =>
                  visible[column] ? [row[column]] : [],
                ),
          ),
          providerOptions: {
            ...providerOptions,
            columns: columns
              .filter((_, index) => visible[index])
              .map(({ prop, size }) => ({
                width: Math.max(
                  Math.ceil((size ?? 0) / 8),
                  prop === 'label'
                    ? accountWidth
                    : String(prop).endsWith(':variancePercent')
                      ? percentageWidth
                      : amountWidth,
                ),
              })),
          },
        };
      },
    ],
  });
}

function excelFormat(
  row: ReportRow,
  measure: (typeof MEASURES)[number],
  currency: string,
) {
  if (
    (row.kind === 'ratio' && ['actual', 'comparison'].includes(measure)) ||
    (row.kind !== 'ratio' && measure === 'variancePercent')
  ) {
    return '0.00%;(0.00%);"-"';
  }
  if (row.kind === 'ratio') return '0.00" pp";(0.00" pp");"-"';
  return `"${currency} " #,##0.00;("${currency} " #,##0.00);"-"`;
}

type WorkbookInput = {
  model: ReturnType<typeof createFinancialModel>;
  options: ReportOptions;
  prefs: Preferences;
  periods: ReportPeriod[];
  currency: string;
};

export async function exportWorkbook({
  model,
  options,
  prefs,
  periods,
  currency,
}: WorkbookInput) {
  const { default: ExcelJS } = await import('exceljs');
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Meridian Group | RevoGrid';
  const statements = [
    ['Profit & Loss', 'profit-loss', prefs.comparison],
    [
      'Balance Sheet',
      'balance-sheet',
      reportComparison(prefs, 'balance-sheet'),
    ],
    ['Cash Flow', 'cash-flow', reportComparison(prefs, 'cash-flow')],
    ['Budget Comparison', 'profit-loss', 'budget'],
  ] as const;
  for (const [name, kind, comparison] of statements) {
    const reportPeriods =
      kind === 'balance-sheet' ? balanceSheetPeriods(periods) : periods;
    const rows = model.report(kind, reportPeriods, { ...options, comparison });
    const sheet = workbook.addWorksheet(name, {
      views: [{ state: 'frozen', xSplit: 1, ySplit: 2 }],
      properties: {
        outlineLevelRow: Math.min(
          7,
          1 + Math.max(0, ...rows.map(({ depth }) => depth)),
        ),
        outlineProperties: { summaryBelow: false, summaryRight: false },
      },
    });
    sheet.getColumn(1).width = accountWidth;
    sheet.mergeCells(1, 1, 2, 1);
    sheet.getCell(1, 1).value = 'Account';
    reportPeriods.forEach((period, periodIndex) => {
      const first = 2 + periodIndex * MEASURES.length;
      sheet.mergeCells(1, first, 1, first + MEASURES.length - 1);
      sheet.getCell(1, first).value = period.label;
      MEASURES.forEach((measure, measureIndex) => {
        const col = first + measureIndex;
        sheet.getColumn(col).width =
          measure === 'variancePercent' ? percentageWidth : amountWidth;
        const forecast = rows.some(
          (row) => row.cells[period.id]?.basis === 'forecast',
        );
        sheet.getCell(2, col).value = measureLabel(
          measure,
          { ...prefs, comparison },
          forecast,
          kind,
        );
      });
    });
    for (const index of [1, 2]) {
      const header = sheet.getRow(index);
      header.font = { color: { argb: 'FFFFFFFF' }, bold: true };
      header.fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FF253852' },
      };
    }
    for (const reportRow of rows) {
      const values = reportPeriods.flatMap((period) =>
        MEASURES.map((measure) => numericValue(reportRow, period.id, measure)),
      );
      const row = sheet.addRow([reportRow.label, ...values]);
      row.outlineLevel = Math.min(reportRow.depth, 7);
      row.getCell(1).alignment = { indent: reportRow.depth };
      row.font = {
        bold: reportRow.kind === 'group' || reportRow.kind === 'calculated',
      };
      reportPeriods.forEach((period, index) => {
        MEASURES.forEach((measure, measureIndex) => {
          const cell = row.getCell(2 + index * MEASURES.length + measureIndex);
          cell.numFmt = excelFormat(reportRow, measure, currency);
          const favorable = reportRow.cells[period.id]?.favorable;
          if (favorable == null || measureIndex < 2) return;
          cell.fill = {
            type: 'pattern',
            pattern: 'solid',
            fgColor: { argb: favorable ? 'FFE3F3EB' : 'FFFCEBE5' },
          };
        });
      });
    }
  }
  const support = workbook.addWorksheet('Supporting Details', {
    views: [{ state: 'frozen', xSplit: 1, ySplit: 1 }],
  });
  support.columns = [
    { header: 'Date', key: 'date', width: 14 },
    { header: 'Journal', key: 'journalId', width: 20 },
    { header: 'Entity', key: 'entity', width: 18 },
    { header: 'Department', key: 'department', width: 20 },
    { header: 'Account', key: 'account', width: 27 },
    { header: 'Counterparty', key: 'counterparty', width: 24 },
    { header: 'Description', key: 'description', width: 38 },
    { header: 'Local currency', key: 'currency', width: 13 },
    { header: 'Local amount', key: 'localAmount', width: 17 },
    {
      header: `Reporting amount (${currency})`,
      key: 'reportingAmount',
      width: 22,
    },
    { header: 'Cost center', key: 'costCenter', width: 14 },
    { header: 'Type', key: 'type', width: 16 },
    { header: 'Reference', key: 'reference', width: 18 },
  ];
  for (const transaction of model.ledger(options)) {
    if (
      !periods.some(
        (period) =>
          transaction.date.slice(0, 7) >= period.start &&
          transaction.date.slice(0, 7) <= period.end,
      )
    )
      continue;
    support.addRow({
      ...transaction,
      localAmount: transaction.localAmount / 100,
      reportingAmount: transaction.reportingAmount / 100,
    });
  }
  support.getRow(1).font = { bold: true };
  for (const col of ['localAmount', 'reportingAmount'])
    support.getColumn(col).numFmt = '#,##0.00;(#,##0.00);"-"';
  const bytes = await workbook.xlsx.writeBuffer();
  download(
    new Uint8Array(bytes),
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'Meridian-financial-reporting.xlsx',
  );
}

export function exportCsv(
  rows: ReportRow[],
  periods: ReportPeriod[],
  prefs: Preferences,
  view?: StatementId,
) {
  const line = (values: (string | number | null)[]) =>
    values
      .map((value) => `"${String(value ?? '').replaceAll('"', '""')}"`)
      .join(',');
  const lines = [
    line([
      'Account',
      ...periods.flatMap((period) =>
        MEASURES.map((measure) => {
          const forecast = rows.some(
            (row) => row.cells[period.id]?.basis === 'forecast',
          );
          return `${period.label} ${measureLabel(measure, prefs, forecast, view)}`;
        }),
      ),
    ]),
  ];
  for (const row of rows) {
    lines.push(
      line([
        row.label,
        ...periods.flatMap((period) =>
          MEASURES.map((measure) => numericValue(row, period.id, measure)),
        ),
      ]),
    );
  }
  download(
    lines.join('\r\n'),
    'text/csv;charset=utf-8',
    'Meridian-statement.csv',
  );
}
