import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const STAGES = ['demo', 'pricing', 'trial', 'checkout', 'purchase'];
const DAY_US = 86_400_000_000;
const digest = /^[A-Fa-f0-9]{64}$/;

function date(value) {
  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
    !Number.isFinite(Date.parse(value)) ||
    new Date(value).toISOString().slice(0, 10) !== value
  ) {
    throw new Error('Expected ISO calendar date (YYYY-MM-DD)');
  }
  return value;
}

function addDays(value, days) {
  return new Date(Date.parse(date(value)) + days * 86_400_000)
    .toISOString()
    .slice(0, 10);
}

function key(value) {
  if (value == null || value === '') return null;
  if (typeof value !== 'string' || !digest.test(value)) {
    throw new Error('Expected a pseudonymous SHA-256 digest, not a raw ID');
  }
  return value.toLowerCase();
}

function normalized(row) {
  if (row === null || typeof row !== 'object' || Array.isArray(row)) {
    throw new Error('Expected an event row object');
  }
  const stage = row.stage;
  if (!STAGES.includes(stage)) throw new Error('Unexpected funnel stage');
  const timestamp = Number(row.event_timestamp);
  if (
    !['string', 'number'].includes(typeof row.event_timestamp) ||
    (typeof row.event_timestamp === 'string' && !/^[1-9]\d*$/.test(row.event_timestamp)) ||
    !Number.isSafeInteger(timestamp) ||
    timestamp <= 0 || timestamp > Number.MAX_SAFE_INTEGER - 90 * DAY_US
  ) {
    throw new Error('Expected positive event_timestamp in integer microseconds');
  }
  const consent = ['Yes', 'No'].includes(row.analytics_storage)
    ? row.analytics_storage
    : 'Unset';
  const eventDate = date(row.event_date);
  // Never attempt identity linkage for denied/unknown consent.
  return {
    stage,
    timestamp,
    eventDate,
    consent,
    browser: consent === 'Yes' ? key(row.browser_key) : null,
    session: consent === 'Yes' ? key(row.session_key) : null,
    transaction:
      consent === 'Yes' && stage === 'purchase'
        ? key(row.transaction_key)
        : null,
  };
}

function groupBy(rows, getKey) {
  const map = new Map();
  for (const row of rows) {
    const k = getKey(row);
    if (!map.has(k)) map.set(k, []);
    map.get(k).push(row);
  }
  return map;
}

function tally(map, path) {
  map[path] = (map[path] || 0) + 1;
}

// Do not invent order among different stages with equal event timestamps.
// Repeated adjacent exposures collapse; genuine revisits/backtracking remain.
function pathOf(events) {
  const parts = [];
  for (const sameTime of groupBy(events, (row) => row.timestamp).values()) {
    const stages = STAGES.filter((stage) =>
      sameTime.some((row) => row.stage === stage),
    );
    const value = stages.length === 1 ? stages[0] : '[' + stages.join('+') + ']';
    if (parts.at(-1) !== value) parts.push(value);
  }
  return parts.join(' > ');
}

function purchasePaths(prior) {
  const path = pathOf(prior);
  return path ? path + ' > purchase' : 'no observed prior touch > purchase';
}

/**
 * Analyze a complete declared scan using finalized daily GA4 event rows.
 * Output contains aggregate counts and stage names only, never input IDs.
 * Window is elapsed days (24h each), independent of property-local date labels.
 */
export function analyzeJourney(rows, configuration) {
  const {
    start,
    end,
    scanFrom,
    scanThrough,
    days = 30,
  } = configuration;
  [start, end, scanFrom, scanThrough].forEach(date);
  if (
    start > end ||
    !Number.isInteger(days) ||
    days < 1 ||
    days > 90 ||
    scanFrom > addDays(start, -days - 1) ||
    scanThrough < end
  ) {
    throw new Error('Require a full lookback (one-day timezone buffer) and at least the purchase period');
  }
  const windowUs = days * DAY_US;
  const inPeriod = (row) => row.eventDate >= start && row.eventDate <= end;
  const latestMatureEntryDate = addDays(scanThrough, -days - 1);
  // A date-labelled mature entry may have been received late. The start
  // of the finalized cutoff day in UTC is conservative for Europe/Tallinn.
  const conservativeReceiptCutoff = Date.parse(scanThrough) * 1000;
  const entryEnd = latestMatureEntryDate < start
    ? null
    : latestMatureEntryDate < end ? latestMatureEntryDate : end;
  const inEntryPeriod = (row) => entryEnd !== null && row.eventDate >= start && row.eventDate <= entryEnd;
  const events = rows.map(normalized).sort((a, b) => a.timestamp - b.timestamp);
  if (events.some((row) => row.eventDate < scanFrom || row.eventDate > scanThrough)) {
    throw new Error('Input includes dates outside the declared scan');
  }
  const coverage = Object.fromEntries(
    STAGES.map((stage) => [
      stage,
      { rows: 0, explicitConsent: 0, linkedBrowser: 0, missingSession: 0 },
    ]),
  );
  for (const row of events.filter(inPeriod)) {
    const c = coverage[row.stage];
    c.rows++;
    if (row.consent === 'Yes') c.explicitConsent++;
    if (row.browser) {
      c.linkedBrowser++;
      if (!row.session) c.missingSession++;
    }
  }

  const eligible = events.filter((row) => row.browser);
  const transactions = groupBy(
    eligible.filter((row) => row.stage === 'purchase' && row.transaction),
    (row) => row.transaction,
  );
  const purchases = [];
  const quality = {
    linkedPurchaseRowsMissingTransaction: eligible.filter(
      (row) => inPeriod(row) && row.stage === 'purchase' && !row.transaction,
    ).length,
    conflictingTransactionIdsInPeriod: 0,
    duplicateRowsInPeriod: 0,
  };

  for (const records of transactions.values()) {
    const periodRecords = records.filter(inPeriod);
    if (new Set(records.map((row) => row.browser)).size > 1) {
      if (periodRecords.length) quality.conflictingTransactionIdsInPeriod++;
      continue;
    }
    const first = records[0];
    quality.duplicateRowsInPeriod += periodRecords.filter((row) => row !== first).length;
    // Identical purchase timestamp but inconsistent session linkage is unknown.
    const tied = records.filter((row) => row.timestamp === first.timestamp);
    const sessions = new Set(tied.map((row) => row.session));
    purchases.push({ ...first, session: sessions.size === 1 ? first.session : null });
  }

  const merged = [
    ...eligible.filter((row) => row.stage !== 'purchase'),
    ...purchases,
  ].sort((a, b) => a.timestamp - b.timestamp);
  const byBrowser = groupBy(merged, (row) => row.browser);
  const cohort = {
    start,
    end: entryEnd,
    browsers: 0,
    converted: 0,
    prospectBrowsers: 0,
    prospectConverted: 0,
    immatureReceiptBrowsers: 0,
    paths: {},
    byEntry: {},
  };
  const transactionReport = {
    uniqueLinkedPurchases: 0,
    paths: {},
    sameSessionPaths: {},
    noSession: 0,
    simultaneousOtherStage: 0,
  };

  for (const records of byBrowser.values()) {
    const first = records.find(inEntryPeriod);
    if (first && first.timestamp + windowUs > conservativeReceiptCutoff) {
      cohort.immatureReceiptBrowsers++;
    } else if (first) {
      const firstPurchase = records.find(
        (row) =>
          row.stage === 'purchase' &&
          row.timestamp >= first.timestamp &&
          row.timestamp <= first.timestamp + windowUs,
      );
      const until = firstPurchase?.timestamp ?? first.timestamp + windowUs;
      const journey = records.filter(
        (row) => row.timestamp >= first.timestamp && row.timestamp <= until,
      );
      const firstGroup = journey.filter(
        (row) => row.timestamp === first.timestamp,
      );
      const entry = pathOf(firstGroup);
      const prospect = !firstGroup.some((row) => row.stage === 'purchase');
      const entryCounts = (cohort.byEntry[entry] ??= { browsers: 0, converted: 0 });
      cohort.browsers++;
      entryCounts.browsers++;
      if (prospect) cohort.prospectBrowsers++;
      if (firstPurchase) {
        cohort.converted++;
        entryCounts.converted++;
        if (prospect) cohort.prospectConverted++;
      }
      tally(cohort.paths, pathOf(journey));
    }

    for (const purchase of records.filter((row) => row.stage === 'purchase' && inPeriod(row))) {
      transactionReport.uniqueLinkedPurchases++;
      const previousPurchase = records
        .filter((row) => row.stage === 'purchase' && row.timestamp < purchase.timestamp)
        .at(-1);
      const prior = records.filter(
        (row) =>
          row.stage !== 'purchase' &&
          row.timestamp < purchase.timestamp &&
          row.timestamp >= purchase.timestamp - windowUs &&
          (!previousPurchase || row.timestamp > previousPurchase.timestamp),
      );
      if (records.some((row) => row.stage !== 'purchase' && row.timestamp === purchase.timestamp)) {
        transactionReport.simultaneousOtherStage++;
      }
      tally(transactionReport.paths, purchasePaths(prior));
      if (purchase.session) {
        tally(
          transactionReport.sameSessionPaths,
          purchasePaths(prior.filter((row) => row.session === purchase.session)),
        );
      } else {
        transactionReport.noSession++;
      }
    }
  }

  return {
    definition: {
      start,
      end,
      scanFrom,
      scanThrough,
      days,
      identity: 'explicit-consent browser pseudonym; not a person',
      timestamps: 'GA4 receipt-time elapsed microseconds; simultaneous distinct stages grouped, not ordered',
    },
    coverage,
    quality,
    cohort,
    transactions: transactionReport,
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [file, start, end, scanFrom, scanThrough, days = '30'] =
    process.argv.slice(2);
  if (!file || !start || !end || !scanFrom || !scanThrough) {
    throw new Error('Usage: node journey.mjs events.jsonl START END SCAN_FROM SCAN_THROUGH [DAYS]');
  }
  const rows = readFileSync(file, 'utf8')
    .split(/\r?\n/)
    .filter((line) => line.trim())
    .map((line, index) => {
      try {
        return JSON.parse(line);
      } catch {
        throw new Error('Invalid JSON at nonempty input row ' + (index + 1));
      }
    });
  // Deliberately write only aggregated definitions/counts, never raw event rows.
  console.log(JSON.stringify(analyzeJourney(rows, { start, end, scanFrom, scanThrough, days: Number(days) }), null, 2));
}
