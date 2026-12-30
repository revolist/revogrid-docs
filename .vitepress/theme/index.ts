// https://vitepress.dev/guide/custom-theme
import { defineAsyncComponent, h } from 'vue';
import type { Theme } from 'vitepress';
import DefaultTheme from 'vitepress/theme';
import BlogArticleMeta from '../../blog/BlogArticleMeta.vue';
import BlogRelated from '../../blog/BlogRelated.vue';
import { ID_INJECTION_KEY, ZINDEX_INJECTION_KEY } from 'element-plus';
import 'virtual:uno.css';
import './style.scss';
import HomeHero from './home/HomeHero.vue';
import HomeHeroActions from './home/HomeHeroActions.vue';
import HomeHeroInfoAfter from './home/HomeHeroInfoAfter.vue';
import HomeHeroInfoBefore from './home/HomeHeroInfoBefore.vue';
import CustomLayout from './CustomLayout.vue';
import Mermaid from './Mermaid.vue';
import HomeSocialProof from './home/HomeSocialProof.vue';
import HomeUseCases from './home/HomeUseCases.vue';
import HomeLicensing from './home/HomeLicensing.vue';
import HomeFeatureStats from './home/HomeFeatureStats.vue';
import HomeCtaBanner from './home/HomeCtaBanner.vue';
import ExternalHomeLinks from './ExternalHomeLinks.vue';
import HeaderNavControls from './HeaderNavControls.vue';
import HeaderGitHubLink from './HeaderGitHubLink.vue';
import ProductDropdown from './ProductDropdown.vue';
import HomePageColors from './home/HomePageColors.vue';
import DemoThemeBridge from './DemoThemeBridge.vue';
import ProDemoFrame from './ProDemoFrame.vue';
import DemoWidgetFrame from './DemoWidgetFrame.vue';
import DemoPageLayout from './DemoPageLayout.vue';
import DemoNavigation from './DemoNavigation.vue';
import QuickStartCdnExample from './QuickStartCdnExample.vue';
import TreeDataProDemo from './TreeDataProDemo.vue';
import RevoGridHomeLayout from './RevoGridHomeLayout.vue';
import DemoFeedbackSurvey from './DemoFeedbackSurvey.vue';
import { trackTrialLink } from './trialLinkAnalytics';
import InterestAnalytics from './InterestAnalytics.vue';
import CommercialFaq from '../../pro/CommercialFaq.vue';
import { enhanceAppWithTabs } from 'vitepress-plugin-tabs/client';

// VitePress installs a window capture listener when it creates the router.
// Register while the theme loads so GTM sees the source URL before pushState.
if (typeof window !== 'undefined') {
  window.addEventListener('click', trackTrialLink, true);
  window.addEventListener('auxclick', trackTrialLink, true);
  import.meta.hot?.dispose(() => {
    window.removeEventListener('click', trackTrialLink, true);
    window.removeEventListener('auxclick', trackTrialLink, true);
  });
}

export default {
  extends: DefaultTheme,
  Layout: () => {
    return h(DefaultTheme.Layout, null, {
      // https://vitepress.dev/guide/extending-default-theme#layout-slots
      'nav-bar-content-after': () => h(HeaderGitHubLink),
      'nav-screen-content-after': () => h(HeaderGitHubLink, { screen: true }),
      'doc-before': () => h(BlogArticleMeta),
      'doc-after': () => h(BlogRelated),
      'layout-top': () => [
        h(InterestAnalytics),
        h(DemoNavigation),
        h(HeaderNavControls),
        h(HomePageColors),
        h(DemoThemeBridge),
        h(ExternalHomeLinks),
        h(DemoFeedbackSurvey),
      ],
      'home-hero-image': () => h(HomeHero),
      'home-hero-actions-before-actions': () => h(HomeHeroActions),
      'home-hero-info-before': () => h(HomeHeroInfoBefore),
      'home-hero-actions-after': () => h(HomeHeroInfoAfter),
      'home-hero-after': () => [
        h(HomeSocialProof),
        h(HomeUseCases),
        h(HomeLicensing),
        h(HomeFeatureStats),
        h(HomeCtaBanner),
      ],
    });
  },
  enhanceApp({ app }) {
    app.provide(ZINDEX_INJECTION_KEY, { current: 0 });
    app.provide(ID_INJECTION_KEY, { prefix: 1024, current: 0 });
    enhanceAppWithTabs(app);
    app.component('ProductDropdown', ProductDropdown);
    app.component('custom', CustomLayout);
    app.component('revogrid-home', RevoGridHomeLayout);
    app.component('Mermaid', Mermaid);
    app.component('ProDemoFrame', ProDemoFrame);
    app.component('DemoWidgetFrame', DemoWidgetFrame);
    app.component(
      'ReactDocsDemo',
      defineAsyncComponent(() => import('../../demo/react/ReactDocsDemo.vue')),
    );
    app.component('DemoPageLayout', DemoPageLayout);
    app.component('QuickStartCdnExample', QuickStartCdnExample);
    app.component('TreeDataProDemo', TreeDataProDemo);
    app.component('CommercialFaq', CommercialFaq);
  },
} satisfies Theme;
