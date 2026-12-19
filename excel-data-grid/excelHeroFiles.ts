import type { CellValue, Workbook } from 'exceljs';
import excelJsUrl from 'exceljs/dist/exceljs.min.js?url';
import {
  workbookColumns,
  type PreviewResults,
  type WorkbookSheet,
  type WorkbookValue,
} from './excelHeroWorkbook';

type ExcelJsWindow = Window & { ExcelJS?: { Workbook: new () => Workbook } };
let loader: Promise<new () => Workbook> | undefined;
async function createWorkbook(): Promise<Workbook> {
  const browser = window as ExcelJsWindow;
  loader ??= new Promise<new () => Workbook>((resolve, reject) => {
    const script = document.createElement('script');
    const previous = browser.ExcelJS;
    script.src = excelJsUrl;
    script.onload = () => {
      const Constructor = browser.ExcelJS?.Workbook;
      if (previous) browser.ExcelJS = previous;
      else delete browser.ExcelJS;
      script.remove();
      if (Constructor) resolve(Constructor);
      else reject(new Error('Could not load the workbook tools.'));
    };
    script.onerror = () => {
      script.remove();
      reject(new Error('Could not load the workbook tools.'));
    };
    document.head.append(script);
  }).catch((error: unknown) => {
    loader = undefined;
    throw error;
  });
  return new (await loader)();
}

function readValue(value: CellValue, formula?: string): WorkbookValue {
  if (formula) return `=${formula}`;
  if (value == null || value instanceof Date) return value ?? null;
  if (typeof value !== 'object') return value;
  if ('richText' in value)
    return value.richText.map((part) => part.text).join('');
  if ('text' in value) return value.text ?? '';
  if ('error' in value) return value.error;
  return null;
}

export async function importPreviewWorkbook(file: File) {
  if (!file.name.toLowerCase().endsWith('.xlsx') || file.size > 2 * 1024 * 1024)
    throw new Error('Choose an .xlsx file under 2 MB for this preview.');
  const original = await createWorkbook();
  await original.xlsx.load(await file.arrayBuffer());
  const worksheets = original.worksheets.filter(
    (sheet) => sheet.state === 'visible',
  );
  if (
    !worksheets.length ||
    worksheets.length > 8 ||
    worksheets.some((sheet) => sheet.rowCount > 30 || sheet.columnCount > 6)
  )
    throw new Error(
      'This preview supports up to 8 visible sheets, each with 30 rows and 6 columns.',
    );
  const sheets: WorkbookSheet[] = worksheets.map((sheet) => ({
    name: sheet.name,
    cells: Array.from({ length: Math.max(10, sheet.rowCount) }, (_, row) =>
      Array.from({ length: workbookColumns.length }, (_, col) => {
        const cell = sheet.getCell(row + 1, col + 1);
        return cell.isMerged && cell.master !== cell
          ? null
          : readValue(cell.value, cell.formula);
      }),
    ),
  }));
  return { sheets, original };
}

export async function exportPreviewWorkbook(
  filename: string,
  sheets: WorkbookSheet[],
  results: PreviewResults,
  original: Workbook | undefined,
  formats: Record<string, string>,
  styles: Record<
    string,
    {
      bold?: boolean;
      italic?: boolean;
      underline?: boolean;
      strike?: boolean;
      font?: string;
      fill?: boolean;
    }
  >,
  isSample: boolean,
) {
  const workbook = original ?? (await createWorkbook());
  workbook.calcProperties.fullCalcOnLoad = true;
  for (const sheet of sheets) {
    const existing = workbook.getWorksheet(sheet.name);
    const worksheet = existing ?? workbook.addWorksheet(sheet.name);
    sheet.cells.forEach((row, index) => {
      row.forEach((value, col) => {
        const cell = worksheet.getCell(index + 1, col + 1);
        if (cell.isMerged && cell.master !== cell) return;
        const key = `${sheet.name}:${index}:${col}`;
        const format = formats[key];
        if (format) cell.numFmt = format;
        else if (isSample && index > 0) {
          if ((col >= 2 && col <= 4) || (col === 5 && sheet.name === 'Revenue'))
            cell.numFmt = '$#,##0';
          else if (
            col === 5 &&
            index <= 6 &&
            ['Summary', 'Costs'].includes(sheet.name)
          )
            cell.numFmt = '0.0%';
        }
        const style = styles[key];
        if (style) {
          const { font, fill, bold, italic, underline, strike } = style;
          cell.font = {
            ...cell.font,
            ...(font ? { name: font === 'Monospace' ? 'Consolas' : font } : {}),
            ...(bold === undefined ? {} : { bold }),
            ...(italic === undefined ? {} : { italic }),
            ...(underline === undefined ? {} : { underline }),
            ...(strike === undefined ? {} : { strike }),
          };
          if (fill !== undefined)
            cell.fill = fill
              ? {
                  type: 'pattern',
                  pattern: 'solid',
                  fgColor: { argb: 'FFE4F5EA' },
                }
              : { type: 'pattern', pattern: 'none' };
        }
        if (existing && Object.is(readValue(cell.value, cell.formula), value))
          return;
        if (typeof value === 'string' && value.startsWith('=')) {
          const result = results[sheet.name]?.[index]?.[col];
          cell.value = {
            formula: value.slice(1),
            result:
              typeof result === 'number' ||
              typeof result === 'boolean' ||
              result instanceof Date ||
              (typeof result === 'string' && !result.startsWith('#'))
                ? result
                : undefined,
          };
        } else {
          cell.value = value;
        }
      });
    });
  }
  const bytes = await workbook.xlsx.writeBuffer();
  const url = URL.createObjectURL(
    new Blob([new Uint8Array(bytes)], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
