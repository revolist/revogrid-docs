import assert from 'node:assert/strict';
import test from 'node:test';
import {
  TEAM_QUOTE_DETAILS,
  TEAM_QUOTE_EMAIL_HREF,
} from '../../../pro/teamQuote.ts';

test('team quote draft targets the existing sales address with editable quote details', () => {
  const url = new URL(TEAM_QUOTE_EMAIL_HREF);
  assert.equal(url.protocol, 'mailto:');
  assert.equal(url.pathname, 'contact@revolist.eu');
  assert.equal(
    url.searchParams.get('subject'),
    'RevoGrid team quotation request',
  );
  assert.deepEqual([...url.searchParams.keys()], ['subject', 'body']);
  assert.equal(
    url.searchParams.get('body'),
    TEAM_QUOTE_DETAILS.replace(/\n/g, '\r\n'),
  );
  assert.match(TEAM_QUOTE_DETAILS, /^I would like a written team quotation\./);
  for (const field of [
    'Plan or modules',
    'Developer seats',
    'Billing country',
    'New order, renewal or expansion',
  ]) {
    assert.ok(TEAM_QUOTE_DETAILS.split('\n').includes(`${field}:`));
  }
  assert.doesNotMatch(TEAM_QUOTE_DETAILS, /@|\$|€|\b\d+\b/);
});
