# Demo-to-purchase journey reporting

This optional, read-only reporting helper measures observed paths, including skipped and
revisited stages, without editing the website, GA4 tags, or billing service. It does not
create a BigQuery link, send analytics events, or reconcile revenue with Stripe.

## Stage contract

| Stage | Event | Interpretation |
| --- | --- | --- |
| Demo | `page_view` on `rv-grid.com/demo[/...]`, dedicated production demo/showcase hosts, or `pro.rv-grid.com/demos[/...]` | Exposure, not proof of interaction |
| Pricing | `page_view` on marketing `/pricing` | Pricing exposure |
| Trial | `page_view` on marketing `/trial` | Trial page exposure, not installation |
| Checkout | `begin_checkout` on marketing production hosts | Checkout start, not payment |
| Purchase | `purchase` with an observed transaction ID | GA purchase event, not independently reconciled Stripe revenue |

Canonical paths strip trailing slashes and `.html`; the extraction filters the known web
stream; it accepts Checkout only on the canonical marketing hostnames. Purchase accepts
known production hosts or an omitted location (server-side Measurement Protocol);
explicit unrelated, preview, or unparseable nonempty locations are excluded. `buy_click` repeats the checkout
signal for legacy reporting, so it is not counted. `feature_interest`, `demo_trial_click`,
`trial_install_click`, `trial_starter_click` and registry events are not additional visits or
verified installations. Report click engagement separately. Do not mix the legacy Ads lead
event into this journey.

## Run locally with an existing authorized GA4 export

1. In GA4 Admin, verify whether a BigQuery daily export for property 450174596 already exists.
   Do not assume it is linked or contains history. If no export exists, use the GA4 Explore
   alternative below, and decide separately whether to enable future export and its costs.
2. Decide the purchase reporting period and elapsed lookback window (30 days by default).
   The scan must begin at least 31 calendar days before the period start for a 30-day window.
   Use completed daily tables through the last finalized day in the property's Europe/Tallinn
   timezone. For example, an analysis of November 25–December 22, 2026 scans October 25–
   December 22, 2026, and the 30-day entry cohort is unavailable because none of those
   entries has sufficiently mature follow-up. For both recent purchases and earlier mature
   entries, analyze September 23–December 22 with scan August 23–December 22 instead.
3. Review [events.sql](events.sql). Replace `YOUR_BIGQUERY_PROJECT` only with the approved
   export project; bind `scan_from` and `scan_through` as DATE parameters, `stream_id` as
   STRING (`8473107834` for the verified web stream, recheck if configuration changes), and
   `analysis_salt` as a fresh private random STRING at least 32 characters long.
   Keep the salt out of repositories, shell history, screenshots, and reports. The script
   checks daily table presence, but you must independently confirm export completeness.
   Dry-run the SELECT and apply a query byte/cost cap before any actual query.
4. With authorized read-only access, retrieve **all** rows of the final SELECT as newline-delimited
   JSON in the controlled analytics environment. Verify the exported row count against the
   query result count (do not use a sample or a truncated console download). This query
   returns stage labels and salted pseudonyms, never full URLs, queries, raw browser IDs,
   raw session IDs, or raw transaction IDs. Treat pseudonymous event rows as restricted
   analytics data. Do not commit, upload, or share the raw result. Delete it and the salt
   per the approved retention policy when analysis is complete.
5. Run the dependency-free Node script on that file. Pass the purchase period, scan bounds,
   and optional elapsed window in days (1–90). Its output contains only counts and stage names.

```sh
node --test scripts/analytics/commerce-funnel/journey.test.mjs
node scripts/analytics/commerce-funnel/journey.mjs events.jsonl \
  2026-09-23 2026-12-22 2026-08-23 2026-12-22 30
```

Use a recent finalized cutoff. For a thirty-day window and a December 22 cutoff, the entry
cohort ends November 21 (conservative one-day timezone buffer), while purchase paths include
purchases through December 22. If every entry is immature, its cohort end is `null`.

## Interpret the aggregate JSON

- `coverage`: event rows in the purchase period by stage, explicit `analytics_storage=Yes`,
  rows with a linked browser, and linked rows missing a session. These are row counts, not
  unique users or conversions. Unknown/denied consent is retained only as aggregate coverage;
  no identity is hashed or linked.
- `cohort`: one observed browser pseudonym per mature entry interval. The first qualifying
  event within that interval anchors the path, not necessarily its first-ever interaction.
  Follow the observed GA receipt-time chronology until its first identified purchase
  or window end. A date-qualified entry whose receipt timestamp does not leave a
  full elapsed window before the conservative UTC cutoff is excluded and counted in
  `immatureReceiptBrowsers`. `byEntry`
  reports distinct browser counts and converted counts: divide only within the same entry
  group and time window. For a combined observed-prospect rate, use prospectConverted /
  prospectBrowsers, which excludes entries tied with or beginning at a purchase.
  A purchase-only entry may have prior visits outside the entry interval.
- `transactions.paths`: count unique identified GA transactions within the purchase period.
  Look back by elapsed time on the same browser, stopping at an earlier observed purchase.
  A transaction is counted once, at its earliest eligible observed event in the scan.
  Multiple distinct transactions tied at the same timestamp are separate, with no fabricated order.
  Conflicting linked browser IDs are excluded and counted in `quality`.
  A purchase with no browser or transaction identity is not represented in these path totals.
- `transactions.sameSessionPaths`: the same purchase count restricted to strictly earlier
  stages with the same known browser/session pseudonym. Transactions without a usable
  session are separately counted in `noSession`. This is not a lifetime/cross-device path.
- `[pricing+trial]` groups simultaneous distinct stages without inventing their order.
  Identical adjacent stages collapse, but revisits and backtracking remain. Stages at a
  purchase's exact timestamp are excluded from its prior path and flagged separately.
  `demo > checkout > purchase` preserves the skipped Pricing/Trial steps; it does not
  manufacture missing events. `no observed prior touch > purchase` means nothing linked
  inside the lookback interval, not necessarily a direct acquisition channel.
- `quality`: linked purchase rows missing a transaction ID, excluded conflicting transaction
  IDs with records in the purchase period, and duplicate eligible rows in that period.
  Missing consent/identity is not replaced with guessed identifiers.

Example (synthetic): if three observed browsers follow `demo > checkout > purchase`,
`pricing > trial`, and `purchase`, there are two converted browsers out of three observed
entries, but the useful per-entry denominators are Demo 1/1 and Pricing 0/1. A purchase-only
entry is a separate category, not evidence that a visitor skipped the entire site.

GA4's exported `event_timestamp` is receipt time, not necessarily device occurrence
time. Upload delays can reorder events and the property-local `event_date` may differ
from the receipt-time date. The tool measures receipt-time paths, not guaranteed
actual interaction order. Use this limitation when interpreting inferred paths and
mature cohorts; late arrivals beyond finalized coverage are not measured.

Purchases may be missed because of denied or unknown analytics storage, absent or expired
attribution references, ad blocking, cross-device use, or missing GA events. Matching
browser identities across subdomains is possible only when GA records the same identity.
Measurement Protocol session joins require specific IDs and a limited time window. GA4
reports can use modeling or different reporting identity; their counts need not equal
raw export results. A single `purchase` event is not proof of receipt, refund status, or
causation. Reconcile exact transaction IDs with Stripe and the billing outbox separately.

## When only aggregate reports or GA4 Explore are available

Use the exact home `/demo/`, `/pricing`, and `/trial` page user counts separately from
`begin_checkout` and `purchase` event users. Do not sum users across demo pages or divide
unrelated stage totals to claim a conversion rate.

In GA4 Explore, make separate two-step indirect-followed-by funnels with 30-day time limits,
using the stage conditions above. For example, Demo then Checkout admits skipped Pricing
and Trial. Checkout then Purchase is a different cohort. Aggregate query reports cannot
tell whether any of these users are the same. A standard open multi-step funnel allows entry
at multiple points but still excludes users who skip required steps after entering.
Pairwise reports overlap and are not additive. The raw journey analyzer is preferable
when authorized event export exists.

Official references: [GA4 funnel exploration](https://support.google.com/analytics/answer/9327974),
[BigQuery export schema](https://support.google.com/analytics/answer/7029846), and
[Measurement Protocol](https://developers.google.com/analytics/devguides/collection/protocol/ga4).

## Verification boundaries

`journey.test.mjs` uses synthetic events and independently expected counts for complete,
skipped, repeated, backtracking and simultaneous paths, mature cohort cutoff, separate
session views, prior purchase boundaries, deduplication, conflict/consent handling and
invalid data. The SQL is a deployment template; it must be validated against the actual
authorized BigQuery export before use. Tests do not claim to measure current visitors.
