import type { Workbook } from 'exceljs';
import excelJsUrl from 'exceljs/dist/exceljs.min.js?url';
import { type PreviewResults, type WorkbookSheet } from './excelHeroWorkbook';

type ExcelJsModule = { Workbook: new () => Workbook };
type ExcelJsWindow = Window & { ExcelJS?: ExcelJsModule };
let loader: Promise<ExcelJsModule> | undefined;

/** Load the installed browser distribution only when the user opens or saves XLSX. */
export function loadExcelJs(): Promise<ExcelJsModule> {
  const browser = window as ExcelJsWindow;
  loader ??= new Promise<ExcelJsModule>((resolve, reject) => {
    const script = document.createElement('script');
    const previous = browser.ExcelJS;
    script.src = excelJsUrl;
    script.onload = () => {
      const exceljs = browser.ExcelJS;
      if (previous) browser.ExcelJS = previous;
      else delete browser.ExcelJS;
      script.remove();
      if (exceljs?.Workbook) resolve(exceljs);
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
  return loader;
}

export async function exportPreviewWorkbook(
  filename: string,
  sheets: WorkbookSheet[],
  results: PreviewResults,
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
) {
  const { Workbook } = await loadExcelJs();
  const workbook = new Workbook();
  workbook.calcProperties.fullCalcOnLoad = true;
  for (const sheet of sheets) {
    const worksheet = workbook.addWorksheet(sheet.name);
    sheet.cells.forEach((row, index) => {
      row.forEach((value, col) => {
        const cell = worksheet.getCell(index + 1, col + 1);
        const key = `${sheet.name}:${index}:${col}`;
        const format = formats[key];
        if (format) cell.numFmt = format;
        else if (index > 0) {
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
