import { defineCustomElements } from '@revolist/revogrid/loader';
import { mountPlanner } from '../../shared/planner';

export function mount(root: HTMLElement) {
  defineCustomElements();
  return mountPlanner(root, (host, data) => {
    const grid = document.createElement('revo-grid');
    const { source, ...properties } = data;
    Object.assign(grid, properties);
    host.append(grid);
    grid.source = source;
    return () => grid.remove();
  });
}
