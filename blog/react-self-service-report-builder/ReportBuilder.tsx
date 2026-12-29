import { useMemo, useRef, useState } from 'react';
import { RevoGrid } from '@revolist/react-datagrid';
import {
  incoming,
  initial,
  readDefinition,
  summarize,
  tickets,
  type Ticket,
} from './report';
import './builder.css';

const encode = (value: typeof initial) => JSON.stringify(value, null, 2);

export function ReportBuilder({
  dark = false,
  records,
}: {
  dark?: boolean;
  records?: Ticket[];
}) {
  const input = useRef<HTMLInputElement>(null);
  const [reading, setReading] = useState(false);
  const [active, setActive] = useState(initial);
  const [draft, setDraft] = useState(encode(initial));
  const [addTicket, setAddTicket] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const source = useMemo(
    () => records ?? (addTicket ? [...tickets, incoming] : tickets),
    [records, addTicket],
  );
  const rows = useMemo(() => summarize(source, active), [active, source]);
  const columns = useMemo(
    () => [
      {
        prop: 'label',
        name: active.group === 'team' ? 'Team' : 'Channel',
        size: 126,
      },
      {
        prop: 'count',
        name: active.metric === 'tickets' ? 'Tickets' : 'Late replies',
        size: 136,
        pin: 'colPinEnd' as const,
        columnProperties: () => ({ style: { textAlign: 'right' } }),
        cellProperties: () => ({ style: { textAlign: 'right' } }),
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

  async function openFile(file: File) {
    if (file.size > 16384) {
      setError('Choose a report of 16 KiB or less. The draft is unchanged.');
      setMessage('');
      return;
    }
    setReading(true);
    try {
      edit(
        await file.text(),
        'File loaded into the draft. Review it and run JSON.',
      );
    } catch {
      setMessage('');
      setError('Could not read the file. The draft is unchanged.');
    } finally {
      setReading(false);
    }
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
      <div className="support-heading">
        <strong>First reply report</strong>
        <span>
          {source.length} source {source.length === 1 ? 'ticket' : 'tickets'}
        </span>
      </div>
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
        {records === undefined && (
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
        )}
      </div>
      {rows.length === 0 && <p>No tickets match this priority.</p>}
      <RevoGrid
        readonly
        hideAttribution
        theme={dark ? 'darkCompact' : 'compact'}
        columns={columns}
        source={rows}
        style={{
          height: Math.min(320, Math.max(116, (rows.length + 1) * 36)),
          minHeight: 0,
          width: '100%',
        }}
      />
      <details>
        <summary>
          Inspect all {source.length} source{' '}
          {source.length === 1 ? 'ticket' : 'tickets'}
        </summary>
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
        Report JSON · draft
        <textarea
          disabled={reading}
          rows={6}
          value={draft}
          spellCheck={false}
          onChange={(event) => edit(event.target.value)}
        />
      </label>
      <fieldset className="support-actions" disabled={reading}>
        <input
          ref={input}
          hidden
          type="file"
          accept=".json,application/json"
          aria-label="Report file"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = '';
            if (file) void openFile(file);
          }}
        />
        <button
          type="button"
          onClick={() =>
            edit(encode(active), 'Current settings saved to the JSON box.')
          }
        >
          Save to JSON
        </button>
        <button className="support-run" type="button" onClick={run}>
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
        <button type="button" onClick={() => input.current?.click()}>
          Open JSON file
        </button>
      </fieldset>
      <div className="support-file">
        <a
          href={
            'data:application/json;charset=utf-8,' +
            encodeURIComponent(encode(active))
          }
          download="first-reply-report.json"
        >
          Download active report
        </a>
        <span>Settings only · no ticket data</span>
      </div>
      {error ? (
        <div role="alert">{error}</div>
      ) : (
        <div role="status">{message}</div>
      )}
    </div>
  );
}
