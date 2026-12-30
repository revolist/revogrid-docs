import { RevoGrid } from '@revolist/react-datagrid';
import { createRoot } from 'react-dom/client';
import { mountPlanner } from '../../shared/planner';

export function mount(root: HTMLElement) {
  return mountPlanner(root, (host, data) => {
    const app = createRoot(host);
    app.render(<RevoGrid {...data} />);
    return () => app.unmount();
  });
}
