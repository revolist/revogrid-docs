import assert from 'node:assert/strict';
import test from 'node:test';
import {
  scriptedProposal,
  toAssistantResult,
  validatePrompt,
} from '../server/policy.mjs';
import { parseProviderOutput } from '../server/provider.mjs';

test('filter requests use the documented condition AST', () => {
  const result = toAssistantResult('grid', scriptedProposal('Only Europe'));
  assert.equal(result.kind, 'command');
  assert.equal(result.filter.ast.field, 'region');
  assert.equal(result.filter.ast.value, 'Europe');
});

test('edits target a stable record ID and contain no executable callback', () => {
  assert.deepEqual(
    toAssistantResult('grid', scriptedProposal('Set order 101 amount to 1500')),
    {
      kind: 'action',
      name: 'cells.update',
      input: { rows: [101], values: { amount: 1500 } },
    },
  );
});

test('report requests replace the column axis and retain an explicit sum', () => {
  const result = toAssistantResult(
    'pivot',
    scriptedProposal('Show total amount by region'),
  );
  assert.deepEqual(result.input, {
    rows: ['region'],
    columns: [],
    values: [{ field: 'amount', aggregator: 'sum' }],
  });
});

test('a report cannot execute a flat-grid data edit', () => {
  const result = toAssistantResult('pivot', {
    operation: 'edit_order_101',
    amount: 1500,
  });
  assert.equal(result.kind, 'unsupported');
});

test('invalid amounts and provider-added fields are rejected', () => {
  for (const amount of [-1, 10001, null, '1500', Infinity]) {
    assert.throws(() =>
      toAssistantResult('grid', { operation: 'edit_order_101', amount }),
    );
  }
  assert.throws(() =>
    toAssistantResult('grid', {
      operation: 'edit_order_101',
      amount: 1500,
      rows: [999],
    }),
  );
  assert.throws(() =>
    toAssistantResult('grid', { operation: 'delete_everything', amount: null }),
  );
});

test('scripted mode never silently interprets arbitrary wording', () => {
  assert.equal(
    scriptedProposal('Increase all prices by ten percent').operation,
    'unsupported',
  );
  assert.throws(() => validatePrompt({ prompt: '' }));
  assert.throws(() => validatePrompt({ prompt: 'x'.repeat(4001) }));
});

test('incomplete and refused provider output cannot become an action', () => {
  assert.throws(() =>
    parseProviderOutput({ status: 'incomplete', output: [] }),
  );
  assert.throws(() =>
    parseProviderOutput({
      status: 'completed',
      output: [
        { type: 'message', content: [{ type: 'refusal', refusal: 'No' }] },
      ],
    }),
  );
});

test('only completed output text is parsed before application policy runs', () => {
  const proposal = parseProviderOutput({
    status: 'completed',
    output: [
      {
        type: 'message',
        content: [
          {
            type: 'output_text',
            text: '{"operation":"report_by_region","amount":null}',
          },
        ],
      },
    ],
  });
  assert.equal(toAssistantResult('pivot', proposal).name, 'pivot.configure');
});
