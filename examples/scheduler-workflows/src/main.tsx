import { createRoot } from 'react-dom/client';
import { BookingCalendar } from './BookingCalendar.tsx';
import { ShiftPlanner } from './ShiftPlanner.tsx';
import '@revolist/revogrid-pro/styles.css';
import '@revolist/scheduler/styles.css';
import './style.css';

const example =
  new URLSearchParams(window.location.search).get('example') ?? 'booking';
createRoot(document.getElementById('root')!).render(
  <main>
    <nav aria-label="Scheduler examples">
      <a href="?example=booking">Resource booking</a>
      <a href="?example=shifts">Employee shifts</a>
      <a href="?example=remote">API and recovery</a>
    </nav>
    {example === 'shifts' ? (
      <ShiftPlanner />
    ) : (
      <BookingCalendar remoteLesson={example === 'remote'} />
    )}
  </main>,
);
