import { defineCustomElement } from '@revolist/revogrid/standalone/revo-grid.js';
import { blank, fields, host, ready } from '../shared';
defineCustomElement();
const grid = document.createElement('revo-grid');
Object.assign(grid, {
  columns: fields.map((prop) => ({ prop, name: prop })),
  source: blank(),
  range: true,
});
grid.style.height = '100%';
host.append(grid);
ready(() => grid.source);
