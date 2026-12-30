import { ExportFilePlugin } from '@revolist/revogrid'

export async function exportOrders(
  grid: HTMLRevoGridElement,
): Promise<string | null> {
  const exporter = await grid.getPlugin(ExportFilePlugin)
  if (!exporter) {
    throw new Error('Exporting must be enabled on the grid')
  }

  return exporter.exportString({
    columnDelimiter: ',',
    rowDelimiter: '\n',
    bom: false,
  })
}