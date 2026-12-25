# AI assistant acquisition reporting

Use the existing GA4 website property and consented purchase integration. This is
an offline reporting utility, not a new tracker or a new Analytics channel.
It never requests data, sends events, changes GA4/GTM settings, or adds
telemetry to the grid packages.

## Monthly scorecard

1. Select the same property and a complete date range in its own time zone
   (for weekly reviews, use two matched 28-day periods ending after normal
   processing delay).
2. In GA4, use **Reports → Acquisition → Traffic acquisition**. The dimension is
   **Session default channel group**, not first-user or event-scoped channel.
   Read the **AI Assistant** row for sessions, engaged sessions, transactions
   and purchase revenue. Google's [default channel definitions](https://support.google.com/analytics/answer/9756891?hl=en)
   put Google AI Overviews and AI Mode under Organic Search, not AI Assistant.
3. Switch to **Session source / medium** for detailed source rows. Do not filter
   only `ai-assistant`: a provider can appear with `referral`, `organic` or
   a missing medium. These additional rows are **observed provider labels**,
   not automatically confirmed chatbot recommendations or GA4 AI-channel
   transactions.
4. Use the same date range, dimensions and currency in every comparison.
   Engage, trial and purchase have different definitions. Do not treat all
   key events as sales, sum active users across source rows, or divide
   transactions by sessions and describe that as a user conversion rate. GA4
   purchase revenue is measured in the report currency and is not Stripe
   settlement or net collected revenue.

### Reproduce the report from OpenSEO GA4 exports

Use the project's read-only `get_analytics_traffic_acquisition` action twice:
`breakdown: "source_medium"` and `breakdown: "channel_group"`, identical
explicit dates, all channels, offset 0, sufficient limit for all rows. Save
each returned structured JSON report privately, without its tool wrapper.
Keep the resulting scorecard private too: it includes the property ID and
business acquisition and revenue totals.
The command expects the complete OpenSEO export shape, not a CSV or native
Data API response. It rejects partial, sampled, thresholded, duplicate,
incompatible and currency-mismatched reports rather than inventing totals.
If a report is paginated, obtain a complete export before proceeding.

```sh
node scripts/analytics/ai-assistant-acquisition.mjs \
  /private/source-medium.json /private/channel-group.json
node --test scripts/analytics/ai-assistant-acquisition.test.mjs
```

- `defaultAiChannel` is the GA4 channel-group row.
- `sourceAiMedium` is the exact medium label across source rows, including
  `Unmapped AI source`; it is not another channel to add to the first.
- `knownSourceOtherMedium` is an explicit assistant-provider label with some
  other medium. `knownProviderLabelsTotal` is the named-provider subset across
  both medium categories, not a verified recommendation count.
- `providers` shows fixed labels and aggregate totals only. It intentionally
  does not print raw unknown source strings, referrer URLs, query strings,
  prompts, transaction IDs or user/session identities.
- `channelMinusAiMedium` and `allChannelMinusSource` preserve differences
  between the two independent GA4 aggregations. Do not force them to match or
  add the differences as conversions. Prioritize the standard GA4 channel for
  comparison over time.
- `direct` and `unknown` remain separate. `other` includes ordinary search,
  ambiguous service domains, unrelated referrals and traffic that did not
  match the conservative list. Never backfill any of these as AI traffic.

The list uses exact assistant-specific hostnames and explicit source labels.
A host's official product identity is not proof of an AI recommendation.
The source taxonomy deliberately excludes broad domains and mixed search or
model-development services, including ordinary Google, Bing, OpenAI and
Baidu search sites, general model portals, Quark and enterprise Vertex AI
Search. No substring matching. For new source labels, verify the official
product domain and add a focused negative-control test.

Product evidence: [ByteDance Doubao](https://www.bytedance.com/products-services/),
[DeepSeek assistant](https://www.deepseek.com/en/news/v4-preview/),
[Duck.ai](https://duckduckgo.com/duckduckgo-help-pages/duckai),
[Meta AI](https://www.meta.com/help/artificial-intelligence/943942350800511/),
[Tencent Yuanbao](https://yuanbao.tencent.com/app) and
[Qianwen](https://www.qianwen.com/).

## Verify downstream conversion before changing tracking

The existing acquisition context is consent-gated and stores the first
recorded browser-tab landing path, restricted campaign labels and external
referrer hostname. Checkout attribution sends these fields with an existing
opaque reference. The billing service forwards the validated source/medium
and referrer domain with the purchase event through its webhook outbox.
Do not add another tracker or override Google's automatic channel assignment.

For an exact purchase check, use a _sandbox/test environment_ and the already
implemented checkout reconciliation and funnel reporting runbooks:

- Use a consented test session from a controlled assistant-source fixture.
  Verify the existing reference records expected source and hostname, and
  completes billing without waiting for analytics.
- Reconcile the signed paid Checkout Session ID, outbox delivery, and GA4
  transaction ID. Wait for processed reports. Do not infer identity merely
  from matching counts or revenue.
- Test denied/revoked consent and untracked/direct links. They must not be
  backfilled as AI or attached to invented clients.
- Never send synthetic live GA events or real inquiry/payment data as a test.

The proposed Contact Sales source classifier in the separate lead-attribution
work can be extended after its integration review. In that classifier, add
exact known hosts for DeepSeek (chat.deepseek.com), Meta AI (meta.ai and
l.meta.ai), Doubao (doubao.com), Duck.ai (duck.ai), Yuanbao
(yuanbao.tencent.com), and Qianwen (qianwen.com). Use fixed provider labels
and recognize the literal medium `ai-assistant` if it is explicitly tagged.
A hostname-only visit remains a referral signal. Keep consent, first-recorded
source, unknown handling and no-raw-value rules unchanged. Do not change
this acquisition or lead source capture as part of this reporting utility.

Attribution is an observed association, not proof that an assistant caused the
purchase. A comparison of search retrieval/citations or GSC generative-AI
clicks is a separate measurement. Missing source data, in-app browser
referrer suppression, copy/paste, cross-device journeys and unlinked
checkouts remain unknown. For historical exact paths, use authorized event
exports, not an aggregate ratio.
