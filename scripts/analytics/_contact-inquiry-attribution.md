# Contact inquiry source

Contact Sales, the Pricing team quote and the optional Trial inquiry share
`TrialRequestForm.vue`.
The reusable tailored-package form shares the lead endpoint and uses the same
source snapshot. Direct email links, external support requests and manually
entered leads do not go through this form and cannot be attributed by it.

## What the receiving team gets

- Form origin (`contact-form`, `pricing-team-quote`, `trial-contact-form` or
  `pricing-tailored-package`) and current page from build-time VitePress route
  metadata. These identify the context of a submitted inquiry.
- If analytics consent exists at submission, the first _recorded_ acquisition
  in the existing consent-gated session context. Source and medium are fixed
  labels; unknown values are intentionally classified as other/unknown, and
  landing pages are reduced to a group. A referrer alone does not establish
  organic or paid traffic.
- Explicit `not_consented`, `unavailable` or `direct_or_unknown` status rather
  than inventing a marketing channel.

For a quote from Pricing, look for `Form: pricing-team-quote` in the email or
`leadAttribution.inquiry_origin` in the payload. It uses the existing
`contact` request type with the label `Team quotation request`. The form
origin survives even if the buyer clears the template. The separate
**Open email draft** link does not submit a form or record a lead.

Inquiry context is saved in the lead payload's `leadAttribution`, and the same limited
information is appended to the existing email template's
`message`/`applicationInfo` fields. The original message stays in
`requestMessage`. No GA client/session IDs, raw campaign labels, arbitrary
referrer host/path, browser URL queries/fragments or ad click IDs are added.
There is no new tracking storage or third-party request. Form data itself goes
only to the existing inquiry endpoint; it is not included in analytics events.

The existing successful-submit event names are retained, emitted only on HTTP
success and under analytics consent. Failed attempts are not successful leads.
Distinct successful contact-form mounts are not accidentally deduplicated.
While an inquiry is being sent, both dialogs temporarily prevent dismissal to
avoid reopening an in-flight form and submitting it twice. The network wait is
bounded to 30 seconds; rejection or timeout allows retry. A timeout does not
prove that the server did not receive the request: true retry deduplication
requires idempotency at the receiving endpoint.

## Verification

Run the pure unit tests from the docs checkout:

```sh
node --test tests/unit/vitepress/theme/leadAttribution.test.ts tests/unit/pricing-page/pricingTailoredPackageRequest.test.ts
```

With the usual docs and Playwright development dependencies installed, run the
isolated production browser fixture (uses the real forms and route metadata;
only the decorative modal image is stubbed):

```sh
node tests/fixtures/lead-attribution/smoke.mjs
QA_ENGINE=webkit node tests/fixtures/lead-attribution/smoke.mjs
```

The build pins the lead endpoint to a synthetic local path; Playwright
intercepts it and does not send anything to the real endpoint. All external
requests are blocked. The fixture verifies consent, revocation, retries,
distinct accepted submissions, storage failure, tailored requests, and
optional trial help. Before deployment, verify the real endpoint's email
template/storage contract in an approved test environment. Do not infer
conversion or lead-source coverage from a dataLayer event alone.
