<template>
  <div
    class="demo-page-layout"
    :class="{ 'demo-page-layout--embedded': embeddedHeader }"
    :data-demo-id="demoId"
  >
    <h1
      v-if="embeddedHeader && !embeddedHeaderSlots"
      class="demo-page-sr-title"
    >
      {{ config.title }}
    </h1>
    <header v-show="!embeddedHeader" class="demo-page-header">
      <div v-if="!embeddedHeader" class="demo-page-heading">
        <div class="demo-page-title-row">
          <h1>{{ config.title }}</h1>
          <span
            class="demo-page-plan"
            :class="`demo-page-plan--${config.demo.planId}`"
            >{{
              config.demo.planId === 'pro-advanced'
                ? 'Advanced'
                : config.planLabel
            }}</span
          >
        </div>
        <p>{{ config.description }}</p>
      </div>

      <Teleport
        :to="embeddedHeaderSlots?.actions ?? 'body'"
        :disabled="!embeddedHeader || !embeddedHeaderSlots"
      >
        <div class="demo-page-header-actions" aria-label="Demo actions">
          <button
            v-if="sources"
            ref="sourceButtonRef"
            class="rv-btn rv-btn-lg rv-btn-ghost demo-page-icon-action"
            aria-label="Code"
            title="Code"
            type="button"
            :aria-expanded="sourceOpen"
            @click="openSource"
          >
            <FontAwesomeSvgIcon name="code" />
          </button>
          <a
            :class="
              embeddedHeader
                ? 'rv-btn rv-btn-lg rv-btn-ghost demo-page-icon-action'
                : 'rg-btn rg-btn--medium rg-btn-secondary'
            "
            :aria-label="embeddedHeader ? 'GitHub' : undefined"
            :title="embeddedHeader ? 'GitHub' : undefined"
            :href="config.implementationUrl"
            target="_blank"
            rel="noopener noreferrer"
            ><FontAwesomeSvgIcon name="github" /><span v-if="!embeddedHeader"
              >GitHub</span
            ></a
          >
          <span
            v-if="frontmatter.demoFeedbackButton !== false"
            id="demo-feedback-trigger-host"
            :data-ui-buttons="embeddedHeader || undefined"
          />
          <a
            v-if="!hidePrimaryCta"
            :class="
              embeddedHeader
                ? 'rv-btn rv-btn-lg rv-btn-primary'
                : 'rg-btn rg-btn--medium'
            "
            :href="primaryCtaHref"
            @click="trackCta('header', 'try_in_project')"
          >
            Use in your app
          </a>
        </div>
      </Teleport>
    </header>
    <Teleport
      v-if="embeddedHeader && embeddedHeaderSlots"
      :to="embeddedHeaderSlots.titleSuffix"
    >
      <span
        class="demo-page-plan"
        :class="`demo-page-plan--${config.demo.planId}`"
        >{{
          config.demo.planId === 'pro-advanced' ? 'Advanced' : config.planLabel
        }}</span
      >
    </Teleport>

    <div class="demo-page-stage" :class="{ 'source-open': sourceOpen }">
      <div ref="workspaceRef" class="demo-page-workspace">
        <ClientOnly>
          <slot
            :set-header-slots="setHeaderSlots"
            :title="config.title"
            :description="config.description"
          />
        </ClientOnly>
      </div>
      <DemoSourcePanel
        v-if="sourceOpen && sources"
        :sources="sources"
        :article="config.article"
        :dark="isDark"
        :overlay="embeddedHeader"
        @close="closeSource"
        @framework="trackSourceFramework"
        @copy="trackSourceCopy"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  shallowRef,
} from 'vue';
import { useData } from 'vitepress';
import type { DemoId } from '../../commercial/productCatalog';
import {
  createDemoPageAnalyticsEvent,
  getDemoPageConfig,
} from './demoPageLayout';
import {
  getAnalyticsExperimentVariant,
  trackSiteAnalytics,
} from './siteAnalytics';
import FontAwesomeSvgIcon from './home-v2/FontAwesomeSvgIcon.vue';
import DemoSourcePanel from './DemoSourcePanel.vue';
import { getDemoSources, type DemoSourceFramework } from './demoSources';
import '@revolist/ui/styles.css';

interface EmbeddedHeaderSlots {
  titleSuffix: HTMLElement;
  actions: HTMLElement;
}

const props = defineProps<{
  demoId: DemoId;
  embeddedHeader?: boolean;
  hidePrimaryCta?: boolean;
}>();
const embeddedHeaderSlots = shallowRef<EmbeddedHeaderSlots | null>(null);
const setHeaderSlots = (slots: EmbeddedHeaderSlots) => {
  embeddedHeaderSlots.value = slots;
};
const config = computed(() => getDemoPageConfig(props.demoId));
const workspaceRef = ref<HTMLElement>();
const primaryCtaHref = ref(config.value.primaryCtaUrl);
const sourceOpen = ref(false);
const sourceButtonRef = ref<HTMLButtonElement>();
const { frontmatter, isDark } = useData();
const sources = computed(() => getDemoSources(props.demoId));

const observedGrids = new Set<HTMLElement>();
let gridObserver: MutationObserver | undefined;

const analyticsContext = () => {
  const experimentVariant = getAnalyticsExperimentVariant(window.location);
  return experimentVariant ? { experiment_variant: experimentVariant } : {};
};

const hydratePrimaryCtaHref = () => {
  const target = new URL(config.value.primaryCtaUrl, window.location.origin);
  const experimentVariant = getAnalyticsExperimentVariant(window.location);
  if (target.pathname === '/trial' && experimentVariant) {
    target.searchParams.set('experiment_variant', experimentVariant);
  }
  primaryCtaHref.value =
    target.origin === window.location.origin
      ? `${target.pathname}${target.search}${target.hash}`
      : target.href;
};

const pushAnalytics = (
  event: ReturnType<typeof createDemoPageAnalyticsEvent>,
  dedupeKey: string,
) => trackSiteAnalytics(event.event, event, dedupeKey);

const trackCta = (location: 'header', action: 'try_in_project') => {
  const target = new URL(primaryCtaHref.value, window.location.origin);
  if (target.pathname === '/trial') {
    pushAnalytics(
      createDemoPageAnalyticsEvent('demo_trial_click', props.demoId, {
        action_id: action,
        placement: location,
        ...analyticsContext(),
      }),
      `demo_trial_click:${props.demoId}:${location}:${action}`,
    );
  }
};

const trackImplementationOpen = () => {
  pushAnalytics(
    createDemoPageAnalyticsEvent('demo_implementation_open', props.demoId, {
      cta_location: 'header',
      implementation_url: config.value.implementationUrl,
    }),
    `demo_implementation_open:${props.demoId}:header`,
  );
};
const openSource = () => {
  sourceOpen.value = true;
  trackImplementationOpen();
};
const closeSource = () => {
  sourceOpen.value = false;
  nextTick(() => {
    sourceButtonRef.value?.focus({ preventScroll: true });
  });
};
const trackSourceFramework = (framework: DemoSourceFramework) =>
  pushAnalytics(
    createDemoPageAnalyticsEvent('demo_action', props.demoId, {
      action_id: `source_${framework}`,
      placement: 'source_panel',
      ...analyticsContext(),
    }),
    `demo_source_framework:${props.demoId}:${framework}`,
  );
const trackSourceCopy = () =>
  pushAnalytics(
    createDemoPageAnalyticsEvent('demo_action', props.demoId, {
      action_id: 'source_copy',
      placement: 'source_panel',
      ...analyticsContext(),
    }),
    `demo_source_copy:${props.demoId}`,
  );
const trackWorkspaceAction = (event: Event) => {
  const target =
    event.target instanceof Element
      ? event.target.closest<HTMLElement>('[data-demo-action]')
      : null;
  const action = target?.dataset.demoAction;
  if (!action) return;
  pushAnalytics(
    createDemoPageAnalyticsEvent('demo_action', props.demoId, {
      action_id: action,
      placement: 'workspace',
      ...analyticsContext(),
    }),
    `demo_workspace_action:${props.demoId}:${action}`,
  );
};
const markDemoReady = () => {
  pushAnalytics(
    createDemoPageAnalyticsEvent(
      'demo_ready',
      props.demoId,
      analyticsContext(),
    ),
    `demo_ready:${props.demoId}`,
  );
};

const observeGrid = (grid: HTMLElement) => {
  if (observedGrids.has(grid)) return;
  observedGrids.add(grid);
  const readyGrid = grid as HTMLElement & {
    componentOnReady?: () => Promise<unknown>;
  };
  const readiness = readyGrid.componentOnReady?.() ?? Promise.resolve();
  void readiness
    .then(() => {
      if (grid.isConnected) markDemoReady();
    })
    .catch(() => undefined);
};

const scanForGrids = () => {
  workspaceRef.value
    ?.querySelectorAll<HTMLElement>('revo-grid')
    .forEach(observeGrid);
  observedGrids.forEach((grid) => {
    if (grid.isConnected) return;
    observedGrids.delete(grid);
  });
};

onMounted(async () => {
  await nextTick();
  hydratePrimaryCtaHref();
  pushAnalytics(
    createDemoPageAnalyticsEvent('demo_view', props.demoId, analyticsContext()),
    `demo_view:${props.demoId}`,
  );
  scanForGrids();
  if (!workspaceRef.value) return;
  workspaceRef.value.addEventListener('click', trackWorkspaceAction);
  gridObserver = new MutationObserver(scanForGrids);
  gridObserver.observe(workspaceRef.value, { childList: true, subtree: true });
});

onBeforeUnmount(() => {
  workspaceRef.value?.removeEventListener('click', trackWorkspaceAction);
  gridObserver?.disconnect();
  observedGrids.clear();
});
</script>

<style lang="scss" scoped>
$max-content-width: 1240px;

.demo-page-layout {
  --demo-page-green: var(--vp-c-brand-1);
  --demo-page-green-dark: var(--vp-c-brand-1);
  box-sizing: border-box;
  width: 100%;
  padding: var(--vp-nav-height, 64px) clamp(14px, 2vw, 28px) 28px;
  height: calc(100vh);
  display: flex;
  flex-direction: column;
}

.demo-page-sr-title {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

.demo-page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 28px;
  max-width: $max-content-width;
  width: 100%;
  padding-top: 20px;
  margin: 0 auto 18px;
}

.demo-page-heading {
  min-width: 0;
  max-width: 720px;
}

.demo-page-title-row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.demo-page-title-row h1 {
  margin: 0;
  border: 0;
  font-size: 28px;
  line-height: 1.15;
  font-weight: 500;
}

.demo-page-heading p {
  margin: 8px 0 0;
  font-size: 0.95rem;
  line-height: 1.55;
}

.demo-page-feature-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin: 10px 0 0;
  padding: 0;
  list-style: none;
}

.demo-page-feature-badges li {
  margin-top: 0;
  padding: 4px 8px;
  border-radius: 999px;
  background: color-mix(in srgb, var(--demo-page-green) 7%, var(--vp-c-bg));
  color: var(--demo-page-green-dark);
  font-size: 0.68rem;
  font-weight: 500;
  line-height: 1.15;
  white-space: nowrap;
}

.demo-page-feature-badges--pro-advanced li {
  border-color: color-mix(
    in srgb,
    var(--vp-c-brand-1) 24%,
    var(--vp-c-divider)
  );
  background: color-mix(in srgb, var(--vp-c-brand-1) 7%, var(--vp-c-bg));
  color: var(--vp-c-brand-1);
}

.demo-page-plan {
  flex: 0 0 auto;
  padding: 4px 9px;
  border-radius: 999px;
  font-size: 0.72rem;
  font-weight: 500;
  line-height: 1;
}

.demo-page-plan--open-source {
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-2);
}

.demo-page-plan--pro-lite {
  background: color-mix(in srgb, var(--demo-page-green) 14%, transparent);
  color: var(--demo-page-green-dark);
}

.demo-page-plan--pro-advanced {
  background: color-mix(in srgb, var(--vp-c-brand-1) 14%, transparent);
  color: var(--vp-c-brand-1);
}

.demo-page-header-actions {
  display: flex;
  flex: 0 0 auto;
  gap: 10px;
}

.demo-page-button {
  display: inline-flex;
  min-height: 42px;
  align-items: center;
  justify-content: center;
  gap: 8px;
  box-sizing: border-box;
  padding: 9px 16px;
  border: 1px solid transparent;
  border-radius: 8px;
  font-size: 0.86rem;
  font-weight: 500;
  line-height: 1.2;
  text-decoration: none;
  transition:
    border-color 140ms ease,
    background 140ms ease,
    transform 140ms ease;
}

.demo-page-button:hover {
  text-decoration: none;
  transform: translateY(-1px);
}

.demo-page-button:focus-visible {
  outline: 3px solid color-mix(in srgb, var(--demo-page-green) 28%, transparent);
  outline-offset: 2px;
}

.demo-page-button--primary {
  background: linear-gradient(
    135deg,
    var(--demo-page-green),
    var(--vp-c-brand-2)
  );
  color: var(--vp-button-brand-text);
}

.demo-page-button--primary:hover {
  background: linear-gradient(
    135deg,
    var(--demo-page-green-dark),
    var(--demo-page-green)
  );
  color: var(--vp-button-brand-text);
}

.demo-page-button--secondary {
  border-color: var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
}

.demo-page-button--secondary:hover {
  border-color: color-mix(
    in srgb,
    var(--demo-page-green) 54%,
    var(--vp-c-divider)
  );
  color: var(--vp-c-text-1);
}

.demo-page-workspace {
  position: relative;
  isolation: isolate;
  width: 100%;
  min-height: 0;
  flex-grow: 1;
  overflow: hidden;
  border: 1px solid var(--vp-c-divider);
  border-radius: 0;
  background: var(--vp-c-bg);
  box-shadow: none;
}

@media (max-width: 1100px) {
  .demo-page-header {
    align-items: flex-start;
    flex-direction: column;
    gap: 14px;
  }
}

@media (max-width: 700px) {
  .demo-page-layout {
    padding-inline: 10px;
  }

  .demo-page-title-row,
  .demo-page-header-actions {
    align-items: stretch;
    flex-direction: column;
  }

  .demo-page-title-row {
    align-items: flex-start;
  }

  .demo-page-header-actions {
    width: 100%;
  }

  .demo-page-workspace {
    height: 620px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .demo-page-button,
  .demo-page-progress-track > span {
    transition: none;
  }
}

/* Demo page v3 overrides. Kept last while the former v2 selectors remain for compatibility. */
.demo-page-layout {
  --demo-page-green: var(--vp-c-brand-1);
  --demo-page-green-dark: var(--vp-c-brand-1);
  height: 100vh;
  padding: var(--vp-nav-height, 64px) 24px 16px;
}
.demo-page-header {
  max-width: none;
  margin: 0 0 8px;
  padding-top: 18px;
  gap: 20px;
}
.demo-page-title-row h1 {
  font-size: 14px;
  line-height: 20px;
  font-weight: 500;
}
.demo-page-heading p {
  margin-top: 4px;
  font-size: 12px;
  line-height: 17px;
}
.demo-page-plan {
  border-radius: 5px;
}
.demo-page-header-actions {
  align-items: flex-start;
}
.demo-page-button {
  min-height: 36px;
  padding: 7px 14px;
  border-radius: 6px;
}
.demo-page-features {
  position: relative;
}
.demo-page-features summary {
  height: 36px;
  padding: 7px 10px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  cursor: pointer;
  list-style: none;
}
.demo-page-features ul {
  position: absolute;
  z-index: 30;
  top: 42px;
  right: 0;
  width: 310px;
  margin: 0;
  padding: 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 8px;
  background: var(--vp-c-bg);
  box-shadow: 0 12px 30px rgb(15 23 42/14%);
  list-style: none;
}
.demo-page-features li {
  display: grid;
  gap: 2px;
  margin: 0;
  padding: 7px;
}
.demo-page-features li span {
  color: var(--vp-c-text-2);
  font-size: 11px;
}
.demo-page-utility {
  display: flex;
  min-height: 36px;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}
.demo-page-utility-actions {
  display: flex;
  align-items: center;
  gap: 4px;
}
.demo-page-utility-actions button,
.demo-page-utility-actions a {
  display: inline-flex;
  height: 34px;
  align-items: center;
  gap: 6px;
  padding: 0 10px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: var(--vp-c-text-1);
  font: 500 13px/1 inherit;
  text-decoration: none;
}
.demo-page-utility-actions button:hover,
.demo-page-utility-actions a:hover {
  background: var(--vp-c-bg-soft);
}
.demo-page-utility-actions :deep(.fa-svg-icon) {
  width: 14px;
  height: 14px;
}
.demo-page-stage {
  position: relative;
  display: flex;
  min-height: 0;
  flex: 1;
  overflow: hidden;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
}
.demo-page-workspace {
  min-width: 0;
  min-height: 0;
  flex: 1;
  overflow: hidden;
  border: 0;
  border-radius: 0;
  box-shadow: none;
}
.demo-page-stage.source-open .demo-page-workspace {
  border-right: 0;
}
@media (min-width: 1100px) {
  .demo-page-layout {
    margin-left: 196px;
  }
}
@media (max-width: 1099px) {
  .demo-page-layout {
    padding-top: 16px;
  }
  .demo-page-header {
    padding-top: 0;
  }
}
@media (max-width: 700px) {
  .demo-page-layout {
    height: auto;
    min-height: 100vh;
    padding-inline: 10px;
  }
  .demo-page-header {
    align-items: flex-start;
    flex-direction: column;
  }
  .demo-page-header-actions {
    width: 100%;
    flex-direction: row;
  }
  .demo-page-button--primary {
    width: 100%;
  }
  .demo-page-features {
    display: none;
  }
  .demo-page-utility {
    align-items: flex-start;
  }
  .demo-page-stage {
    height: 620px;
  }
}
@media (min-width: 1100px) {
  .demo-page-layout {
    width: calc(100% - 196px);
  }
}
.demo-page-button--primary,
.demo-page-button--primary:hover {
  background: var(--demo-page-green);
  transform: none;
}

/* Final demo-page hierarchy and surface treatment. */
.demo-page-layout {
  padding-bottom: 18px;
  background: var(--vp-c-bg);
}
.demo-page-header {
  min-height: 92px;
  margin: 0;
  padding: 16px 0 12px;
  align-items: flex-start;
}
.demo-page-title-row {
  gap: 9px;
}
.demo-page-title-row h1 {
  margin: 0;
}
.demo-page-heading p {
  margin: 3px 0 0;
}
.demo-page-plan {
  align-self: center;
  padding: 2px 6px;
  border: 1px solid color-mix(in srgb, var(--demo-page-green) 18%, transparent);
  background: color-mix(in srgb, var(--demo-page-green) 7%, transparent);
  color: color-mix(in srgb, var(--demo-page-green) 82%, var(--vp-c-text-1));
  font-size: 10px;
  font-weight: 600;
  line-height: 16px;
}
.demo-page-header-actions {
  padding-top: 2px;
  gap: 8px;
}
.demo-page-button {
  height: 36px;
  min-height: 36px;
  box-shadow: none;
  font-size: 13px;
  font-weight: 600;
}
.demo-page-button--primary {
  border-color: color-mix(
    in srgb,
    var(--demo-page-green) 82%,
    var(--vp-c-text-1)
  );
  background: var(--demo-page-green);
  color: #fff;
}
.demo-page-features summary {
  display: flex;
  align-items: center;
  background: var(--vp-c-bg);
  font-size: 13px;
  font-weight: 520;
  box-shadow: 0 1px 2px rgb(15 23 42/3%);
}
.demo-page-features summary:hover {
  border-color: var(--vp-c-border);
}
.demo-page-utility {
  min-height: 34px;
  margin: 0 0 8px;
}

.demo-page-layout[data-demo-id='planning'] .demo-page-header {
  min-height: 82px;
  padding-bottom: 10px;
  padding-inline: 4px;
}
.demo-page-layout[data-demo-id='planning'] .demo-page-heading {
  display: grid;
  grid-template-columns: auto auto;
  align-items: center;
  gap: 2px 18px;
}
.demo-page-layout[data-demo-id='planning'] .demo-page-title-row {
  grid-column: 1/-1;
}
.demo-page-layout[data-demo-id='planning'] .demo-page-heading > p {
  margin: 0;
}
.demo-page-stage {
  border-color: color-mix(in srgb, var(--vp-c-divider) 92%, transparent);
  background: var(--vp-c-bg);
  box-shadow: 0 1px 2px rgb(15 23 42/3%);
}
@media (max-width: 1099px) {
  .demo-page-layout {
    padding-right: 16px;
    padding-left: 16px;
  }
  .demo-page-header {
    min-height: 82px;
  }
}
@media (max-width: 700px) {
  .demo-page-layout {
    padding-top: 16px;
  }
  .demo-page-layout[data-demo-id='planning'] .demo-page-heading {
    display: block;
  }
}
@media (min-width: 1100px) {
  .demo-page-layout {
    margin-left: var(--demo-sidebar-width, 276px);
    width: calc(100% - var(--demo-sidebar-width, 276px));
  }
}

/* Contrast pass for the shared demo shell. */
.demo-page-layout {
  background: transparent;
}
.demo-page-plan {
  border-color: var(--vp-c-divider);
  background: var(--vp-c-default-soft);
  color: var(--vp-c-text-1);
}
.demo-page-features summary {
  border-color: var(--vp-c-divider);
  background: var(--vp-c-bg);
  color: var(--vp-c-text-1);
  box-shadow: 0 1px 2px rgb(15 23 42/7%);
}

.demo-page-stage {
  border-color: var(--vp-c-divider);
  background: transparent;
  box-shadow: 0 1px 4px rgb(15 23 42/9%);
}
.demo-page-header-actions {
  align-items: center;
}
.demo-page-features summary {
  margin: 0;
}
.demo-page-stage {
  border: 0;
  border-radius: 0;
  box-shadow: none;
}
.demo-page-workspace {
  background: transparent;
}
.demo-page-heading p,
.demo-page-features summary,
.demo-page-features li span,
.demo-page-utility-actions button,
.demo-page-utility-actions a {
  color: inherit;
}
.demo-page-header-actions {
  flex-wrap: wrap;
  justify-content: flex-end;
}
.demo-page-header-link {
  display: inline-flex;
  width: 96px;
  height: 36px;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 0 8px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 6px;
  background: var(--vp-c-bg);
  color: inherit;
  font-family: var(--vp-font-family-base);
  font-size: 13px;
  font-style: normal;
  font-variant: normal;
  font-weight: 500;
  letter-spacing: normal;
  line-height: 1;
  text-decoration: none;
  cursor: pointer;
}
.demo-page-github {
  width: auto;
}
.demo-page-header-link:hover {
  border-color: var(--vp-c-border);
  background: var(--vp-c-bg-soft);
}
.demo-page-github:hover {
  color: var(--vp-c-text-1);
}
.demo-page-header-link :deep(.fa-svg-icon) {
  width: 14px;
  height: 14px;
}

/* These standalone examples provide their own intro; the docs shell already has one. */
.demo-page-layout[data-demo-id='pivot-charts']
  :deep(.pivot-dashboard > .dashboard-header),
.demo-page-layout[data-demo-id='pivot-operations']
  :deep(.operations-demo > .page-header),
.demo-page-layout[data-demo-id='pivot-scale']
  :deep(.scale-demo > .scale-header) {
  display: none;
}

.demo-page-layout[data-demo-id='pivot-scale'] :deep(.scale-demo) {
  max-width: none;
  margin: 0;
  padding: 0;
  background: transparent;
}

.demo-page-layout[data-demo-id='pivot-operations'] .demo-page-workspace {
  overflow-x: hidden;
  overflow-y: auto;
}

@media (min-width: 1051px) {
  .demo-page-layout[data-demo-id='pivot-operations'] .demo-page-workspace {
    overflow-y: hidden;
  }
}

@media (max-width: 700px) {
  .demo-page-layout[data-demo-id='pivot-operations'] {
    height: calc(100dvh - var(--vp-nav-height, 64px) - 60px);
    min-height: 0;
  }

  .demo-page-layout[data-demo-id='pivot-operations'] .demo-page-stage {
    height: auto;
  }

  .demo-page-layout[data-demo-id='pivot-operations'] .demo-page-workspace {
    height: auto;
  }
}
/* Embedded Scheduler views share the docs canvas. */
.demo-page-layout[data-demo-id='calendar'] :deep(.calendar-multiassign) {
  --cal-bg: var(--vp-c-bg);
  background: transparent;
}

.demo-page-layout[data-demo-id='event-scheduler']
  :deep(.event-scheduler-shift-week-demo),
.demo-page-layout[data-demo-id='event-scheduler']
  :deep(.event-scheduler-shift-week-main),
.demo-page-layout[data-demo-id='event-scheduler']
  :deep(.event-scheduler-shift-week-sidebar),
.demo-page-layout[data-demo-id='event-scheduler']
  :deep(.event-scheduler-shift-week-toolbar),
.demo-page-layout[data-demo-id='event-scheduler']
  :deep(.event-scheduler-shift-week-table) {
  background: transparent;
}

/* Embedded Pivot reports share the docs canvas; expanded reports remain opaque. */
.demo-page-layout[data-demo-id^='pivot'] :deep(.financial-pivot-showcase) {
  display: grid;
  --financial-pivot-expanded-background: var(--vp-c-bg);
}
.demo-page-layout[data-demo-id^='pivot'] :deep(.pivot-summary-panel) {
  background: var(--vp-c-bg);
}
.demo-page-layout[data-demo-id^='pivot'] :deep(revo-grid) {
  --revo-grid-background: var(--vp-c-bg);
}
.demo-page-layout[data-demo-id^='pivot'] :deep(.scale-demo .grid-host),
.demo-page-layout[data-demo-id^='pivot'] :deep(.import-demo #grid-host),
.demo-page-layout[data-demo-id^='pivot'] :deep(.dashboard-report),
.demo-page-layout[data-demo-id^='pivot'] :deep(.operations-demo .pivot-panel),
.demo-page-layout[data-demo-id^='pivot'] :deep(.operations-demo .detail-panel),
.demo-page-layout[data-demo-id^='pivot'] :deep(.pivot-dashboard),
.demo-page-layout[data-demo-id^='pivot'] :deep(.operations-demo),
.demo-page-layout[data-demo-id^='pivot'] :deep(.import-demo) {
  background: transparent;
}
@media (max-width: 700px) {
  .demo-page-layout:not(.demo-page-layout--embedded) .demo-page-header {
    box-sizing: border-box;
    gap: 8px;
    padding-inline: 16px;
  }

  .demo-page-layout:not(.demo-page-layout--embedded) .demo-page-title-row h1 {
    min-width: 0;
    overflow-wrap: anywhere;
  }

  .demo-page-layout:not(.demo-page-layout--embedded) .demo-page-heading p {
    margin-top: 4px;
  }

  .demo-page-title-row {
    flex-direction: row;
    align-items: center;
    flex-wrap: wrap;
  }

  .demo-page-plan {
    flex: 0 0 auto;
  }

  .demo-page-header-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    align-items: center;
    width: auto;
  }

  .demo-page-header-actions > .rg-btn,
  #demo-feedback-trigger-host :deep(.demo-feedback-trigger--inline) {
    width: auto;
    min-width: 0;
    padding-inline: 8px;
  }

  .demo-page-header-actions > a:not(.rg-btn-secondary) {
    width: auto;
  }
}

.demo-page-layout--embedded {
  height: 100dvh;
  min-height: 0;
  padding-top: calc(var(--vp-nav-height, 64px) + 16px);
}
@media (min-width: 960px) {
  .demo-page-layout:not(.demo-page-layout--embedded) {
    padding-top: calc(var(--vp-nav-height, 64px) + 16px);
  }
}
.demo-page-layout--embedded .demo-page-stage {
  height: auto;
}
.demo-page-layout--embedded .demo-page-workspace {
  height: 100%;
}
.demo-page-layout--embedded :deep(.demo-shell:is(.workbench, .forecast)) {
  width: 100%;
  max-width: none;
  margin-inline: 0;
}
@media (min-width: 701px) {
  .demo-page-layout {
    --demo-panel-inset: 5px;
    --demo-panel-radius: 22px;
    --demo-panel-content-radius: 16px;
    --demo-panel-surface: color-mix(
      in srgb,
      var(--vp-c-bg) 94%,
      var(--vp-c-text-1)
    );
  }

  .demo-page-layout--embedded
    .demo-page-workspace
    :deep(.demo-shell:is(.workbench, .forecast)) {
    padding: var(--demo-panel-inset);
    border-radius: var(--demo-panel-radius);
    background: var(--demo-panel-surface);
  }

  .demo-page-layout:not(.demo-page-layout--embedded) .demo-page-header {
    align-items: center;
    min-height: 53px;
    padding: 8px 16px;
    border-radius: var(--demo-panel-radius) var(--demo-panel-radius) 0 0;
    background: var(--demo-panel-surface);
  }

  .demo-page-layout:not(.demo-page-layout--embedded) .demo-page-stage {
    padding: 0 var(--demo-panel-inset) var(--demo-panel-inset);
    border-radius: 0 0 var(--demo-panel-radius) var(--demo-panel-radius);
    background: var(--demo-panel-surface);
  }

  .demo-page-layout--embedded :deep(.demo-shell > .demo-shell__body),
  .demo-page-layout:not(.demo-page-layout--embedded) .demo-page-workspace {
    border: 1px solid var(--vp-c-divider);
    border-radius: var(--demo-panel-content-radius);
    background: var(--vp-c-bg);
  }

  .demo-page-layout--embedded
    :deep(.financial-reporting-shell > .demo-shell__body) {
    border: 0;
  }
}
@media (min-width: 651px) {
  .demo-page-layout--embedded :deep(.workbench-header-host-actions) {
    order: 10;
  }
}
.demo-page-layout--embedded :deep(.demo-shell__heading > .demo-shell__add) {
  order: -1;
}
.demo-page-layout--embedded .demo-page-header-actions {
  --rv-ui-radius: 999px;
  --rv-control-radius: 999px;
  --rv-ui-accent: var(--rg-green, var(--vp-c-brand-3));
  --rv-ui-accent-hover: var(--rg-green, var(--vp-c-brand-3));
  --rv-ui-accent-fg: var(--vp-c-text-1);
}
.demo-page-layout--embedded .demo-page-header-actions :deep(.rv-btn) {
  --rv-control-height: 36px;
  --rv-control-padding: 7px 14px;
  --rv-control-font-size: 13px;
  gap: 8px;
}
.demo-page-layout--embedded .demo-page-header-actions :deep(a.rv-btn) {
  color: var(--rv-ui-btn-outline-fg);
  text-decoration: none;
}
.demo-page-layout--embedded .demo-page-header-actions :deep(a.rv-btn-primary) {
  color: #111;
}
.demo-page-header-actions .demo-page-icon-action {
  --rv-control-height: 36px;
  width: 36px;
  min-width: 36px;
  padding: 0;
}
.demo-page-icon-action :deep(.fa-svg-icon) {
  width: 14px;
  height: 14px;
}
@media (max-width: 700px) {
  .demo-page-layout--embedded .demo-page-header-actions {
    display: flex;
    flex-wrap: nowrap;
    justify-content: flex-start;
  }
  .demo-page-layout--embedded .demo-page-header-actions :deep(.rv-btn) {
    width: 100%;
    min-width: 0;
    padding-inline: 8px;
  }
  .demo-page-layout--embedded .demo-page-header-actions .demo-page-icon-action {
    width: 36px;
    padding: 0;
  }
  .demo-page-layout--embedded
    .demo-page-header-actions
    > a.rv-btn:not(.rv-btn-primary) {
    grid-column: auto;
  }
  .demo-page-layout--embedded .demo-page-header-actions > .rv-btn-primary {
    width: auto;
    padding-inline: 14px;
    white-space: nowrap;
  }
}
@media (max-width: 959px) {
  .demo-page-layout--embedded {
    height: calc(
      100dvh - var(--vp-nav-height, 64px) - var(--vp-local-nav-height, 48px)
    );
    padding-top: 16px;
  }
}
@media (max-width: 700px) {
  /* Phone layouts put the demo itself and its primary view controls first. */
  .demo-page-layout--embedded
    :deep(.workbench--product-kpis .workbench-toolbar),
  .demo-page-layout--embedded
    :deep(.workbench--campaign-performance .workbench-toolbar),
  .demo-page-layout--embedded
    :deep(.workbench--service-visits .workbench-toolbar),
  .demo-page-layout--embedded
    :deep(
      .workbench--job-schedule .workbench-toolbar > :not(.job-schedule__weeks)
    ),
  .demo-page-layout[data-demo-id='supplier-quality']
    :deep([data-demo-dropdown]:has([aria-label='Quality queue'])),
  .demo-page-layout[data-demo-id='supplier-quality']
    :deep([data-demo-dropdown]:has([aria-label='Rows'])),
  .demo-page-layout[data-demo-id='supplier-quality']
    :deep([data-demo-dropdown]:has([aria-label='Period'])),
  .demo-page-layout--embedded
    :deep(.workbench--patient-cohorts .workbench-toolbar > :not(:first-child)),
  .demo-page-layout--embedded
    :deep(.workbench--patient-cohorts .cohort-stage-summary),
  .demo-page-layout--embedded
    :deep(
      .workbench--reliability-index
        [data-demo-dropdown]:has([aria-label='Measure at objective'])
    ),
  .demo-page-layout--embedded
    :deep(
      .workbench--reliability-index
        [data-demo-dropdown]:has([aria-label='Team'])
    ),
  .demo-page-layout--embedded :deep(.forecast-toolbar > :first-child),
  .demo-page-layout--embedded :deep(.forecast-legend),
  .demo-page-layout--embedded :deep(.financial-pivot-header__action-group),
  .demo-page-layout--embedded :deep(.financial-pivot-header__button--expand),
  .demo-page-layout[data-demo-id='pivot-charts']
    :deep(.dashboard-controls > .dashboard-field:nth-child(2)),
  .demo-page-layout[data-demo-id='pivot-charts']
    :deep(.dashboard-controls > button),
  .demo-page-layout[data-demo-id='pivot-charts']
    :deep(.dashboard-controls button.rv-style-action),
  .demo-page-layout[data-demo-id='pivot-charts']
    :deep(.dashboard-controls > .dashboard-summary),
  .demo-page-layout[data-demo-id='pivot-operations']
    :deep(.operations-demo .controls > :not(:first-child)),
  .demo-page-layout--embedded :deep(.workbench .workbench-stats),
  .demo-page-layout--embedded
    :deep(.workbench:not(.workbench--scale-up-index) .workbench-search-tools),
  .demo-page-layout--embedded :deep(.workbench .workbench-quick-filters),
  .demo-page-layout--embedded :deep(.workbench .workbench-quick-filter),
  .demo-page-layout--embedded :deep(.planning-demo__toolbar),
  .demo-page-layout--embedded :deep(.hr-toolbar > :not(.hr-field--source)),
  .demo-page-layout--embedded :deep(.hr-performance),
  .demo-page-layout--embedded :deep(.order-explorer__search),
  .demo-page-layout--embedded :deep(.order-explorer__summary),
  .demo-page-layout--embedded :deep(.scale-actions),
  .demo-page-layout--embedded :deep(.scale-performance),
  .demo-page-layout--embedded
    :deep(
      .project-grid-toolbar
        > :not([data-toolbar-menu='group'], .project-bulk-bar)
    ) {
    display: none !important;
  }
  .demo-page-layout--embedded :deep(.hr-field--source) {
    width: 100%;
  }
  .demo-page-layout--embedded
    :deep(.workbench--patient-cohorts .cohort-tab-bar) {
    display: block !important;
  }
  .demo-page-layout--embedded
    :deep(.workbench--patient-cohorts .workbench-toolbar) {
    min-height: 0;
  }
  .demo-page-layout--embedded :deep(.hr-field--source .dropdown-container) {
    flex: 1 1 auto;
    min-width: 0;
  }

  .demo-page-layout,
  .demo-page-layout--embedded,
  .demo-page-layout[data-demo-id='pivot-operations'] {
    height: auto;
    min-height: 0;
    padding: 0;
  }
  .demo-page-stage,
  .demo-page-layout[data-demo-id='pivot-operations'] .demo-page-stage {
    flex: none;
    height: 100dvh;
  }
  .demo-page-layout--embedded .demo-page-stage {
    height: auto;
  }
  .demo-page-layout--embedded .demo-page-workspace {
    height: auto;
  }
  .demo-page-layout--embedded :deep(.advanced-showcase),
  .demo-page-layout--embedded :deep(.embedded-showcase),
  .demo-page-layout--embedded :deep(.task-board) {
    height: 100dvh;
  }
  .demo-page-layout--embedded :deep(.demo-shell) {
    width: 100%;
    max-width: none;
    margin: 0;
    border-radius: 0;
  }
  .demo-page-layout--embedded :deep(.demo-shell.demo-shell.demo-shell) {
    background: transparent;
  }
  .demo-page-layout--embedded :deep(.demo-shell__body) {
    border: 0;
    border-radius: 0;
  }
  .demo-page-layout--embedded
    :deep(.workbench--product-kpis .workbench-heading) {
    height: auto;
  }
  .demo-page-layout--embedded
    :deep(.workbench--product-kpis .workbench-toolbar) {
    flex-wrap: wrap;
  }
  .demo-page-layout--embedded
    :deep(
      .workbench--product-kpis
        .workbench-search-tools
        > .rv-search-action-bar__actions
    ) {
    flex-wrap: nowrap;
    overflow-x: auto;
    overflow-y: hidden;
    overscroll-behavior-inline: contain;
  }
  .demo-page-layout--embedded
    :deep(.workbench--product-kpis .rv-search-action-bar__actions > *) {
    flex: none;
    white-space: nowrap;
  }
  .demo-page-layout--embedded :deep(.campaign-grid-shell) {
    position: relative;
  }
  .demo-page-layout--embedded :deep(.campaign-configurator-host) {
    position: absolute;
    z-index: 10;
    inset-block: 0;
    inset-inline-end: 0;
    max-width: 100%;
  }
  .demo-page-layout[data-demo-id='reliability-index']
    :is(.demo-page-stage, .demo-page-workspace),
  .demo-page-layout[data-demo-id='reliability-index'] :deep(.embedded-showcase),
  .demo-page-layout[data-demo-id='reliability-index'] :deep(.workbench-host),
  .demo-page-layout[data-demo-id='reliability-index']
    :deep(.workbench--reliability-index),
  .demo-page-layout[data-demo-id='reliability-index']
    :deep(.workbench--reliability-index .demo-shell__body) {
    height: auto;
    min-height: 0;
    overflow: visible;
  }
  .demo-page-layout[data-demo-id='reliability-index']
    :deep(.reliability-grid-shell) {
    flex: none;
  }
  .demo-page-layout[data-demo-id='reliability-index'] .demo-page-workspace {
    min-height: 100dvh;
  }
  .demo-page-layout[data-demo-id='reliability-index']
    :deep(.workbench-toolbar) {
    height: auto;
    flex: none;
  }
  .demo-page-layout[data-demo-id='reliability-index']
    :deep(.reliability-grid-shell > .workbench-grid) {
    flex: none;
    height: 400px;
  }
  .demo-page-layout[data-demo-id='reliability-index']
    :deep(.reliability-chart) {
    flex: none;
  }
  .demo-page-layout[data-demo-id='reliability-index']
    :deep(.reliability-chart__plot) {
    flex: none;
    height: 390px;
  }
  .demo-page-layout[data-demo-id='ai-agent']
    :is(.demo-page-stage, .demo-page-workspace),
  .demo-page-layout[data-demo-id='ai-agent'] :deep(.embedded-shell),
  .demo-page-layout[data-demo-id='ai-agent'] :deep(.embedded-shell__body),
  .demo-page-layout[data-demo-id='ai-agent'] :deep(.demo-main-widget),
  .demo-page-layout[data-demo-id='ai-agent'] :deep(.ai-view-demo) {
    height: auto;
    min-height: 0;
    overflow: visible;
  }
  .demo-page-layout[data-demo-id='ai-agent'] :deep(.ai-view-demo) {
    grid-template-rows: minmax(320px, 50dvh) minmax(500px, auto);
  }
  .demo-page-layout[data-demo-id='audit-history'] :deep(.embedded-shell__body) {
    height: auto;
    overflow: visible;
  }
  .demo-page-layout[data-demo-id='audit-history']
    :deep(.audit-workspace.rv-audit-history-dock--right) {
    flex-direction: column;
    height: auto;
    overflow: visible;
  }
  .demo-page-layout[data-demo-id='audit-history'] :deep(.audit-grid) {
    flex: none;
    height: 60dvh;
  }
  .demo-page-layout[data-demo-id='audit-history']
    :deep(.audit-workspace .rv-audit-history-panel-host) {
    width: 100%;
    min-width: 0;
    max-width: none;
    flex-basis: auto;
  }
  .demo-page-layout--embedded :deep(.embedded-shell) {
    width: 100%;
    height: auto;
    margin: 0;
    border-radius: 0;
  }
  .demo-page-layout--embedded :deep(.embedded-shell__body) {
    flex: none;
    height: 100dvh;
    border: 0;
    border-radius: 0;
  }
}
</style>
