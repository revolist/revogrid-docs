import type { AiViewInterpreter, AiViewResponse } from '@revolist/revogrid-pro';

export const orderRequests = [
  'Only Europe',
  'Set order 101 amount to 1500',
  'Show all orders',
];

export function createOrders() {
  return [
    { id: 101, region: 'Europe', amount: 1200 },
    { id: 102, region: 'Asia', amount: 800 },
    { id: 103, region: 'Europe', amount: 2400 },
    { id: 104, region: 'North America', amount: 600 },
  ];
}

function responseFor(prompt: string): AiViewResponse {
  switch (prompt.trim().toLowerCase()) {
    case 'only europe':
      return {
        kind: 'command',
        filter: {
          mode: 'replace',
          ast: {
            type: 'condition',
            field: 'region',
            operator: 'equal',
            valueType: 'string',
            value: 'Europe',
          },
        },
      };
    case 'set order 101 amount to 1500':
      return {
        kind: 'action',
        name: 'cells.update',
        input: { rows: [101], values: { amount: 1500 } },
      };
    case 'show all orders':
      return { kind: 'command', filter: { mode: 'clear' } };
    default:
      return {
        kind: 'unsupported',
        message:
          'This scripted example recognizes the three displayed requests.',
        suggestions: [...orderRequests],
      };
  }
}

export const interpretOrderRequest: AiViewInterpreter = async (
  { prompt },
  { signal },
) => {
  signal.throwIfAborted();
  return responseFor(prompt);
};
