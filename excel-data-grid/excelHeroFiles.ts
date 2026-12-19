import type { DataGridCellAppearance } from '@revolist/revogrid-pro';
import writeXlsxFile, { type CellObject } from 'write-excel-file/browser';
import { type PreviewResults, type WorkbookSheet } from './excelHeroWorkbook';

const spreadsheetNamespace =
  'http://schemas.openxmlformats.org/spreadsheetml/2006/main';

function addPreviewFormulaResults(
  xml: string,
  rows: PreviewResults[string] | undefined,
) {
  const sheet = new DOMParser().parseFromString(xml, 'application/xml');
  for (const formula of sheet.getElementsByTagNameNS(
    spreadsheetNamespace,
    'f',
  )) {
    const cell = formula.parentElement;
    const match = /^([A-Z]+)(\d+)$/.exec(cell?.getAttribute('r') ?? '');
    if (!cell || !match) continue;
    const col = [...match[1]].reduce(
      (n, c) => n * 26 + c.charCodeAt(0) - 64,
      0,
    );
    const result = rows?.[Number(match[2]) - 1]?.[col - 1];
    let type = '';
    let value: string;
    if (typeof result === 'number' && Number.isFinite(result))
      value = String(result);
    else if (typeof result === 'boolean') {
      type = 'b';
      value = result ? '1' : '0';
    } else if (typeof result === 'string' && !result.startsWith('#')) {
      type = 'str';
      value = result;
    } else continue;
    if (type) cell.setAttribute('t', type);
    const cached = sheet.createElementNS(spreadsheetNamespace, 'v');
    cached.textContent = value;
    cell.append(cached);
  }
  return new XMLSerializer().serializeToString(sheet);
}

export async function exportPreviewWorkbook(
  filename: string,
  sheets: WorkbookSheet[],
  results: PreviewResults,
  formats: Record<string, string>,
  styles: Record<string, DataGridCellAppearance>,
) {
  const workbook = sheets.map((sheet) => ({
    sheet: sheet.name,
    data: sheet.cells.map((row, index) =>
      row.map((value, col): CellObject => {
        const key = `${sheet.name}:${index}:${col}`;
        const cell: CellObject =
          typeof value === 'string' && value.startsWith('=')
            ? { type: 'Formula', value: value.slice(1) }
            : { value: value ?? undefined };
        if (formats[key]) cell.format = formats[key];
        else if (index > 0) {
          if ((col >= 2 && col <= 4) || (col === 5 && sheet.name === 'Revenue'))
            cell.format = '$#,##0';
          else if (
            col === 5 &&
            index <= 6 &&
            ['Summary', 'Costs'].includes(sheet.name)
          )
            cell.format = '0.0%';
        }
        const style = styles[key];
        if (style) {
          if (style.fontFamily)
            cell.fontFamily =
              style.fontFamily === 'Monospace' ? 'Consolas' : style.fontFamily;
          if (style.fontSize) cell.fontSize = style.fontSize;
          if (style.textColor && /^#[0-9a-f]{6}$/i.test(style.textColor))
            cell.textColor = style.textColor;
          if (style.fillColor && /^#[0-9a-f]{6}$/i.test(style.fillColor))
            cell.backgroundColor = style.fillColor;
          if (style.wrap) cell.wrap = true;
          const alignment = style.horizontal;
          if (
            alignment === 'left' ||
            alignment === 'center' ||
            alignment === 'right'
          )
            cell.align = alignment;
          if (style.bold) cell.fontWeight = 'bold';
          if (style.italic) cell.fontStyle = 'italic';
          if (style.underline)
            cell.textDecoration = {
              underline: true,
              strikethrough: style.strike,
            };
          else if (style.strike) cell.textDecoration = { strikethrough: true };
        }
        return cell;
      }),
    ),
  }));
  // The demo already calculates these results. Store them so values-only
  // readers can show the forecast without waiting for Excel to recalculate.
  await writeXlsxFile(workbook, {
    features: [
      {
        files: {
          transform: {
            'xl/worksheets/sheet{id}.xml': {
              transform(xml, _options, { sheetIndex }) {
                return addPreviewFormulaResults(
                  xml,
                  results[sheets[sheetIndex]?.name],
                );
              },
            },
          },
        },
      },
    ],
  }).toFile(filename);
}
