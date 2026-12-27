import test from 'node:test';
import assert from 'node:assert/strict';
import {
  initial,
  incoming,
  readDefinition,
  summarize,
  tickets,
} from '../../../blog/react-self-service-report-builder/report.ts';

test('saved report reruns over the current rows', () => {
  const saved = readDefinition(JSON.stringify(initial));
  assert.deepEqual(summarize(tickets, saved), [
    { label: 'Billing', count: 1 },
    { label: 'Returns', count: 1 },
  ]);
  assert.deepEqual(summarize([...tickets, incoming], saved), [
    { label: 'Billing', count: 1 },
    { label: 'Returns', count: 2 },
  ]);
  assert.deepEqual(
    summarize(tickets, { ...saved, group: 'channel', metric: 'tickets' }),
    [
      { label: 'Chat', count: 1 },
      { label: 'Email', count: 2 },
    ],
  );
});

test('zero late replies and no matching tickets are distinct', () => {
  assert.deepEqual(summarize([tickets[1]], initial), [
    { label: 'Billing', count: 0 },
  ]);
  assert.deepEqual(summarize([tickets[3]], initial), []);
});

test('unknown filters and malformed definitions cannot expand scope', () => {
  for (const change of [
    { version: 2 },
    { group: 'agent' },
    { metric: 'cost' },
    { priority: 'vip' },
    { priority: undefined },
    { priority: ['high'] },
    { team: 'Billing' },
  ]) {
    assert.throws(() =>
      readDefinition(JSON.stringify({ ...initial, ...change })),
    );
  }
  assert.throws(() => readDefinition('bad'));
  assert.throws(() => readDefinition('null'));
});

test('expanding priority to all includes both normal tickets', () => {
  const all = readDefinition(JSON.stringify({ ...initial, priority: 'all' }));
  assert.deepEqual(summarize([...tickets, incoming], all), [
    { label: 'Billing', count: 2 },
    { label: 'Returns', count: 3 },
  ]);
});

test('all twelve control combinations round-trip and reconcile by group', () => {
  const source = [...tickets, incoming];
  for (const group of ['team', 'channel']) {
    for (const metric of ['late', 'tickets']) {
      for (const priority of ['high', 'normal', 'all']) {
        const definition = { version: 1, group, metric, priority };
        const saved = readDefinition(JSON.stringify(definition));
        assert.deepEqual(saved, definition);
        const matching = source.filter(
          (t) => priority === 'all' || t.priority === priority,
        );
        const expected = [...new Set(matching.map((t) => t[group]))].map(
          (label) => ({
            label,
            count: matching.filter(
              (t) => t[group] === label && (metric === 'tickets' || t.late),
            ).length,
          }),
        );
        assert.deepEqual(summarize(source, saved), expected);
      }
    }
  }
});
