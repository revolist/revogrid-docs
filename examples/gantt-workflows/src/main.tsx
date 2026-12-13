import { useState } from 'react';
import { createRoot } from 'react-dom/client';
import '@revolist/revogrid-pro/dist/rv-pro-trial.css';
import '@revolist/gantt/dist/gantt-trial.css';
import './style.css';
import { Leveling } from './Leveling';
import { Calendars } from './Calendars';
import { runScheduleChecks } from './checks';

function App() {
  const [page, setPage] = useState('leveling');
  const [checks, setChecks] = useState('');
  function verify() {
    try {
      const passed = runScheduleChecks();
      setChecks(`${passed.length} schedule checks passed.`);
    } catch (error) {
      setChecks(
        error instanceof Error ? error.message : 'Schedule check failed.',
      );
    }
  }
  return (
    <main>
      <h1>Gantt scheduling workflows</h1>
      <nav aria-label="Examples">
        <button onClick={() => setPage('leveling')}>Resource leveling</button>
        <button onClick={() => setPage('calendars')}>Working calendars</button>
        <button onClick={verify}>Verify expected dates</button>
      </nav>
      <p role="status" data-testid="checks">
        {checks}
      </p>
      {page === 'leveling' ? (
        <>
          <Leveling />
          <p>
            The table calls the same public scheduling engine with the same
            fixture. This local example does not persist the proposal.
          </p>
        </>
      ) : (
        <Calendars />
      )}
    </main>
  );
}

createRoot(document.getElementById('root')!).render(<App />);
