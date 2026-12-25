import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { summarizeAiAcquisition } from './ai-assistant-acquisition.mjs';

const metrics = (
  sessions,
  engagedSessions = sessions,
  transactions = 0,
  purchaseRevenue = 0,
) => ({
  sessions,
  engagedSessions,
  transactions,
  purchaseRevenue,
  activeUsers: 99,
});
const row = (sessionSourceMedium, ...values) => ({
  sessionSourceMedium,
  ...metrics(...values),
});
const channel = (sessionDefaultChannelGroup, ...values) => ({
  sessionDefaultChannelGroup,
  ...metrics(...values),
});
function report(breakdown, rows) {
  return {
    status: 'ok',
    source: { provider: 'google_analytics', propertyId: 'properties/123' },
    request: {
      reportKind: 'traffic_acquisition',
      breakdown,
      channel: 'all',
      flags: { includeDate: false },
      dimensions: [
        breakdown === 'source_medium'
          ? 'sessionSourceMedium'
          : 'sessionDefaultChannelGroup',
      ],
      metrics: [
        'sessions',
        'engagedSessions',
        'transactions',
        'purchaseRevenue',
        'activeUsers',
      ],
      resolvedDateRange: { startDate: '2026-01-01', endDate: '2026-01-28' },
      propertyTimeZone: 'Europe/Tallinn',
      currencyCode: 'EUR',
    },
    rows,
    rowCount: rows.length,
    totalRowCount: rows.length,
    pageInfo: { offset: 0, hasMore: false },
    reportMetadata: {
      dataLossFromOtherRow: false,
      subjectToThresholding: false,
      sampling: [],
      restrictedMetrics: [],
      hasLimitedData: false,
    },
    diagnosticCoverage: { complete: true, limitedData: false },
  };
}
const summarize = (sourceRows, channelRows) =>
  summarizeAiAcquisition(
    report('source_medium', sourceRows),
    report('channel_group', channelRows),
  );

test('keeps GA4 AI channel, known labels outside AI medium and purchase totals separate', () => {
  const result = summarize(
    [
      row('chatgpt.com / ai-assistant', 10, 7, 1, 456.43382),
      row('chatgpt.com / organic', 2, 1),
      row('gemini / ai-assistant', 3, 2),
      row('doubao.com / referral', 4, 3),
    ],
    [
      channel('AI Assistant', 13, 9, 1, 456.43382),
      channel('Organic Search', 2, 1),
      channel('Referral', 4, 3),
    ],
  );
  assert.equal(result.defaultAiChannel.sessions, 13);
  assert.equal(result.sourceAiMedium.sessions, 13);
  assert.equal(result.knownSourceOtherMedium.sessions, 6);
  assert.equal(result.knownProviderLabelsTotal.sessions, 19);
  assert.equal(result.knownProviderLabelsTotal.transactions, 1);
  assert.equal(result.defaultAiChannel.purchaseRevenue, 456.43382);
  assert.equal(result.providers[0].combinedLabels.sessions, 12);
  assert.deepEqual(result.channelMinusAiMedium, {
    sessions: 0,
    engagedSessions: 0,
    transactions: 0,
    purchaseRevenue: 0,
  });
  assert.equal(result.allSourceTotals.sessions, 19);
  assert.equal(result.allChannelTotals.sessions, 19);
  assert.ok(!JSON.stringify(result).includes('activeUsers'));
});

test('direct, unknown referrals and ordinary search do not become AI', () => {
  const result = summarize(
    [
      row('(direct) / (none)', 3),
      row('(not set)', 2, 0, 1, 100),
      row('(unassigned imported) / (unassigned imported)', 1),
      row('google / organic', 12, 8, 1, 200),
      row('bing / organic', 4),
      row('chatgpt.com.evil.example / referral', 4),
      row('chatgpt.com / ai-assistant / referral', 1),
      row('https://chatgpt.com/c/private?prompt=example / referral', 1),
      row('openai.com / referral', 1),
      row('quark.cn / referral', 1),
      row('vertexaisearch.cloud.google.com / referral', 1),
      row('wenxin.baidu.com / referral', 1),
    ],
    [],
  );
  assert.equal(result.direct.sessions, 3);
  assert.equal(result.unknown.sessions, 3);
  assert.equal(result.unknown.transactions, 1);
  assert.equal(result.other.transactions, 1);
  assert.equal(result.sourceAiMedium.sessions, 0);
  assert.equal(result.knownProviderLabelsTotal.sessions, 0);
  assert.equal(result.providers.length, 0);
  const output = JSON.stringify(result);
  assert.ok(!output.includes('private?prompt'));
  assert.ok(!output.includes('evil.example'));
});

test('known assistant hosts and explicit tags normalize without raw source values', () => {
  const result = summarize(
    [
      row(' CHATGPT.COM / AI-ASSISTANT ', 1),
      row('chat.openai.com / referral', 1),
      row('claude.ai / ai-assistant', 1),
      row('gemini.google.com / ai-assistant', 1),
      row('perplexity / (not set)', 1),
      row('copilot.microsoft.com / referral', 1),
      row('grok.com / referral', 1),
      row('chat.deepseek.com / referral', 1),
      row('l.meta.ai / referral', 1),
      row('duck.ai / referral', 1),
      row('yuanbao.tencent.com / referral', 1),
      row('qianwen.com / referral', 1),
      row('www.doubao.com / referral', 1),
    ],
    [],
  );
  assert.equal(result.providers.length, 12);
  assert.equal(result.knownProviderLabelsTotal.sessions, 13);
  assert.equal(result.knownSourceOtherMedium.sessions, 10);
  assert.equal(
    result.providers.find((x) => x.provider === 'ChatGPT').combinedLabels
      .sessions,
    2,
  );
});

test('unknown source in ai-assistant medium is explicit and not a known provider', () => {
  const result = summarize(
    [
      row('unreviewed.example / ai-assistant', 2, 1, 1, 20),
      row('claude.ai / referral', 1),
    ],
    [channel('AI Assistant', 2, 1, 1, 20)],
  );
  assert.equal(result.sourceAiMedium.transactions, 1);
  assert.equal(result.knownProviderLabelsTotal.transactions, 0);
  assert.equal(result.providers[0].provider, 'Unmapped AI source');
  assert.ok(!JSON.stringify(result).includes('unreviewed.example'));
});

test('rejects pagination, thresholds, missing metadata and invalid report dimensions', () => {
  for (const mutate of [
    (x) => {
      x.pageInfo.hasMore = true;
    },
    (x) => {
      x.pageInfo.offset = 10;
    },
    (x) => {
      x.totalRowCount++;
    },
    (x) => {
      x.reportMetadata.subjectToThresholding = true;
    },
    (x) => {
      x.reportMetadata.sampling = [{}];
    },
    (x) => {
      x.reportMetadata.restrictedMetrics = ['purchaseRevenue'];
    },
    (x) => {
      delete x.reportMetadata;
    },
    (x) => {
      x.diagnosticCoverage.complete = false;
    },
    (x) => {
      x.request.dimensions.push('date');
    },
    (x) => {
      x.request.channel = 'organic_search';
    },
  ]) {
    const source = report('source_medium', [
      row('chatgpt.com / ai-assistant', 1),
    ]);
    mutate(source);
    assert.throws(() =>
      summarizeAiAcquisition(source, report('channel_group', [])),
    );
  }
});

test('channel group may omit diagnostic coverage but explicit gaps fail', () => {
  const sources = report('source_medium', []);
  const channels = report('channel_group', []);
  delete channels.diagnosticCoverage;
  assert.equal(
    summarizeAiAcquisition(sources, channels).allSourceTotals.sessions,
    0,
  );
  channels.diagnosticCoverage = { complete: false, limitedData: true };
  assert.throws(() => summarizeAiAcquisition(sources, channels), /Incomplete/);
});

test('requires matching GA property, date, time zone and currency', () => {
  const source = report('source_medium', []);
  for (const mutate of [
    (x) => {
      x.source.propertyId = 'properties/321';
    },
    (x) => {
      x.request.resolvedDateRange.endDate = '2026-01-29';
    },
    (x) => {
      x.request.propertyTimeZone = 'UTC';
    },
    (x) => {
      x.request.currencyCode = 'USD';
    },
  ]) {
    const channels = report('channel_group', []);
    mutate(channels);
    assert.throws(
      () => summarizeAiAcquisition(source, channels),
      /matching property/,
    );
  }
});

test('rejects duplicate rows and invalid metrics instead of summing twice', () => {
  const a = row('chatgpt.com / ai-assistant', 2);
  assert.throws(() => summarize([a, { ...a }], []), /duplicate/);
  for (const value of [undefined, '2', NaN, -1, 0.1, Infinity]) {
    assert.throws(
      () => summarize([{ ...a, sessions: value }], []),
      /Invalid aggregate/,
    );
  }
});

test('absent channel, reported discrepancies and signed revenue are not backfilled', () => {
  const result = summarize(
    [
      row('chatgpt.com / ai-assistant', 3, 2, 0, 0.1),
      row('claude.ai / ai-assistant', 1, 1, 0, 0.2),
      row('perplexity.ai / referral', 1, 0, 0, -0.3),
    ],
    [],
  );
  assert.equal(result.defaultAiChannelPresent, false);
  assert.equal(result.defaultAiChannel.sessions, 0);
  assert.equal(result.channelMinusAiMedium.sessions, -4);
  assert.equal(result.channelMinusAiMedium.purchaseRevenue, -0.3);
  assert.equal(result.allChannelMinusSource.purchaseRevenue, 0);
  assert.equal(result.knownProviderLabelsTotal.transactions, 0);
});

test('rejects malformed or coerced report identity and invalid calendars', () => {
  for (const mutate of [
    (x) => {
      x.source.propertyId = ['properties/123'];
    },
    (x) => {
      x.request.currencyCode = ['EUR'];
    },
    (x) => {
      x.request.resolvedDateRange.startDate = ['2026-01-01'];
    },
    (x) => {
      x.request.resolvedDateRange.endDate = '2026-02-29';
    },
    (x) => {
      x.request.propertyTimeZone =
        'https://example.invalid/?prompt=PRIVATE_SENTINEL';
    },
    (x) => {
      x.request.metrics = x.request.metrics.join(',');
    },
    (x) => {
      x.request.dimensions = { length: 1, 0: x.request.dimensions[0] };
    },
  ]) {
    const source = report('source_medium', []);
    const channels = report('channel_group', []);
    mutate(source);
    mutate(channels);
    assert.throws(() => summarizeAiAcquisition(source, channels));
  }
  const sources = report('source_medium', []);
  const channels = report('channel_group', []);
  for (const x of [sources, channels]) {
    x.request.resolvedDateRange = {
      startDate: '2024-02-29',
      endDate: '2024-03-01',
    };
    x.request.propertyTimeZone = 'UTC';
  }
  assert.equal(
    summarizeAiAcquisition(sources, channels).period.startDate,
    '2024-02-29',
  );
});

test('rejects count and monetary overflow in totals and discrepancies', () => {
  assert.throws(
    () =>
      summarize(
        [
          row('chatgpt / referral', Number.MAX_SAFE_INTEGER),
          row('claude / referral', 2),
        ],
        [],
      ),
    /Aggregate total overflow/,
  );
  assert.throws(
    () =>
      summarize(
        [
          row('chatgpt / referral', 1, 0, 0, Number.MAX_VALUE),
          row('claude / referral', 1, 0, 0, Number.MAX_VALUE),
        ],
        [],
      ),
    /Aggregate total overflow/,
  );
  assert.throws(
    () =>
      summarize(
        [row('chatgpt / ai-assistant', 1, 0, 0, -Number.MAX_VALUE)],
        [channel('AI Assistant', 1, 0, 0, Number.MAX_VALUE)],
      ),
    /Aggregate difference overflow/,
  );
});

test('CLI rejects a private sentinel in malformed metadata without outputting it', () => {
  const dir = mkdtempSync(join(tmpdir(), 'ai-acquisition-test-'));
  try {
    const files = ['source_medium', 'channel_group'].map((breakdown) => {
      const fixture = report(breakdown, []);
      fixture.request.propertyTimeZone =
        'https://example.invalid/?prompt=PRIVATE_SENTINEL';
      const file = join(dir, breakdown + '.json');
      writeFileSync(file, JSON.stringify(fixture));
      return file;
    });
    const result = spawnSync(
      process.execPath,
      [
        fileURLToPath(
          new URL('./ai-assistant-acquisition.mjs', import.meta.url),
        ),
        ...files,
      ],
      { encoding: 'utf8' },
    );
    assert.equal(result.status, 1);
    assert.equal(result.stdout, '');
    assert.match(result.stderr, /Missing GA4 reporting period/);
    assert.ok(!result.stderr.includes('PRIVATE_SENTINEL'));
    assert.ok(!result.stderr.includes(dir));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
