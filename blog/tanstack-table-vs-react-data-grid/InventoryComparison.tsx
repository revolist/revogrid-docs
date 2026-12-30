import React, { useEffect, useMemo, useState } from 'react';
import { Button } from '@revolist/ui/react';
import '@revolist/ui/styles.css';
import { GridInventory } from './GridInventory';
import { TanStackInventory } from './TanStackInventory';
import {
  buildInventory,
  inventorySizes,
  parseQuantity,
  type InventorySize,
  type Item,
} from './inventory';
import './inventory-comparison.css';

const libraries = ['TanStack Table', 'RevoGrid'] as const;
type Library = (typeof libraries)[number];
type Change = Pick<Item, 'sku' | 'quantity'>;
const formatCount = new Intl.NumberFormat('en-US');
const tasks = [
  'Edit',
  'Validate and paste',
  'Save and retry',
  'Scale',
] as const;
type Task = (typeof tasks)[number];

function InventoryPanel({
  library,
  items,
  index,
  dark,
  active,
  onSaving,
}: {
  library: Library;
  items: Item[];
  index: Map<string, Item>;
  dark: boolean;
  active: boolean;
  onSaving: (library: Library, saving: boolean) => void;
}) {
  const [saved, setSaved] = useState<Record<string, number>>({});
  const [drafts, setDrafts] = useState<Record<string, number>>({});
  const [search, setSearch] = useState('');
  const [hardwareOnly, setHardwareOnly] = useState(false);
  const [saving, setSaving] = useState(false);
  const saveTimer = React.useRef<number | null>(null);
  const [rejectNext, setRejectNext] = useState(true);
  const [retry, setRetry] = useState(false);
  const [message, setMessage] = useState('The first save will be rejected.');
  const [lastRequest, setLastRequest] = useState<Change[]>([]);
  const viewport = React.useRef<HTMLDivElement>(null);
  const [domRows, setDomRows] = useState(0);

  useEffect(
    () => () => {
      if (saveTimer.current !== null) window.clearTimeout(saveTimer.current);
    },
    [],
  );

  const rows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return items
      .filter(
        (item) =>
          (!hardwareOnly || item.category === 'Hardware') &&
          (!query ||
            item.sku.toLowerCase().includes(query) ||
            item.name.toLowerCase().includes(query)),
      )
      .map((item) => {
        const quantity = drafts[item.sku] ?? saved[item.sku] ?? item.quantity;
        return quantity === item.quantity ? item : { ...item, quantity };
      });
  }, [items, drafts, saved, hardwareOnly, search]);

  useEffect(() => {
    const element = viewport.current;
    if (!element || !active) return;
    let countFrame = 0;
    const observe = () => {
      cancelAnimationFrame(countFrame);
      countFrame = requestAnimationFrame(() => {
        const selector =
          library === 'TanStack Table'
            ? 'tbody tr[aria-rowindex]'
            : 'revo-grid revogr-data :is(.rgRow, [role="row"])';
        setDomRows(element.querySelectorAll(selector).length);
      });
    };
    const observer = new MutationObserver(observe);
    observer.observe(element, { childList: true, subtree: true });
    const firstFrame = requestAnimationFrame(() => {
      countFrame = requestAnimationFrame(observe);
    });
    return () => {
      observer.disconnect();
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(countFrame);
    };
  }, [active, library, rows.length, items]);

  function applyChanges(changes: Change[]) {
    setDrafts((current) => {
      const next = { ...current };
      for (const { sku, quantity } of changes) {
        const original = index.get(sku);
        if (!original) continue;
        if (quantity === (saved[sku] ?? original.quantity)) delete next[sku];
        else next[sku] = quantity;
      }
      return next;
    });
  }

  function commit(sku: string, value: unknown) {
    const original = index.get(sku);
    if (saveTimer.current !== null || !original) return undefined;
    const quantity = parseQuantity(value);
    if (quantity === undefined) {
      setMessage(`${sku} needs a whole number from 0 to 999.`);
      return undefined;
    }
    applyChanges([{ sku, quantity }]);
    setMessage(
      quantity === (saved[sku] ?? original.quantity)
        ? `${sku} matches the saved quantity.`
        : `${sku} has an unsaved quantity of ${quantity}.`,
    );
    return quantity;
  }

  function paste(skus: string[], text: string) {
    if (saveTimer.current !== null) return;
    const lines = text.replace(/\r\n?/g, '\n').replace(/\n$/, '').split('\n');
    if (lines.some((line) => /[\t,]/.test(line))) {
      setMessage('Paste one column of quantities. No quantities changed.');
      return;
    }
    if (lines.length > skus.length) {
      setMessage(
        'The paste extends beyond the available rows. No quantities changed.',
      );
      return;
    }
    const changes: Change[] = [];
    for (const [offset, line] of lines.entries()) {
      const sku = skus[offset];
      const original = index.get(sku);
      const quantity = parseQuantity(line);
      if (quantity === undefined || !original) {
        setMessage(
          `Paste needs a whole number from 0 to 999 on line ${offset + 1}. No quantities changed.`,
        );
        return;
      }
      changes.push({ sku, quantity });
    }
    applyChanges(changes);
    setMessage(
      `Pasted quantities into ${changes.length} ${changes.length === 1 ? 'row' : 'rows'}.`,
    );
  }

  // #region inventory-save

  function save() {
    const changes = Object.entries(drafts).map(([sku, quantity]) => ({
      sku,
      quantity,
    }));
    if (saveTimer.current !== null || !changes.length) return;
    setSaving(true);
    onSaving(library, true);
    setLastRequest(changes);
    setMessage('Sending changes to the simulated server…');

    saveTimer.current = window.setTimeout(() => {
      if (rejectNext) {
        setRejectNext(false);
        setRetry(true);
        setMessage(
          'Save rejected. The saved quantities are unchanged. Retry to send your draft.',
        );
      } else {
        setSaved((current) => ({ ...current, ...drafts }));
        setDrafts({});
        setRetry(false);
        setMessage(
          'Save accepted. Reload saved values to check the confirmed quantity.',
        );
      }
      saveTimer.current = null;
      setSaving(false);
      onSaving(library, false);
    }, 350);
  }

  // #endregion

  function reload() {
    setDrafts({});
    setRetry(false);
    setHardwareOnly(false);
    setSearch('');
    setMessage('Reloaded saved values from the simulated server.');
  }

  const pendingSkus = Object.keys(drafts);
  const pending = pendingSkus.length;
  const outsideDataset = pendingSkus.filter((sku) => !index.has(sku)).length;
  const lastChange = lastRequest.at(-1);
  const lastSaved = lastChange && index.get(lastChange.sku);
  const Table =
    library === 'TanStack Table' ? TanStackInventory : GridInventory;

  return (
    <section
      className="inventory-panel"
      aria-label={library}
      aria-hidden={!active || undefined}
      ref={(element) => {
        if (element) element.inert = !active;
      }}
      data-active={active}
    >
      <div className="inventory-filters">
        <label className="inventory-search">
          <span>Search inventory</span>
          <input
            type="search"
            placeholder="SKU or item name"
            value={search}
            onChange={(event) => setSearch(event.currentTarget.value)}
          />
        </label>
        <label className="inventory-hardware">
          <input
            type="checkbox"
            checked={hardwareOnly}
            onChange={(event) => setHardwareOnly(event.currentTarget.checked)}
          />
          Hardware only
        </label>
        <span className="inventory-result-count">
          {formatCount.format(rows.length)} matching rows
        </span>
      </div>
      <div className="inventory-table-viewport" ref={viewport}>
        <Table
          rows={rows}
          saving={saving}
          commit={commit}
          paste={paste}
          dark={dark}
          drafts={drafts}
        />
        {rows.length === 0 && (
          <p className="inventory-empty">No items match these filters.</p>
        )}
      </div>
      <div className="inventory-actions">
        <Button
          type="button"
          size="compact"
          variant="primary"
          disabled={saving || !pending}
          onClick={save}
        >
          {retry ? 'Retry save' : 'Save changes'}
        </Button>
        <Button
          type="button"
          size="compact"
          variant="secondary"
          disabled={saving}
          onClick={reload}
        >
          Reload saved values
        </Button>
        <p className="inventory-status" role="status">
          {message}
        </p>
      </div>
      <dl className="inventory-evidence">
        <div>
          <dt>Pending rows</dt>
          <dd>
            {pending}
            {outsideDataset > 0 && ` (${outsideDataset} outside dataset size)`}
          </dd>
        </div>
        <div>
          <dt>Saved packing tape</dt>
          <dd>{saved['SUP-203'] ?? 12}</dd>
        </div>
        {lastChange && lastSaved && lastChange.sku !== 'SUP-203' && (
          <div>
            <dt>Saved {lastChange.sku}</dt>
            <dd>{saved[lastChange.sku] ?? lastSaved.quantity}</dd>
          </div>
        )}
        <div className="inventory-last-request">
          <dt>Last request</dt>
          <dd>
            <code>
              {lastRequest.length
                ? JSON.stringify(lastRequest.slice(0, 3))
                : 'None'}
            </code>
            {lastRequest.length > 3 && ` + ${lastRequest.length - 3} more`}
          </dd>
        </div>
      </dl>
      <p className="inventory-observations">
        {formatCount.format(domRows)} data rows mounted
      </p>
    </section>
  );
}

export function InventoryComparison({ dark }: { dark: boolean }) {
  const [library, setLibrary] = useState<Library>('TanStack Table');
  const [size, setSize] = useState<InventorySize>(100);
  const [reset, setReset] = useState(0);
  const [task, setTask] = useState<Task>('Edit');
  const [scaleStart, setScaleStart] = useState<number | null>(null);
  const [scaleDuration, setScaleDuration] = useState<number | null>(null);
  const [saving, setSaving] = useState<Partial<Record<Library, boolean>>>({});
  const items = useMemo(() => buildInventory(size), [size]);
  const index = useMemo(
    () => new Map(items.map((item) => [item.sku, item])),
    [items],
  );
  const saveInProgress = Object.values(saving).some(Boolean);

  useEffect(() => {
    if (scaleStart === null) return;
    let secondFrame = 0;
    const firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => {
        setScaleDuration(Math.round(performance.now() - scaleStart));
      });
    });
    return () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
    };
  }, [scaleStart]);

  return (
    <div className="inventory-comparison" data-dark={dark}>
      <div className="inventory-controls">
        <div
          className="inventory-switch"
          role="group"
          aria-label="Inventory implementation"
        >
          {libraries.map((option) => (
            <Button
              key={option}
              type="button"
              size="compact"
              variant={library === option ? 'primary' : 'secondary'}
              aria-pressed={library === option}
              onClick={() => setLibrary(option)}
            >
              {option}
            </Button>
          ))}
        </div>
        <label className="inventory-size">
          Dataset size
          <select
            value={size}
            disabled={saveInProgress}
            onChange={(event) => {
              setScaleDuration(null);
              setScaleStart(performance.now());
              setSize(Number(event.currentTarget.value) as InventorySize);
            }}
          >
            {inventorySizes.map((count) => (
              <option key={count} value={count}>
                {formatCount.format(count)} rows
              </option>
            ))}
          </select>
        </label>
        <Button
          type="button"
          size="compact"
          variant="secondary"
          disabled={saveInProgress}
          onClick={() => {
            setScaleStart(null);
            setScaleDuration(null);
            setSize(100);
            setLibrary('TanStack Table');
            setTask('Edit');
            setReset((version) => version + 1);
          }}
        >
          Reset comparison
        </Button>
      </div>
      <div className="inventory-guide">
        <label className="inventory-size">
          Try a task
          <select
            value={task}
            onChange={(event) => setTask(event.currentTarget.value as Task)}
          >
            {tasks.map((option) => (
              <option key={option}>{option}</option>
            ))}
          </select>
        </label>
        <p>
          {task === 'Edit' &&
            (library === 'TanStack Table'
              ? 'Set Packing tape to 30 in its quantity input, then press Enter.'
              : 'Double-click Packing tape’s quantity cell, enter 30, then press Enter.')}
          {task === 'Validate and paste' &&
            'Try typing -1, then paste 30, 6 and 19 on separate lines starting at Packing tape’s quantity.'}
          {task === 'Save and retry' &&
            'Save your edits, retry the rejected request, then reload to check the saved value.'}
          {task === 'Scale' &&
            'Choose 100,000 rows and compare the mounted row counts. Time includes work from both tables.'}
        </p>
      </div>
      <div className="inventory-panels">
        {libraries.map((option) => (
          <InventoryPanel
            key={`${option}-${reset}`}
            library={option}
            items={items}
            index={index}
            dark={dark}
            active={option === library}
            onSaving={(target, active) =>
              setSaving((current) => ({ ...current, [target]: active }))
            }
          />
        ))}
      </div>
      {scaleDuration !== null && (
        <p className="inventory-observations">
          ~{scaleDuration} ms from the size change to the second animation frame
          scheduled after React updated.
        </p>
      )}
    </div>
  );
}
