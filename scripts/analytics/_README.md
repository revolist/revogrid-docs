# Feature interest and purchase attribution

This measures consented visitors on rv-grid.com and its public demos. It does not add telemetry to customer installations.

## Reporting contract

- `interest_screen_view`: one view for each page visit; exposure, not proof of feature usage.
- `feature_interest`: `preview`, `explore`, `interact`, or `trial`. Count unique users at each stage; do not sum stages into an interest score.
- `checkout_start` is an application dataLayer event. GTM sends one `begin_checkout` and one `buy_click` from it. Neither is a purchase.
- `purchase` is sent only from the signed Stripe webhook through a persistent outbox, using the Checkout Session ID as `transaction_id`.

Use `interest_category` to separate `product`, `grid_feature`, general `grid` screens, and `unmapped` previews. Use `product_id` for Gantt, Pivot, Scheduler, Kanban, Charts and RevoGrid; use `feature_group` and canonical `feature_id` for individual capabilities. `screen_id` and `screen_type` locate the interaction. `source_page` is the page where the event occurred.

Grid event listeners record column expansion/collapse, column reordering, row reordering, editing, filtering and sorting after a recent user input inside that grid. Master-detail toggles and owned demo control clicks use `action_status=requested`; cancelable requests are not described as successful mutations. Other supported after-events use `completed`. Each action/feature emits once per page visit to avoid measuring repeated clicking as greater demand.

The purchase context contains the most recently explored product/feature. This is an observed touchpoint, not evidence that the feature caused the purchase. Campaign attribution comes from GA4's client/session join. Safe first-session landing path, campaign taxonomy and referrer domain are retained as separate purchase parameters for inspection. No raw query strings, row/cell values, names, emails or searches are collected.

Recommended GA4 explorations:

1. Interest table: rows `product_id`, `feature_group`, `feature_id`; columns `interest_stage`; metric Total users; filter the two interest events. Compare `interact` users with exposed users for the same feature and period. Generic product views are not a denominator for a grid feature's conversion rate.
2. Journey: screen view → preview/explore → interact → trial → begin_checkout → purchase. Use ordered user/session segments; a flat event-count ratio is not a funnel.
3. Purchase acquisition: Transaction ID, Session source/medium, first user source/medium, `landing_page`, `source_page`, product/feature, `attribution_status`, purchase revenue. An absent feature is a real coverage/consent gap, not a zero-interest feature.

Register EVENT custom dimensions: `product_id`, `feature_group`, `interest_category`, `interest_stage`, `screen_id`, `screen_type`, `action_status`, `attribution_status`, `landing_page`, `acquisition_source`, `acquisition_medium`, `acquisition_campaign`, `referrer_domain`. Reuse existing `feature_id`, `action_id`, `source_page` and `plan`. Do not register client IDs, session IDs or transaction IDs as custom dimensions. Keep page views and feature interactions as regular events; purchase remains a key event.

## Ordered rollout

1. Deploy billing service migration V7 and backend changes. The service waits for Flyway completion. Confirm the new CORS endpoint at `https://pro.rv-grid.com/account/analytics/checkout` and configured GA4 measurement ID/API secret without logging the secret.
2. Preserve every current Stripe webhook event and add `checkout.session.async_payment_succeeded` to the existing endpoint.
3. Deploy the site changes. Known Stripe anchors are decorated before activation, including copy/new-tab paths. Missing attribution service falls back to the real GA client/session IDs; checkout never waits on it. Consent withdrawal removes references from current anchors.
4. Import `gtm-purchase-interest-import.json` using Merge / Overwrite conflicting entities. The import pauses the legacy feature tag and the Ads conversion that incorrectly fired on a checkout click, replaces the two checkout tags' triggers, and adds canonical interest events. It does not create an Ads purchase conversion; verify/import the GA4 purchase conversion in Ads separately before relying on bidding.
5. Preview new site events before publishing GTM. Confirm one begin_checkout per activation and correct Lite/Advanced IDs regardless of link text and page. Register the custom definitions and verify DebugView, then processed reports after the normal GA4 delay.

## React chart comparison article

For the Pivot Charts example, filter GA4 sessions to landing page `/blog/best-react-chart-library` and session source/medium `google / organic`. Use the same date range and consent coverage for both rates.

- **Example interaction rate** — sessions with `demo_action` for `demo_id=react-article-pivot-charts` divided by article landing sessions. Drilling, changing the period, or exporting chart data qualifies. Following the jump link alone does not.
- **Interaction to setup rate** — sessions with that interaction followed in the same session by `demo_implementation_open` with `action_id=open_react_setup` for the same demo ID, divided by interacting sessions. Setup events sent before the source disclosure was added have no action ID. Use an ordered session segment to require an interaction before the setup click.
- **Source and trial interest** — use `demo_implementation_open` with `action_id=view_react_source` for source opens and `demo_trial_click` with `action_id=try_pivot_charts` for clicks to the trial page.

## Limits and gap checks

Google requires Measurement Protocol session joins within 24 hours of session start; retries preserve the actual payment timestamp and stop at 72 hours. Older sessions are explicitly flagged `session_window_expired`. A 204 response confirms transport only, not GA4 ingestion. Blocked analytics, denied consent, copied undecorated links, cross-device purchases and existing Stripe links shared outside the site cannot be retroactively attributed. Historical unreferenced payments are not backfilled as invented users or given fabricated sources.

The billing outbox exposes `pending`, `sending`, `sent`, `unattributed`, and `expired` states. Reconcile paid Stripe Checkout Session IDs with the outbox and GA4 transaction IDs. Track pending age, expired deliveries and the share of unattributed checkouts. `unmapped` interest events expose taxonomy gaps. Add explicit mappings and source-verified demo events as new screens/capabilities are released.

Attribution references expire after 30 days; terminal outbox records are retained for 90 days. The captured landing/campaign context and last feature are scoped to the current browser tab's sessionStorage; this does not claim cross-device or lifetime first-touch tracking.

## Gantt hub link clicks

The public `/gantt` hub emits `gantt_hub_link_click` after a consented link activation. The event includes `source_page`, `destination_page` and `link_section`. The section is the label of the link group or placement. The destination contains the public path and, for another host, its hostname. The hosted Gantt showcase retains its validated example selector. Other queries and fragments are omitted.

Import `gtm-gantt-hub-import.json` into the rv-grid.com GTM workspace using **Merge**. In GTM Preview, accept analytics cookies on `/gantt`, follow a resource link and check that **GA4 - Gantt hub link click** fires once with all three parameters. Confirm the event in GA4 DebugView before publishing the container. Register event-scoped dimensions for `destination_page` and `link_section`. Reuse `source_page` if it is already registered.

In GA4 Explore, filter Event name to `gantt_hub_link_click` and Source page to `/gantt`. Use Link section and Destination page as rows, and Event count and Total users as values. To compare destinations across placements, use Destination page alone. Tracking begins once the site and tag are live.

### Excel landing-page CTA measurement

The primary hero and footer links to `/demo/excel`, hero link to `/trial`, and
footer documentation link on `/excel-data-grid` use the existing consent-gated
`feature_interest` event with `feature_id=excel-import-export` and a stable
`action_id`:

| Evaluation action | Placement and destination |
| --- | --- |
| `excel_hero_workbook` | Hero → workbook demo |
| `excel_hero_trial` | Hero → free trial |
| `excel_footer_workbook` | Footer → workbook demo |
| `excel_footer_documentation` | Footer → formula documentation |

The event records an activation request, not an arrival, an edit, an install,
or a purchase. It fires at most once per action per page visit; it does not
collect raw URLs, spreadsheet contents, or query strings, and does not change
existing last-interest attribution. The existing GA4 Product and feature
interest GTM tag already forwards `action_id`, `source_page`, `feature_id`,
`interest_stage`, and `action_status`; no extra GTM tag or definition is needed
if that container and its custom definitions are live. Verify DebugView and
processed reports after site deployment.

To assess the CTA in GA4 Explore, count unique consented users for each action
above and divide by unique `interest_screen_view` users with Source page
`/excel-data-grid` over the same dates. Do not sum hero and footer user counts:
the same person may activate both. For downstream engagement, use a closed
funnel from the Excel page to the exact action and then `page_view` at the
intended destination. Measure the workbook-to-trial, trial install click, and
checkout/purchase steps separately; a page view or a registry request alone is
not a purchase or a verified installation. Segment by initial acquisition
channel/device if sample sizes permit. Exclude rollout days; use matched
complete weeks, a minimum 28-day observation window, and report sample sizes
and uncertainty rather than attributing any change in sales to a CTA.

## Trial link attribution

Each consented activation of a link to the trial page from another page sends
`demo_trial_click` before navigation. Count `eventCount` for clicks and
`totalUsers` for distinct visitors. Group by `customEvent:demo_id` and
`customEvent:source_page` in Growth MCP. The deployed tag reads the current
path when the event fires. A historical source of `/trial` is ambiguous.

The event now covers links outside demos and repeat activations. Exclude
`demo_id=no_demo` for demo-only reports. Keep missing IDs separate. The
planning workspace uses the same ID on `/demo/` and `/demo/planning`.
Feature interest and comparison clicks can describe the same activation,
so avoid adding their counts to trial clicks.
