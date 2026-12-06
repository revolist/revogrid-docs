import { createRoot } from 'react-dom/client';
import '@revolist/revogrid-pro/styles.css';
import '@revolist/gantt/styles.css';
import '../../src/style.css';
import { ImportProject } from './ImportProject';

createRoot(document.getElementById('root')!).render(<ImportProject />);
