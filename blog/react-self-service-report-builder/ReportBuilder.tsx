import { useId, useMemo, useRef, useState } from 'react';
import { RevoGrid } from '@revolist/react-datagrid';
import {
  Alert,
  Button,
  Checkbox,
  Dropdown,
  Textarea,
} from '@revolist/ui/react';
import '@revolist/ui/styles.css';
import {
  incoming,
  initial,
  readDefinition,
  summarize,
  tickets,
  type Definition,
  type Ticket,
} from './report';
import './builder.css';

const encode = (definition: Definition) => JSON.stringify(definition, null, 2);

const fields = [
  {
    key: 'group',
    label: 'Group by',
    options: [
      { value: 'team', label: 'Team' },
      { value: 'channel', label: 'Channel' },
    ],
  },
  {
    key: 'metric',
    label: 'Count',
    options: [
      { value: 'late', label: 'Late replies' },
      { value: 'tickets', label: 'All tickets' },
    ],
  },
  {
    key: 'priority',
    label: 'Priority',
    options: [
      { value: 'high', label: 'High' },
      { value: 'normal', label: 'Normal' },
      { value: 'all', label: 'All' },
    ],
  },
] as const;

const examples = [
  {
    label: 'Late replies by team',
    definition: initial,
    includeIncoming: false,
  },
  {
    label: 'Volume by channel',
    definition: { ...initial, group: 'channel', metric: 'tickets' },
    includeIncoming: false,
  },
  {
    label: 'Retired priority',
    definition: initial,
    includeIncoming: true,
    draft: JSON.stringify({ ...initial, priority: 'vip' }, null, 2),
  },
] satisfies {
  label: string;
  definition: Definition;
  includeIncoming: boolean;
  draft?: string;
}[];

export function ReportBuilder({
  dark = false,
  records,
}: {
  dark?: boolean;
  records?: Ticket[];
}) {
  const id = useId();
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
        size: 128,
      },
      {
        prop: 'count',
        name: active.metric === 'tickets' ? 'Tickets' : 'Late replies',
        size: 126,
        columnProperties: () => ({ style: { textAlign: 'right' } }),
        cellProperties: () => ({ style: { textAlign: 'right' } }),
      },
    ],
    [active.group, active.metric],
  );
  const total = rows.reduce((sum, row) => sum + row.count, 0);
  const [singular, plural] =
    active.metric === 'tickets'
      ? ['ticket', 'tickets']
      : ['late reply', 'late replies'];
  const theme = dark ? 'dark' : 'light';

  function edit(text: string, notice = '') {
    setError('');
    setMessage(notice);
    setDraft(text);
  }

  function loadExample(example: (typeof examples)[number]) {
    setActive(example.definition);
    setAddTicket(example.includeIncoming);
    edit(
      example.draft ?? encode(example.definition),
      example.draft
        ? 'Draft loaded with the retired priority. Select Run JSON to validate it.'
        : example.label + ' loaded.',
    );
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
        'File opened in the draft. Select Run JSON to apply it.',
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
    <div className="support-builder" data-rv-color-scheme={theme}>
      <header className="support-header">
        <h3>First reply report</h3>
        {records === undefined && (
          <div
            className="support-examples"
            role="group"
            aria-labelledby={id + '-examples'}
          >
            <span id={id + '-examples'}>Load an example</span>
            <div className="support-actions">
              {examples.map((example) => (
                <Button
                  key={example.label}
                  type="button"
                  size="compact"
                  variant="secondary"
                  disabled={reading}
                  onClick={() => loadExample(example)}
                >
                  {example.label}
                </Button>
              ))}
            </div>
          </div>
        )}
      </header>

      <div
        className="support-fields"
        role="group"
        aria-label="Active report settings"
      >
        {fields.map(({ key, label, options }) => (
          <div className="support-field" key={key}>
            <span id={id + '-' + key}>{label}</span>
            <Dropdown
              className="rv-select"
              config={{ ariaLabelledBy: id + '-' + key, theme, topLayer: true }}
              source={[...options]}
              value={active[key]}
              onChange={(value) => {
                if (options.some((option) => option.value === value)) {
                  setActive({ ...active, [key]: value });
                }
              }}
            />
          </div>
        ))}
      </div>

      <div className="support-workspace">
        <section className="support-results" aria-labelledby={id + '-results'}>
          <h4 id={id + '-results'}>Results</h4>
          <div className="support-total" role="status">
            {total} {total === 1 ? singular : plural}
          </div>
          {rows.length ? (
            <RevoGrid
              readonly
              hideAttribution
              stretch
              theme={dark ? 'darkCompact' : 'compact'}
              columns={columns}
              source={rows}
              style={{
                height: Math.min(320, rows.length * 32 + 46),
                minHeight: 0,
                width: '100%',
              }}
            />
          ) : (
            <p className="support-empty">No tickets match this priority.</p>
          )}
          {records === undefined && (
            <div className="support-incoming">
              <Checkbox
                label="Include new ticket T6"
                checked={addTicket}
                onChange={setAddTicket}
              />
            </div>
          )}
        </section>

        <section className="support-draft" aria-labelledby={id + '-draft'}>
          <h4 id={id + '-draft'}>
            <label htmlFor={id + '-json'}>Report JSON draft</label>
          </h4>
          <Textarea
            id={id + '-json'}
            className="support-json"
            disabled={reading}
            rows={6}
            value={draft}
            spellcheck={false}
            onValueChange={edit}
          />
          <div className="support-actions">
            <Button
              type="button"
              variant="primary"
              disabled={reading}
              onClick={run}
            >
              Run JSON
            </Button>
            <Button
              type="button"
              variant="secondary"
              disabled={reading}
              onClick={() =>
                edit(encode(active), 'Active settings copied to the draft.')
              }
            >
              Save to JSON
            </Button>
          </div>
          {error ? (
            <Alert tone="danger" role="alert" description={error} />
          ) : (
            <div className="support-message" role="status">
              {message}
            </div>
          )}
        </section>
      </div>

      <div className="support-files">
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
        <Button
          type="button"
          size="compact"
          variant="secondary"
          disabled={reading}
          onClick={() => input.current?.click()}
        >
          Open JSON file
        </Button>
        <a
          href={
            'data:application/json;charset=utf-8,' +
            encodeURIComponent(encode(active))
          }
          download="first-reply-report.json"
        >
          Download active report
        </a>
      </div>

      <details className="support-source">
        <summary>
          Inspect all {source.length} source{' '}
          {source.length === 1 ? 'ticket' : 'tickets'}
        </summary>
        <div
          className="support-source-table"
          tabIndex={0}
          role="region"
          aria-label="Source tickets"
        >
          <table>
            <thead>
              <tr>
                <th scope="col">ID</th>
                <th scope="col">Team</th>
                <th scope="col">Channel</th>
                <th scope="col">Priority</th>
                <th scope="col">Late</th>
              </tr>
            </thead>
            <tbody>
              {source.map((ticket) => (
                <tr key={ticket.id}>
                  <th scope="row">{ticket.id}</th>
                  <td>{ticket.team}</td>
                  <td>{ticket.channel}</td>
                  <td>{ticket.priority}</td>
                  <td>{ticket.late ? 'Yes' : 'No'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
