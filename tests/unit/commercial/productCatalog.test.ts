import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import test from 'node:test';
import { createStructuredDataHead } from '../../../.vitepress/configs/structuredData';
import {
  PRODUCT_CATALOG,
  SUMMER_SALE_CUTOFF,
  getDemoBadge,
  getFeature,
  getPlan,
  getPlanChain,
  getPricingDifferenceRows,
  getPricingEvaluationFacts,
  getProduct,
  planIncludesFeature,
  resolveCommercialFaqs,
  resolvePlanPrice,
} from '../../../commercial/productCatalog';

test('resolves base and promotional prices at the UTC cutoff', () => {
  const beforeCutoff = resolvePlanPrice('pro-lite', '2026-08-31T23:59:59.999Z');
  const atCutoff = resolvePlanPrice('pro-lite', SUMMER_SALE_CUTOFF);

  assert.equal(beforeCutoff.year.USD, 149);
  assert.equal(beforeCutoff.year.EUR, 170);
  assert.equal(beforeCutoff.compareAtYear?.USD, 199);
  assert.equal(beforeCutoff.promotion?.priceValidUntil, '2026-08-31');
  assert.equal(atCutoff.year.USD, 199);
  assert.equal(atCutoff.year.EUR, 170);
  assert.equal(atCutoff.promotion, undefined);
});

test('applies the summer sale to Pro Advanced before the cutoff', () => {
  const beforeCutoff = resolvePlanPrice(
    'pro-advanced',
    '2026-08-31T23:59:59.999Z',
  );
  const atCutoff = resolvePlanPrice('pro-advanced', SUMMER_SALE_CUTOFF);

  assert.equal(beforeCutoff.year.USD, 375);
  assert.equal(beforeCutoff.compareAtYear?.USD, 499);
  assert.equal(beforeCutoff.promotion?.discountLabel, '25% off');
  assert.equal(atCutoff.year.USD, 499);
});

test('resolves currencies and checkout destinations from the catalog', () => {
  const lite = resolvePlanPrice('pro-lite', SUMMER_SALE_CUTOFF);
  const advanced = resolvePlanPrice('pro-advanced', SUMMER_SALE_CUTOFF);

  assert.deepEqual(lite.year, { EUR: 170, USD: 199 });
  assert.deepEqual(advanced.year, { EUR: 430, USD: 499 });
  assert.equal(lite.link, getPlan('pro-lite').buyUrl);
  assert.equal(advanced.link, getPlan('pro-advanced').buyUrl);
});

test('preserves plan inheritance and feature ownership', () => {
  assert.deepEqual(getPlanChain('enterprise'), [
    'open-source',
    'pro-lite',
    'pro-advanced',
    'enterprise',
  ]);
  assert.equal(planIncludesFeature('pro-lite', 'pivot'), false);
  assert.equal(planIncludesFeature('pro-advanced', 'pivot'), true);
  assert.equal(planIncludesFeature('enterprise', 'pivot'), true);
  assert.equal(planIncludesFeature('pro-lite', 'kanban'), false);
  assert.equal(planIncludesFeature('pro-advanced', 'kanban'), true);
  assert.equal(planIncludesFeature('enterprise', 'kanban'), true);
  assert.equal(planIncludesFeature('open-source', 'charts'), false);
});

test('propagates stable, beta, and preview-capable statuses', () => {
  for (const productId of [
    'pivot',
    'kanban',
    'gantt',
    'scheduler',
    'event-scheduler',
  ] as const) {
    assert.equal(getProduct(productId).status, 'stable');
  }
  assert.equal(getFeature('collaborative-editing')?.status, 'beta');
  assert.equal(getFeature('revogrid-mcp')?.status, 'beta');

  const statuses: Array<'stable' | 'beta' | 'preview'> = [
    'stable',
    'beta',
    'preview',
  ];
  assert.deepEqual(statuses, ['stable', 'beta', 'preview']);
});

test('defines Kanban as a stable Pro Advanced product and offer', () => {
  const kanban = getProduct('kanban');
  const feature = getFeature('kanban');
  const advanced = getPlan('pro-advanced');

  assert.equal(kanban.name, 'RevoGrid Kanban');
  assert.equal(kanban.minimumPlan, 'pro-advanced');
  assert.equal(kanban.status, 'stable');
  assert.equal(kanban.featureId, 'kanban');
  assert.equal(kanban.pageUrl, '/kanban');
  assert.equal(kanban.demoUrl, '/demo/kanban');
  assert.equal(kanban.trialUrl, '/trial');
  assert.equal(feature?.minimumPlan, 'pro-advanced');
  assert.equal(feature?.docsUrl, '/kanban');
  assert.equal(feature?.demoUrl, '/demo/kanban');
  assert.ok(
    advanced.pricingHighlights.some(({ text }) => text.includes('Kanban')),
  );
  assert.equal(
    PRODUCT_CATALOG.demos['kanban-performance'].pageUrl,
    '/demo/kanban-performance',
  );
  assert.equal(
    PRODUCT_CATALOG.demos['kanban-performance'].planId,
    'pro-advanced',
  );
  assert.equal(
    PRODUCT_CATALOG.demos['kanban-performance'].title,
    '50K-Task Kanban',
  );
  assert.equal(
    PRODUCT_CATALOG.demos['kanban-server-loading'].pageUrl,
    '/demo/kanban-server-loading',
  );
  assert.equal(
    PRODUCT_CATALOG.demos['kanban-server-loading'].planId,
    'pro-advanced',
  );
  assert.equal(
    PRODUCT_CATALOG.demos['kanban-server-loading'].title,
    '100K Server-Loaded Kanban',
  );
});

test('keeps JavaScript Scheduler products on the canonical landing experience', () => {
  const scheduler = getProduct('scheduler');
  const eventScheduler = getProduct('event-scheduler');
  const schedulerLanding = readFileSync(
    new URL('../../../jsscheduler.md', import.meta.url),
    'utf8',
  );
  const proFeatures = readFileSync(
    new URL('../../../pro/features.pro.ts', import.meta.url),
    'utf8',
  );

  assert.equal(scheduler.featureId, 'event-scheduler');
  assert.equal(scheduler.pageUrl, '/jsscheduler');
  assert.equal(eventScheduler.pageUrl, '/jsscheduler');
  assert.equal(scheduler.demoUrl, '/demo/event-scheduler');
  assert.match(
    schedulerLanding,
    /^title: ['\x22]JavaScript Scheduler & Resource Calendar \| RevoGrid['\x22]$/m,
  );
  assert.match(schedulerLanding, /^titleTemplate: false$/m);
  assert.match(schedulerLanding, /^\s+catalogProductId: event-scheduler$/m);
  assert.match(schedulerLanding, /^\s+kind: eventScheduler$/m);
  assert.match(schedulerLanding, /^\s+eyebrow: RevoGrid Scheduler$/m);
  assert.match(
    schedulerLanding,
    /^\s+title: JavaScript Scheduler for people, resources, and bookings\.$/m,
  );
  assert.match(schedulerLanding, /^\s+href: \/demo\/event-scheduler$/m);
  assert.match(
    proFeatures,
    /title: 'Scheduler JS',[\s\S]*?videoUrl: '\/video\/event-scheduler\.mp4'/,
  );
  assert.ok(
    existsSync(
      new URL('../../../public/video/event-scheduler.mp4', import.meta.url),
    ),
  );
  assert.doesNotMatch(
    schedulerLanding,
    /(?:href|primaryHref): (?:https:\/\/pro\.rv-grid\.com\/guides\/gantt\/|\/demo\/gantt)/,
  );
});

test('keeps Scheduler-family page chrome full width', () => {
  const ganttPageLayout = readFileSync(
    new URL('../../../gantt/GanttPageLayout.vue', import.meta.url),
    'utf8',
  );

  assert.doesNotMatch(
    ganttPageLayout,
    /:global\(\.gantt-page-doc\)\s*\{[^}]*max-width/s,
  );
  assert.match(
    ganttPageLayout,
    /:global\(\.gantt-page-doc \.VPDoc \.container\),\s*:global\(\.gantt-page-doc \.VPDoc \.content\)/,
  );
});

test('defines the immediately installable public npm trial lifecycle', () => {
  for (const planId of ['pro-lite', 'pro-advanced'] as const) {
    const trial = getPlan(planId).trial;
    assert.equal(trial.available, true);
    assert.equal(trial.durationDays, 30);
    assert.equal(trial.delivery, 'public-npm');
    assert.equal(trial.requestUrl, '/trial');
    assert.match(trial.note!, /public trial registry/i);
    assert.match(trial.note!, /no account, form, or approval/i);
  }

  assert.equal(getPlan('open-source').trial.delivery, 'none');
  assert.equal(getPlan('enterprise').trial.delivery, 'sales-assisted');
});

test('generates commercial FAQs, demo badges, and pricing view facts', () => {
  const [trialFaq] = resolveCommercialFaqs(['trial']);
  const [planDifferenceFaq] = resolveCommercialFaqs(['plan-difference']);
  const pivotBadge = getDemoBadge('pivot');
  const evaluation = getPricingEvaluationFacts();
  const differences = getPricingDifferenceRows();

  assert.match(trialFaq.a, /30-day trial/);
  assert.match(trialFaq.a, /public trial registry/);
  assert.match(trialFaq.a, /no npm login or token/i);
  assert.match(trialFaq.a, /public starter/i);
  assert.doesNotMatch(trialFaq.a, /approved private npm|request.*access/i);
  assert.match(
    planDifferenceFaq.a,
    /Pro Advanced adds priority support, original private source repository access/,
  );
  assert.deepEqual(pivotBadge, {
    label: 'Pivot Table Demo',
    badge: 'Adv',
    className: 'pro-advanced',
    title: 'Pro Advanced',
    status: 'stable',
  });
  assert.equal(evaluation.options[0].heading, 'Start with the free core');
  assert.match(evaluation.options[0].description, /Free for commercial use/);
  assert.match(evaluation.options[0].description, /not a Pro trial/);
  assert.equal(evaluation.options[0].action.label, 'Explore open source');
  assert.equal(
    evaluation.options[1].description,
    'Install the public Pro trial and test it in your own project before purchasing.',
  );
  assert.equal(evaluation.options[1].action.label, 'Get Pro Trial');
  assert.equal(evaluation.options[1].action.href, '/trial');
  assert.match(evaluation.options[1].features[0], /30-day public npm trial/);
  assert.equal(differences.length, 4);
  assert.ok(
    differences.some(
      (row) =>
        typeof row.feature !== 'string' &&
        row.feature.text === 'Priority support',
    ),
  );
  assert.equal(differences.at(-1)?.enterprise.kind, 'included');
});

test('generates route-aware structured-data offers', ({ mock }) => {
  mock.timers.enable({
    apis: ['Date'],
    now: new Date('2026-08-31T23:59:59.999Z'),
  });
  const head = createStructuredDataHead({
    siteUrl: 'https://rv-grid.com',
    relativePath: 'pivot/index.md',
    title: 'RevoGrid Pivot',
    faq: { items: resolveCommercialFaqs(['trial']) },
  });
  const softwareEntry = head.find(
    ([, attrs]) => attrs?.id === 'software-application-json-ld',
  );
  const faqEntry = head.find(([, attrs]) => attrs?.id === 'faq-json-ld');

  assert.ok(softwareEntry);
  assert.ok(faqEntry);

  const software = JSON.parse(String(softwareEntry[2]));
  assert.equal(software.name, 'RevoGrid Pivot');
  assert.deepEqual(
    software.offers.map((offer: { price: number; priceCurrency: string }) => ({
      price: offer.price,
      currency: offer.priceCurrency,
    })),
    [{ price: 375, currency: 'USD' }],
  );
  assert.equal(software.offers[0].url, 'https://rv-grid.com/pricing');

  const kanbanHead = createStructuredDataHead({
    siteUrl: 'https://rv-grid.com',
    relativePath: 'kanban.md',
    title: 'JavaScript Kanban Board Component | RevoGrid Kanban',
  });
  const kanbanSoftwareEntry = kanbanHead.find(
    ([, attrs]) => attrs?.id === 'software-application-json-ld',
  );

  assert.ok(kanbanSoftwareEntry);
  const kanbanSoftware = JSON.parse(String(kanbanSoftwareEntry[2]));
  assert.equal(kanbanSoftware.name, 'RevoGrid Kanban');
  assert.equal(kanbanSoftware.alternateName, undefined);
  assert.equal(
    kanbanSoftware.applicationSubCategory,
    'JavaScript Kanban Board Component',
  );
  assert.equal(kanbanSoftware['@id'], 'https://rv-grid.com/kanban#software');
  assert.equal(kanbanSoftware.url, 'https://rv-grid.com/kanban');
  assert.equal(
    kanbanSoftware.image,
    'https://rv-grid.com/blog/kanban-product-development-polished.png',
  );
  assert.match(
    kanbanSoftware.description,
    /JavaScript Kanban board component/i,
  );
  assert.ok(
    kanbanSoftware.featureList.includes(
      'Virtualized workflow columns and card rows',
    ),
  );
  assert.deepEqual(
    kanbanSoftware.offers.map(
      (offer: { price: number; priceCurrency: string }) => ({
        price: offer.price,
        currency: offer.priceCurrency,
      }),
    ),
    [{ price: 375, currency: 'USD' }],
  );

  mock.timers.setTime(Date.parse(SUMMER_SALE_CUTOFF));
  const regularPriceEntry = createStructuredDataHead({
    siteUrl: 'https://rv-grid.com',
    relativePath: 'pivot/index.md',
    title: 'RevoGrid Pivot',
  }).find(([, attrs]) => attrs?.id === 'software-application-json-ld');

  assert.ok(regularPriceEntry);
  const regularOffer = JSON.parse(String(regularPriceEntry[2])).offers[0];
  assert.equal(regularOffer.price, 499);
  assert.equal(regularOffer.priceCurrency, 'USD');
  assert.equal(regularOffer.priceValidUntil, undefined);
});

test('classifies RevoGrid Scheduler as a JavaScript Scheduler in structured data', () => {
  const head = createStructuredDataHead({
    siteUrl: 'https://rv-grid.com',
    relativePath: 'jsscheduler.md',
    title: 'JavaScript Scheduler Component | RevoGrid Scheduler',
  });
  const softwareEntry = head.find(
    ([, attrs]) => attrs?.id === 'software-application-json-ld',
  );

  assert.ok(softwareEntry);
  const software = JSON.parse(String(softwareEntry[2]));
  assert.equal(software.name, 'RevoGrid Scheduler');
  assert.deepEqual(software.alternateName, [
    'RevoGrid Event Scheduler',
    'RevoGrid JavaScript Scheduler',
  ]);
  assert.equal(
    software.applicationSubCategory,
    'JavaScript Scheduler and Event Calendar',
  );
  assert.equal(software.url, 'https://rv-grid.com/jsscheduler');
  assert.equal(software.image, 'https://rv-grid.com/blog/scheduler.png');
  assert.match(software.description, /JavaScript scheduler component/i);
  assert.ok(
    software.featureList.includes('Resource timeline and event calendar views'),
  );
});

test('classifies RevoGrid Gantt as a JavaScript Gantt chart in structured data', () => {
  const head = createStructuredDataHead({
    siteUrl: 'https://rv-grid.com',
    relativePath: 'gantt.md',
    title: 'JavaScript Gantt Chart Component | RevoGrid Gantt',
  });
  const softwareEntry = head.find(
    ([, attrs]) => attrs?.id === 'software-application-json-ld',
  );

  assert.ok(softwareEntry);
  const software = JSON.parse(String(softwareEntry[2]));
  assert.equal(software.name, 'RevoGrid Gantt');
  assert.equal(software.alternateName, undefined);
  assert.equal(
    software.applicationSubCategory,
    'JavaScript Gantt Chart and Project Scheduling Component',
  );
  assert.equal(software.url, 'https://rv-grid.com/gantt');
  assert.equal(software.image, 'https://rv-grid.com/img/gantt-preview.png');
  assert.match(software.description, /JavaScript Gantt chart component/i);
  assert.ok(
    software.featureList.includes(
      'Editable task grid and virtualized Gantt timeline',
    ),
  );
});

test('keeps catalog object IDs aligned with their keys', () => {
  for (const [id, plan] of Object.entries(PRODUCT_CATALOG.plans))
    assert.equal(plan.id, id);
  for (const [id, product] of Object.entries(PRODUCT_CATALOG.products))
    assert.equal(product.id, id);
  for (const [id, demo] of Object.entries(PRODUCT_CATALOG.demos))
    assert.equal(demo.id, id);
});
