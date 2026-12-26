import assert from 'node:assert/strict';
import test from 'node:test';
import { classifyWidgetFollow } from '../../../../.vitepress/theme/embeddedDemoAnalytics';

const current = 'https://rv-grid.com/guide/index.html';
test('classifies only existing first-party public destination types', () => {
  for (const [url, expected] of [
    ['/guide/filters?private=1#heading', 'widget_docs_click'],
    ['https://pro.rv-grid.com/guides/tree', 'widget_docs_click'],
    ['/pricing?utm_campaign=private', 'widget_pricing_click'],
    ['/trial.html', 'widget_trial_click'],
  ] as const) {
    assert.equal(classifyWidgetFollow(url, current), expected);
  }
  for (const url of [
    '#heading',
    'mailto:someone@example.com',
    'https://example.test/guide/',
    'https://rv-grid.com.evil.test/pricing',
    'https://pro.rv-grid.com/account',
    'https://rv-grid.com/blog/datagrid',
    'http://rv-grid.com/trial',
  ]) {
    assert.equal(classifyWidgetFollow(url, current), undefined);
  }
});
