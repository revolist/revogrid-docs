import { RevoGrid } from '@revolist/react-datagrid';
import { useEffect, useMemo, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  columns,
  gridData,
  plugins,
  projectStorage,
  watchTheme,
} from './project';
import '@revolist/revogrid-pro/styles.css';
import '@revolist/gantt/styles.css';
import './style.css';

function App() {
  const [storage] = useState(() => projectStorage('react'));
  const [initial] = useState(() => storage.initial());
  const [project, setProject] = useState(initial.project);
  const [message, setMessage] = useState(initial.message);
  const [theme, setTheme] = useState('compact');
  const [revision, setRevision] = useState(0);
  const section = useRef<HTMLElement>(null);
  const data = useMemo(() => gridData(project), [project]);

  useEffect(() => watchTheme(setTheme), []);
  useEffect(() => {
    const element = section.current!;
    const commit = (event: Event) => setMessage(storage.commit(event));
    element.addEventListener('gantt-project-commit', commit, true);
    return () =>
      element.removeEventListener('gantt-project-commit', commit, true);
  }, [storage]);

  function load(action: 'reload' | 'reset') {
    const result = storage[action]();
    setMessage(result.message);
    if (result.project) {
      setProject(result.project);
      setRevision((value) => value + 1);
    }
  }

  return (
    <section ref={section} className="gantt-starter" data-theme={theme}>
      <div className="starter-controls">
        <button type="button" onClick={() => setMessage(storage.save())}>
          Save project
        </button>
        <button type="button" onClick={() => load('reload')}>
          Reload saved
        </button>
        <button type="button" onClick={() => load('reset')}>
          Reset sample
        </button>
        <span className="starter-status" role="status">
          {message}
        </span>
      </div>
      <RevoGrid
        key={revision}
        theme={theme}
        columns={columns}
        plugins={plugins}
        {...data}
      />
    </section>
  );
}

export function mount(root: HTMLElement) {
  const app = createRoot(root);
  app.render(<App />);
  return () => app.unmount();
}
