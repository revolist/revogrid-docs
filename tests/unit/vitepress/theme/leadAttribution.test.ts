import assert from 'node:assert/strict';
import test from 'node:test';
import {
  createContactRequestPayload,
  createLeadAttribution,
  formatLeadAttribution,
  inquiryPage,
} from '../../../../.vitepress/theme/leadAttribution.ts';

const make = (acquisition: unknown, analyticsConsent = true) =>
  createLeadAttribution({
    origin: 'contact-form',
    relativePath: 'pricing.md',
    acquisition,
    analyticsConsent,
  });

test('always supplies current inquiry context, but no acquisition without consent', () => {
  const result = make(
    {
      landing_page: '/blog/private',
      acquisition_source: 'google',
      referrer_domain: 'github.com',
    },
    false,
  );
  assert.deepEqual(result, {
    inquiry_origin: 'contact-form',
    inquiry_page: '/pricing',
    attribution_status: 'not_consented',
  });
  assert.doesNotMatch(formatLeadAttribution(result), /First recorded/);
});

test('first consented acquisition uses fixed source and medium, never campaign or private path', () => {
  const result = make({
    landing_page: '/blog/private-customer',
    acquisition_source: 'React_Status',
    acquisition_medium: 'newsletter',
    acquisition_campaign: 'person_name_or_identifier',
    referrer_domain: 'private.customer.example',
    client_id: '123.456',
    session_id: '123456',
  });
  assert.deepEqual(result, {
    inquiry_origin: 'contact-form',
    inquiry_page: '/pricing',
    attribution_status: 'captured',
    landing_page_group: 'blog',
    acquisition_source: 'react-status',
    acquisition_medium: 'newsletter',
  });
  assert.doesNotMatch(JSON.stringify(result), /private|person_name|123/);
});

test('unknown tags and lookup-prototype values are classified without reflecting raw data', () => {
  const result = make({
    landing_page: '/private-person',
    acquisition_source: 'person@example.test',
    acquisition_medium: 'constructor',
    acquisition_campaign: 'secret',
  });
  assert.equal(result.acquisition_source, 'other-tagged');
  assert.equal(result.acquisition_medium, 'unknown');
  assert.equal(result.landing_page_group, 'other');
  assert.doesNotMatch(
    JSON.stringify(result),
    /example|constructor|secret|private/,
  );
});

test('recognizes known referral hosts without inferring organic or copying arbitrary domains', () => {
  const google = make({
    landing_page: '/gantt',
    referrer_domain: 'www.google.com',
  });
  assert.equal(google.acquisition_source, 'google');
  assert.equal(google.acquisition_medium, 'referral');
  assert.equal(google.landing_page_group, 'product');
  const unknown = make({
    landing_page: '/',
    referrer_domain: 'google.com.evil.example',
  });
  assert.equal(unknown.acquisition_source, 'other-referral');
  assert.doesNotMatch(JSON.stringify(unknown), /evil|google\.com/);
});

test('reports direct-or-unknown vs inaccessible acquisition explicitly', () => {
  assert.equal(
    make({ landing_page: '/' }).attribution_status,
    'direct_or_unknown',
  );
  assert.equal(
    make({ landing_page: '/trial', referrer_domain: 'pro.rv-grid.com' })
      .attribution_status,
    'direct_or_unknown',
  );
  assert.equal(make({}).attribution_status, 'unavailable');
  assert.equal(make(null).attribution_status, 'unavailable');
  assert.equal(make('bad storage').attribution_status, 'unavailable');
});

test('uses static Markdown paths, never current browser URL, queries, or fragments', () => {
  assert.equal(inquiryPage('index.md'), '/');
  assert.equal(inquiryPage('guide/index.md'), '/guide');
  assert.equal(inquiryPage('blog/building-pivot.md'), '/blog/building-pivot');
  assert.equal(inquiryPage('pricing.md?email=private'), '/other');
  assert.equal(inquiryPage('../private.md'), '/other');
  assert.equal(inquiryPage('/secret.md'), '/other');
  assert.equal(inquiryPage('//secret.md'), '/other');
  assert.equal(inquiryPage('https://secret.example/secret.md'), '/other');
});

test('keeps form data intact and includes context in known email template fields', () => {
  const context = make({
    landing_page: '/trial',
    acquisition_source: 'github',
    acquisition_medium: 'referral',
  });
  const form = {
    fullName: 'Synthetic Buyer',
    companyName: 'Example Inc',
    businessEmail: 'buyer@example.test',
    applicationInfo: 'We need a data grid.',
    consent: true,
    requestType: 'contact' as const,
    requestLabel: 'Contact request',
  };
  const payload = createContactRequestPayload(form, context);
  assert.deepEqual(payload.leadAttribution, context);
  assert.equal(payload.requestType, 'contact');
  assert.equal(payload.requestLabel, 'Contact request');
  assert.equal(payload.name, form.fullName);
  assert.equal(payload.email, form.businessEmail);
  assert.equal(payload.company, form.companyName);
  assert.equal(payload.requestMessage, form.applicationInfo);
  assert.equal(payload.applicationInfo, payload.message);
  assert.match(payload.message, /^We need a data grid\.\n\nInquiry context/);
  assert.match(payload.message, /First recorded source: github/);
  assert.equal(form.applicationInfo, 'We need a data grid.');
});
