import { PRODUCT_CATALOG, type DemoId } from '../../commercial/productCatalog';
import { hasAnalyticsConsent } from './analyticsConsent';
import { createDemoPageAnalyticsEvent } from './demoPageLayout';
import { publicScreenPath } from './interestTaxonomy';
import {
  getAnalyticsExperimentVariant,
  trackSiteAnalytics,
} from './siteAnalytics';

export function trackTrialLink(event: MouseEvent) {
  if (
    !event.isTrusted ||
    (event.type === 'auxclick' && event.button !== 1) ||
    !(event.target instanceof Element)
  )
    return;

  const anchor = event.target.closest<HTMLAnchorElement>('a[href]');
  if (!anchor) return;
  const url = new URL(anchor.href);
  if (
    (url.origin !== location.origin && url.origin !== 'https://rv-grid.com') ||
    publicScreenPath(url.href) !== '/trial' ||
    publicScreenPath(location.href) === '/trial' ||
    !hasAnalyticsConsent(document.cookie)
  )
    return;

  // Explicit IDs also work for teleported controls and demo aliases.
  const id =
    anchor.closest<HTMLElement>('[data-trial-demo]')?.dataset.trialDemo ||
    anchor.closest<HTMLElement>('.demo-page-layout[data-demo-id]')?.dataset
      .demoId ||
    url.searchParams.get('demo_id') ||
    document.querySelector<HTMLElement>('.demo-page-layout[data-demo-id]')
      ?.dataset.demoId;
  const experiment_variant = getAnalyticsExperimentVariant(location);
  if (id && Object.hasOwn(PRODUCT_CATALOG.demos, id)) {
    const details = createDemoPageAnalyticsEvent(
      'demo_trial_click',
      id as DemoId,
      {
        action_id: 'try_in_project',
        placement: anchor.dataset.trialPlacement || 'demo',
        experiment_variant,
      },
    );
    trackSiteAnalytics(details.event, details);
    return;
  }

  const demo =
    id === 'react-article-pivot-charts' || id === 'home-hero' ? id : 'no_demo';
  const article = demo === 'react-article-pivot-charts';
  const hero = demo === 'home-hero';
  trackSiteAnalytics('demo_trial_click', {
    demo_id: demo,
    action_id: article
      ? 'try_pivot_charts'
      : hero
        ? 'try_in_project'
        : 'trial_click',
    cta_location: article ? 'below_demo' : undefined,
    placement: hero ? 'hero' : undefined,
    experiment_variant,
  });
}
