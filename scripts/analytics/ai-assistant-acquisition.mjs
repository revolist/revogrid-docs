import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

// A conservative reporting taxonomy, not a GA4 channel configuration.
// Assistant-specific hosts and explicit source labels only. No substring or
// organization-domain inference (google.com, microsoft.com, openai.com, etc.).
const providers = {
  ChatGPT: ['chatgpt.com', 'chat.openai.com', 'chatgpt'],
  Claude: ['claude.ai', 'claude'],
  Perplexity: ['perplexity.ai', 'perplexity'],
  Gemini: ['gemini.google.com', 'gemini'],
  Copilot: ['copilot.microsoft.com', 'copilot'],
  Grok: ['grok.com', 'grok'],
  DeepSeek: ['chat.deepseek.com', 'deepseek'],
  'Meta AI': ['meta.ai', 'www.meta.ai', 'l.meta.ai', 'meta-ai'],
  Doubao: ['doubao.com', 'www.doubao.com', 'doubao'],
  'Duck.ai': ['duck.ai'],
  Yuanbao: ['yuanbao.tencent.com', 'yuanbao'],
  Qianwen: ['qianwen.com', 'www.qianwen.com', 'qianwen'],
};
const sourceLabels = new Map(
  Object.entries(providers).flatMap(([provider, labels]) =>
    labels.map((label) => [label, provider]),
  ),
);
const keys = ['sessions', 'engagedSessions', 'transactions', 'purchaseRevenue'];
class ReportError extends Error {}

function validMetric(key, value) {
  return (
    typeof value === 'number' &&
    Number.isFinite(value) &&
    (key === 'purchaseRevenue' || (Number.isSafeInteger(value) && value >= 0))
  );
}

function validDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value))
    return false;
  const date = new Date(value);
  return (
    Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
  );
}

function validTimeZone(value) {
  if (typeof value !== 'string' || !value) return false;
  try {
    new Intl.DateTimeFormat('en', { timeZone: value });
    return true;
  } catch {
    return false;
  }
}

const zero = () => Object.fromEntries(keys.map((key) => [key, 0]));
const add = (target, metrics) => {
  for (const key of keys) {
    const total = target[key] + metrics[key];
    if (!validMetric(key, total))
      throw new ReportError('Aggregate total overflow');
    target[key] = total;
  }
  return target;
};

function reportMetrics(row) {
  const values = {};
  for (const key of keys) {
    const value = row?.[key];
    if (!validMetric(key, value)) {
      throw new ReportError('Invalid aggregate metrics');
    }
    values[key] = value;
  }
  return values;
}

function readReport(report, breakdown, dimension) {
  const {
    request,
    reportMetadata,
    pageInfo,
    diagnosticCoverage,
    rows,
    source,
  } = report ?? {};
  if (
    report?.status !== 'ok' ||
    source?.provider !== 'google_analytics' ||
    typeof source.propertyId !== 'string' ||
    !/^properties\/\d+$/.test(source.propertyId) ||
    request?.reportKind !== 'traffic_acquisition' ||
    request?.breakdown !== breakdown ||
    request?.channel !== 'all' ||
    request?.flags?.includeDate !== false ||
    !Array.isArray(request?.dimensions) ||
    request.dimensions.length !== 1 ||
    request.dimensions[0] !== dimension ||
    !Array.isArray(rows) ||
    !Array.isArray(request.metrics) ||
    !keys.every((key) => request.metrics.includes(key))
  ) {
    throw new ReportError('Expected all-channel GA4 traffic acquisition JSON');
  }
  if (
    pageInfo?.offset !== 0 ||
    pageInfo.hasMore !== false ||
    report.rowCount !== rows.length ||
    report.totalRowCount !== rows.length ||
    // OpenSEO returns the additional diagnostic coverage envelope on
    // source_medium reports, but not on channel_group reports.
    ((breakdown === 'source_medium' || diagnosticCoverage !== undefined) &&
      (diagnosticCoverage?.complete !== true ||
        diagnosticCoverage.limitedData !== false)) ||
    reportMetadata?.hasLimitedData !== false ||
    reportMetadata.subjectToThresholding !== false ||
    reportMetadata.dataLossFromOtherRow !== false ||
    !Array.isArray(reportMetadata.sampling) ||
    reportMetadata.sampling.length ||
    !Array.isArray(reportMetadata.restrictedMetrics) ||
    reportMetadata.restrictedMetrics.length
  ) {
    throw new ReportError(
      'Incomplete or limited report; obtain a complete export',
    );
  }
  const { startDate, endDate } = request.resolvedDateRange ?? {};
  if (
    !validDate(startDate) ||
    !validDate(endDate) ||
    startDate > endDate ||
    !validTimeZone(request.propertyTimeZone) ||
    typeof request.currencyCode !== 'string' ||
    !/^[A-Z]{3}$/.test(request.currencyCode)
  ) {
    throw new ReportError(
      'Missing GA4 reporting period, time zone or currency',
    );
  }
  const seen = new Set();
  for (const row of rows) {
    const label = row?.[dimension];
    if (typeof label !== 'string' || seen.has(label)) {
      throw new ReportError('Invalid or duplicate aggregate row');
    }
    seen.add(label);
    reportMetrics(row);
  }
  return {
    period: {
      propertyId: source.propertyId,
      startDate,
      endDate,
      timeZone: request.propertyTimeZone,
      currency: request.currencyCode,
    },
    rows,
  };
}

function classify(sourceMedium) {
  const separator = sourceMedium.lastIndexOf(' / ');
  const source = (
    separator < 0 ? sourceMedium : sourceMedium.slice(0, separator)
  )
    .trim()
    .toLowerCase();
  const medium =
    separator < 0
      ? undefined
      : sourceMedium
          .slice(separator + 3)
          .trim()
          .toLowerCase();
  const provider = sourceLabels.get(source);
  if (medium === 'ai-assistant') {
    return { kind: 'aiMedium', provider: provider ?? 'Unmapped AI source' };
  }
  if (provider) return { kind: 'otherMedium', provider };
  if (source === '(direct)' && ['(none)', '(not set)'].includes(medium))
    return { kind: 'direct' };
  if (
    !source ||
    ['(not set)', '(unassigned imported)', '(other)', '(unassigned)'].includes(
      source,
    )
  ) {
    return { kind: 'unknown' };
  }
  return { kind: 'other' };
}

const difference = (first, second) =>
  Object.fromEntries(
    keys.map((key) => {
      // Remove only floating-point accumulation noise, never currency convert.
      const delta =
        key === 'purchaseRevenue'
          ? Number((first[key] - second[key]).toFixed(6))
          : first[key] - second[key];
      if (!Number.isFinite(delta))
        throw new ReportError('Aggregate difference overflow');
      return [key, delta === 0 ? 0 : delta];
    }),
  );

/**
 * Summarizes already-aggregated OpenSEO GA4 reports. No new tracking, device
 * identity, event submission, transaction-ID join, or user-level inference.
 */
export function summarizeAiAcquisition(sourceReport, channelReport) {
  const source = readReport(
    sourceReport,
    'source_medium',
    'sessionSourceMedium',
  );
  const channels = readReport(
    channelReport,
    'channel_group',
    'sessionDefaultChannelGroup',
  );
  if (JSON.stringify(source.period) !== JSON.stringify(channels.period)) {
    throw new ReportError(
      'Reports must have matching property, period and currency',
    );
  }

  const sourceTotals = zero();
  const channelTotals = zero();
  const defaultAiChannel = zero();
  let defaultAiChannelPresent = false;
  const aiMedium = zero();
  const knownSourceOtherMedium = zero();
  const recognizedAiMedium = zero();
  const direct = zero();
  const unknown = zero();
  const other = zero();
  const perProvider = new Map();

  for (const row of channels.rows) {
    const metrics = reportMetrics(row);
    add(channelTotals, metrics);
    if (row.sessionDefaultChannelGroup === 'AI Assistant') {
      defaultAiChannelPresent = true;
      add(defaultAiChannel, metrics);
    }
  }

  for (const row of source.rows) {
    const metrics = reportMetrics(row);
    add(sourceTotals, metrics);
    const { kind, provider } = classify(row.sessionSourceMedium);
    if (provider) {
      if (!perProvider.has(provider)) {
        perProvider.set(provider, {
          provider,
          aiMedium: zero(),
          otherMedium: zero(),
        });
      }
      add(perProvider.get(provider)[kind], metrics);
      if (kind === 'aiMedium') {
        add(aiMedium, metrics);
        if (provider !== 'Unmapped AI source') add(recognizedAiMedium, metrics);
      } else {
        add(knownSourceOtherMedium, metrics);
      }
    } else {
      add({ direct, unknown, other }[kind], metrics);
    }
  }

  const providerRows = [...perProvider.values()]
    .map((row) => ({
      ...row,
      combinedLabels: add(add(zero(), row.aiMedium), row.otherMedium),
    }))
    .sort(
      (a, b) =>
        b.combinedLabels.sessions - a.combinedLabels.sessions ||
        a.provider.localeCompare(b.provider),
    );
  return {
    period: source.period,
    defaultAiChannelPresent,
    defaultAiChannel,
    sourceAiMedium: aiMedium,
    knownSourceOtherMedium,
    // These are observed provider labels, not a verified recommendation count.
    knownProviderLabelsTotal: add(
      add(zero(), recognizedAiMedium),
      knownSourceOtherMedium,
    ),
    providers: providerRows,
    direct,
    unknown,
    other,
    allSourceTotals: sourceTotals,
    allChannelTotals: channelTotals,
    // Report discrepancies as a diagnostic, not as additional conversions.
    // The GA channel rule precedence can differ from an exact medium label.
    channelMinusAiMedium: difference(defaultAiChannel, aiMedium),
    allChannelMinusSource: difference(channelTotals, sourceTotals),
  };
}

if (
  process.argv[1] &&
  import.meta.url === pathToFileURL(process.argv[1]).href
) {
  try {
    if (process.argv.length !== 4)
      throw new ReportError(
        'Usage: node ai-assistant-acquisition.mjs source-medium.json channel-group.json',
      );
    const [sourcePath, channelPath] = process.argv.slice(2);
    const load = (path) => JSON.parse(readFileSync(path, 'utf8'));
    console.log(
      JSON.stringify(
        summarizeAiAcquisition(load(sourcePath), load(channelPath)),
        null,
        2,
      ),
    );
  } catch (error) {
    // Do not echo arbitrary report values or input file paths.
    console.error(
      error instanceof SyntaxError
        ? 'Invalid JSON export'
        : error.code
          ? 'Could not read export'
          : error instanceof ReportError
            ? error.message
            : 'Invalid report export',
    );
    process.exitCode = 1;
  }
}
