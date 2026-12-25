// Shared editable details for the online inquiry and the optional email draft.
export const TEAM_QUOTE_DETAILS = [
  'I would like a written team quotation.',
  '',
  'Buyer / legal company:',
  'Plan or modules:',
  'Developer seats:',
  'Billing country:',
  'New order, renewal or expansion:',
  'Requested start date:',
  'PO / procurement requirements (if relevant):',
].join('\n');

export const TEAM_QUOTE_EMAIL_HREF =
  'mailto:contact@revolist.eu?subject=' +
  encodeURIComponent('RevoGrid team quotation request') +
  '&body=' +
  encodeURIComponent(TEAM_QUOTE_DETAILS.replace(/\n/g, '\r\n'));
