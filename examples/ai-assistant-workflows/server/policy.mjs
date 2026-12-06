const operations = [
  'filter_europe',
  'edit_order_101',
  'report_by_region',
  'unsupported',
];

export const proposalSchema = {
  type: 'object',
  additionalProperties: false,
  properties: {
    operation: { type: 'string', enum: operations },
    amount: { type: ['number', 'null'] },
  },
  required: ['operation', 'amount'],
};

export function validatePrompt(body) {
  if (
    !body ||
    typeof body.prompt !== 'string' ||
    !body.prompt.trim() ||
    body.prompt.length > 4000
  ) {
    throw new Error('Provide a prompt containing 1–4000 characters.');
  }
  return body.prompt.trim();
}

export function scriptedProposal(prompt) {
  const examples = {
    'only europe': { operation: 'filter_europe', amount: null },
    'set order 101 amount to 1500': {
      operation: 'edit_order_101',
      amount: 1500,
    },
    'show total amount by region': {
      operation: 'report_by_region',
      amount: null,
    },
  };
  return (
    examples[prompt.toLowerCase()] ?? { operation: 'unsupported', amount: null }
  );
}

// Every executable result is constructed here, from the server's own policy.
// Neither the provider nor a browser-supplied action descriptor grants permission.
export function toAssistantResult(scope, proposal) {
  if (!['grid', 'pivot'].includes(scope))
    throw new Error('Unknown assistant scope.');
  if (!proposal || Array.isArray(proposal) || typeof proposal !== 'object') {
    throw new Error('Invalid proposal.');
  }
  const keys = Object.keys(proposal).sort();
  if (
    keys.join(',') !== 'amount,operation' ||
    !operations.includes(proposal.operation)
  ) {
    throw new Error('The interpreter returned an unsupported proposal.');
  }
  if (proposal.operation === 'edit_order_101') {
    if (
      typeof proposal.amount !== 'number' ||
      !Number.isFinite(proposal.amount) ||
      proposal.amount < 0 ||
      proposal.amount > 10000
    ) {
      throw new Error('Amount must be between 0 and 10000.');
    }
  } else if (proposal.amount !== null) {
    throw new Error('Only an edit can include an amount.');
  }

  if (scope === 'grid' && proposal.operation === 'filter_europe') {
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
  }
  if (scope === 'grid' && proposal.operation === 'edit_order_101') {
    return {
      kind: 'action',
      name: 'cells.update',
      input: { rows: [101], values: { amount: proposal.amount } },
    };
  }
  if (scope === 'pivot' && proposal.operation === 'report_by_region') {
    return {
      kind: 'action',
      name: 'pivot.configure',
      input: {
        rows: ['region'],
        columns: [],
        values: [{ field: 'amount', aggregator: 'sum' }],
      },
    };
  }
  return {
    kind: 'unsupported',
    message:
      'This example permits Europe filtering and order 101 edits in Orders, and region totals in Report. In scripted mode, use a displayed suggestion.',
  };
}
