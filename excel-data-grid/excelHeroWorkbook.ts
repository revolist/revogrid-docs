import type { calculateFormulaWorkbook } from '@revolist/revogrid-pro';

export type WorkbookValue = string | number | boolean | Date | null;
export type WorkbookSheet = { name: string; cells: WorkbookValue[][] };
export type PreviewResults = Record<string, (WorkbookValue | undefined)[][]>;

export const workbookColumns = ['A', 'B', 'C', 'D', 'E', 'F'] as const;
const products = [
  ['Aurora 120', 'EMEA'],
  ['Aurora 240', 'NA'],
  ['Helios Compact', 'APAC'],
  ['Helios Pro', 'EMEA'],
  ['Nimbus Rack', 'NA'],
  ['Nimbus Edge', 'APAC'],
];
const revenue = [
  [42100, 45800, 51200],
  [38900, 40300, 39700],
  [27400, 29900, 34600],
  [51800, 53100, 55000],
  [19200, 22700, 24100],
  [12600, 13900, 13400],
];
const costs = [
  [9500, 10200, 10800],
  [8600, 8900, 9150],
  [6300, 6900, 7400],
  [10100, 10600, 11200],
  [3800, 4300, 4900],
  [2000, 2400, 2600],
];
const headings = ['Product line', 'Region', 'Q1', 'Q2', 'Q3'];
const sum = (values: number[]) =>
  values.reduce((total, value) => total + value, 0);
const amountColumns = workbookColumns.slice(2, 5);
const totalFor = (data: number[][], col: number) =>
  sum(data.map((row) => row[col]));

export function createPreviewWorkbook(): WorkbookSheet[] {
  return [
    {
      name: 'Summary',
      cells: [
        [...headings, 'Growth q/q'],
        ...products.map((p, i) => [
          ...p,
          ...amountColumns.map((col) => `=Revenue!${col}${i + 2}`),
          `=E${i + 2}/D${i + 2}-1`,
        ]),
        [
          'Net after costs',
          '',
          ...amountColumns.map((col) => `=SUM(${col}2:${col}7)-Costs!${col}8`),
          '',
        ],
        [],
        [],
      ],
    },
    {
      name: 'Revenue',
      cells: [
        [...headings, 'Total'],
        ...products.map((p, i) => [
          ...p,
          ...revenue[i],
          `=SUM(C${i + 2}:E${i + 2})`,
        ]),
        [
          'Total',
          '',
          ...workbookColumns.slice(2).map((col) => `=SUM(${col}2:${col}7)`),
        ],
        [],
        [],
      ],
    },
    {
      name: 'Costs',
      cells: [
        [...headings, 'Q3 margin'],
        ...products.map((p, i) => [
          ...p,
          ...costs[i],
          `=1-E${i + 2}/Revenue!E${i + 2}`,
        ]),
        [
          'Total',
          '',
          ...amountColumns.map((col) => `=SUM(${col}2:${col}7)`),
          '',
        ],
        [],
        [],
      ],
    },
  ];
}

/** Initial values for the server-rendered, zero-interaction preview. */
export function createPreviewResults(): PreviewResults {
  return {
    Summary: [
      [],
      ...revenue.map((row) => [
        undefined,
        undefined,
        ...row,
        row[2] / row[1] - 1,
      ]),
      [
        undefined,
        undefined,
        ...amountColumns.map(
          (_, col) => totalFor(revenue, col) - totalFor(costs, col),
        ),
      ],
    ],
    Revenue: [
      [],
      ...revenue.map((row) => [
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        sum(row),
      ]),
      [
        undefined,
        undefined,
        ...amountColumns.map((_, col) => totalFor(revenue, col)),
        sum(revenue.map(sum)),
      ],
    ],
    Costs: [
      [],
      ...costs.map((row, i) => [
        undefined,
        undefined,
        undefined,
        undefined,
        undefined,
        1 - row[2] / revenue[i][2],
      ]),
      [
        undefined,
        undefined,
        ...amountColumns.map((_, col) => totalFor(costs, col)),
      ],
    ],
  };
}

export function createFormulaSheets(sheets: WorkbookSheet[]) {
  const columns = workbookColumns.map((prop) => ({ prop }));
  return sheets.map((sheet) => ({
    id: sheet.name,
    columns,
    rowIdProp: 'rowId',
    rows: sheet.cells.map((row, rowId) => ({
      rowId,
      ...Object.fromEntries(
        workbookColumns.map((col, i) => [col, row[i] ?? null]),
      ),
    })),
  }));
}

export function recalculatePreview(
  calculate: typeof calculateFormulaWorkbook,
  sheets: WorkbookSheet[],
): PreviewResults {
  const { values } = calculate({ sheets: createFormulaSheets(sheets) });
  return Object.fromEntries(
    sheets.map((sheet) => [
      sheet.name,
      sheet.cells.map((_, row) =>
        workbookColumns.map(
          (col) =>
            values[sheet.name]?.[row]?.[col] as WorkbookValue | undefined,
        ),
      ),
    ]),
  );
}
