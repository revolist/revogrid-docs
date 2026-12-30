import RevoGrid from '@revolist/vue3-datagrid';
import { createApp, h, withDirectives, type Directive } from 'vue';
import { mountPlanner } from '../../shared/planner';

export function mount(root: HTMLElement) {
  return mountPlanner(root, (host, data) => {
    const { source, columns, plugins, theme, hideAttribution, ...gantt } = data;
    const ganttProperties: Directive<HTMLRevoGridElement> = {
      beforeMount(grid) {
        Object.assign(grid, gantt);
      },
    };
    const app = createApp({
      render: () =>
        withDirectives(
          h(RevoGrid, { source, columns, plugins, theme, hideAttribution }),
          [[ganttProperties]],
        ),
    });
    app.mount(host);
    return () => app.unmount();
  });
}
