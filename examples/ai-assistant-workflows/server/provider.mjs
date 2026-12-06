import { proposalSchema } from './policy.mjs';

export function parseProviderOutput(response) {
  if (response.status !== 'completed')
    throw new Error('The model response did not complete.');
  const content = (response.output ?? []).flatMap((item) =>
    item.type === 'message' ? (item.content ?? []) : [],
  );
  if (content.some((part) => part.type === 'refusal'))
    throw new Error('The model declined this request.');
  const text = content
    .filter((part) => part.type === 'output_text')
    .map((part) => part.text)
    .join('');
  if (!text) throw new Error('The model returned no proposal.');
  return JSON.parse(text);
}

// Optional provider adapter. RevoGrid itself does not depend on OpenAI.
export async function interpretWithModel(
  prompt,
  scope,
  { key, model, signal },
) {
  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${key}`,
      'Content-Type': 'application/json',
    },
    signal,
    body: JSON.stringify({
      model,
      store: false,
      instructions: [
        'Translate the request into one permitted proposal. Do not execute anything.',
        'In grid scope: filter_europe means only Europe; edit_order_101 changes only order 101 amount.',
        'For an explicit amount edit, extract that amount. Valid amounts are 0 through 10000.',
        'In pivot scope: report_by_region sums amount by region without a column axis.',
        'Use unsupported for other operations, other row IDs, ambiguity, or combined requests.',
        'amount must be null except for edit_order_101. Do not guess missing values.',
        `Current scope: ${scope}.`,
      ].join('\n'),
      input: prompt,
      text: {
        format: {
          type: 'json_schema',
          name: 'revogrid_proposal',
          strict: true,
          schema: proposalSchema,
        },
      },
    }),
  });
  if (!response.ok)
    throw new Error(`The model provider returned HTTP ${response.status}.`);
  return parseProviderOutput(await response.json());
}
