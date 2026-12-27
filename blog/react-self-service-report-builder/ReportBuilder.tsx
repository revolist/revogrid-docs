import { useMemo, useState } from 'react';
import { RevoGrid } from '@revolist/react-datagrid';
import {
  incoming,
  initial,
  readDefinition,
  summarize,
  tickets,
} from './report';
import './builder.css';

const encode = (value: typeof initial) => JSON.stringify(value, null, 2);

export function ReportBuilder({ dark = false }: { dark?: boolean }) {
  const [active, setActive] = useState(initial);
  const [draft, setDraft] = useState(encode(initial));
  const [addTicket, setAddTicket] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const source = useMemo(
    () => (addTicket ? [...tickets, incoming] : tickets),
    [addTicket],
  );
  const rows = useMemo(() => summarize(source, active), [active, source]);
  const columns = useMemo(
    () => [
      {
        prop: 'label',
        name: active.group === 'team' ? 'Team' : 'Channel',
        size: 110,
      },
      {
        prop: 'count',
        name: active.metric === 'tickets' ? 'Tickets' : 'Late replies',
        size: 116,
      },
    ],
    [active.group, active.metric],
  );
  const total = rows.reduce((sum, row) => sum + row.count, 0);

  function edit(text: string, notice = '') {
    setError('');
    setMessage(notice);
    setDraft(text);
  }

  function run() {
    try {
      setActive(readDefinition(draft));
      setError('');
      setMessage('Ran the definition on current tickets.');
    } catch (reason) {
      setMessage('');
      setError((reason as Error).message + ' The current report is unchanged.');
    }
  }

  return (
    <div className="support-builder">
      <div className="support-fields">
        <label>
          Group by
          <select
            value={active.group}
            onChange={(event) => {
              setActive({
                ...active,
                group: event.target.value as typeof active.group,
              });
              edit(draft);
            }}
          >
            <option value="team">Team</option>
            <option value="channel">Channel</option>
          </select>
        </label>
        <label>
          Count
          <select
            value={active.metric}
            onChange={(event) => {
              setActive({
                ...active,
                metric: event.target.value as typeof active.metric,
              });
              edit(draft);
            }}
          >
            <option value="late">Late replies</option>
            <option value="tickets">All tickets</option>
          </select>
        </label>
        <label>
          Priority
          <select
            value={active.priority}
            onChange={(event) => {
              setActive({
                ...active,
                priority: event.target.value as typeof active.priority,
              });
              edit(draft);
            }}
          >
            <option value="high">High</option>
            <option value="normal">Normal</option>
            <option value="all">All</option>
          </select>
        </label>
      </div>
      <div className="support-result">
        <strong aria-live="polite">
          {total}{' '}
          {active.metric === 'tickets'
            ? total === 1
              ? 'ticket'
              : 'tickets'
            : total === 1
              ? 'late reply'
              : 'late replies'}
        </strong>
        <label>
          <input
            type="checkbox"
            checked={addTicket}
            onChange={(event) => {
              setAddTicket(event.target.checked);
              setMessage('');
            }}
          />{' '}
          Include new ticket T6
        </label>
      </div>
      <RevoGrid
        readonly
        hideAttribution
        theme={dark ? 'darkCompact' : 'compact'}
        columns={columns}
        source={rows}
        style={{ height: 116, minHeight: 0, width: '100%' }}
        stretch
      />
      <details>
        <summary>Inspect all {source.length} source tickets</summary>
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Team</th>
              <th>Channel</th>
              <th>Priority</th>
              <th>Late</th>
            </tr>
          </thead>
          <tbody>
            {source.map((ticket) => (
              <tr key={ticket.id}>
                <td>{ticket.id}</td>
                <td>{ticket.team}</td>
                <td>{ticket.channel}</td>
                <td>{ticket.priority}</td>
                <td>{ticket.late ? 'Yes' : 'No'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
      <label>
        Report JSON (in this tab only)
        <textarea
          rows={6}
          value={draft}
          spellCheck={false}
          onChange={(event) => edit(event.target.value)}
        />
      </label>
      <div className="support-actions">
        <button
          type="button"
          onClick={() =>
            edit(encode(active), 'Current settings saved to the JSON box.')
          }
        >
          Save to JSON
        </button>
        <button type="button" onClick={run}>
          Run JSON
        </button>
        <button
          type="button"
          onClick={() =>
            edit(
              JSON.stringify({ ...active, priority: 'vip' }, null, 2),
              'Try running this retired priority.',
            )
          }
        >
          Load old example
        </button>
      </div>
      {error ? (
        <div role="alert">{error}</div>
      ) : (
        <div role="status">{message}</div>
      )}
    </div>
  );
}
