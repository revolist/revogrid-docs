import { ExportFilePlugin } from '@revolist/revogrid';

export async function exportOrders(grid: HTMLRevoGridElement): Promise<string | null> {
  const exporter = await grid.getPlugin(ExportFilePlugin);
  if (!exporter) throw new Error('Enable exporting on the grid first');

  return exporter.exportString({
    columnDelimiter: ',',
    rowDelimiter: '\n',
    bom: false,
  });
}