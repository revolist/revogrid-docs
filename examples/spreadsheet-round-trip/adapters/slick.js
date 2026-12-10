import {
  SlickVanillaGridBundle,
  Editors,
} from '@slickgrid-universal/vanilla-bundle';
import { ExcelExportService } from '@slickgrid-universal/excel-export';
import '@slickgrid-universal/common/dist/styles/css/slickgrid-theme-default.css';
import { blank, fields, host, ready } from '../shared';
const exporter = new ExcelExportService();
const grid = new SlickVanillaGridBundle(
  host,
  fields.map((field) => ({
    id: field,
    field,
    name: field,
    width: 140,
    editor: { model: Editors.text },
  })),
  {
    gridId: 'orders',
    editable: true,
    enableCellNavigation: true,
    enableExcelCopyBuffer: true,
    autoEdit: false,
    gridHeight: 500,
    gridWidth: 700,
    enableAutoResize: false,
    enableExcelExport: true,
    externalResources: [exporter],
  },
  blank(),
);
ready(
  () => grid.dataView.getItems(),
  () => exporter.exportToExcel({ filename: 'slick' }),
);
