<template>
  <section
    class="rg-hero rg-hero-dotted rg-hero-palette"
    :class="{ 'rg-hero-framework-page': frameworkId }"
    :style="frameworkColors"
    aria-labelledby="rg-hero-title"
    @focusin="heroFocused = true"
    @focusout="onHeroFocusOut"
  >
    <div class="rg-container rg-hero-grid">
      <div class="rg-hero-copy rg-hero-intro">
        <div v-if="frameworkDetails" class="rg-hero-framework-label">
          <span class="rg-hero-framework-icon">
            <img
              :src="linkOf(frameworkDetails.icon)"
              alt=""
              width="16"
              height="16"
            />
          </span>
          <span>
            RevoGrid for <strong>{{ frameworkDetails.name }}</strong>
          </span>
        </div>
        <div v-else class="rg-hero-eyebrow">
          {{ hero?.eyebrow }}
        </div>
        <HomeHeroHeadline
          :title="hero?.title"
          :emphasis="hero?.emphasis"
          :rotating-term="hero?.rotatingTerm"
          :products="headlineProducts"
          :paused="heroFocused"
          :active-index="hero?.showcase ? showcaseProductIndex : undefined"
        />
        <p class="rg-hero-sub">
          <span v-if="hero?.benchmarkClaim" class="rg-hero-performance">
            <a class="rg-hero-lead" :href="linkOf('/benchmarks#Results')">{{
              hero.benchmarkClaim
            }}</a><br />
          </span>
          <span v-html="linkProductMentions(hero?.tagline, linkOf)"></span>
          <template v-if="hero?.taglineNote">
            <br />
            <span>{{ hero.taglineNote }}</span>
          </template>
        </p>
        <div class="rg-actions">
          <VPButton
            size="big"
            theme="brand"
            :href="linkOf(hero?.primaryAction?.link)"
            :target="hero?.primaryAction?.target"
            :rel="hero?.primaryAction?.rel"
            :data-router-ignore="hero?.primaryAction?.ignore"
          >
            {{ hero?.primaryAction?.text }}
          </VPButton>
          <VPButton
            size="big"
            theme="alt"
            :href="linkOf(hero?.secondaryAction?.link)"
            :target="hero?.secondaryAction?.target"
            :rel="hero?.secondaryAction?.rel"
            :data-router-ignore="hero?.secondaryAction?.ignore"
          >
            {{ hero?.secondaryAction?.text }}
          </VPButton>
          <VPButton
            v-if="hero?.tertiaryAction"
            class="rg-hero-tertiary"
            size="big"
            theme="alt"
            :href="linkOf(hero.tertiaryAction.link)"
            :target="hero?.tertiaryAction?.target"
            :rel="hero?.tertiaryAction?.rel"
            :data-router-ignore="hero?.tertiaryAction?.ignore"
          >
            {{ hero?.tertiaryAction?.text }}
            <HomeChevron />
          </VPButton>
        </div>
        <div v-if="hero?.installCommand" class="rg-hero-install">
          <code>{{ hero.installCommand }}</code>
          <VPButton
            tag="button"
            theme="alt"
            type="button"
            @click="copyInstallCommand"
          >
            {{ installCopied ? 'copied' : 'copy' }}
          </VPButton>
        </div>
        <div
          v-else-if="hero?.frameworks?.length || hero?.aiAgents?.items?.length"
          class="rg-hero-integrations"
        >
          <div
            v-if="hero?.frameworks?.length"
            class="rg-frameworks"
            role="group"
            :aria-label="hero.frameworksLabel ?? 'Frameworks'"
          >
            <span v-if="hero.frameworksLabel" class="rg-integration-label">
              {{ hero.frameworksLabel }}
            </span>
            <a
              v-for="fw in hero.frameworks"
              :key="fw.name"
              class="rg-framework"
              :href="linkOf(fw.link)"
            >
              <img
                v-if="fw.icon"
                :src="linkOf(fw.icon)"
                alt=""
                width="18"
                height="18"
              />
              {{ fw.name }}
            </a>
          </div>
          <div
            v-if="hero?.aiAgents?.items?.length"
            class="rg-hero-agents"
            role="group"
            :aria-label="hero.aiAgents.label"
          >
            <a
              class="rg-integration-label rg-agents-guide"
              :href="linkOf(hero.aiAgents.link)"
            >
              {{ hero.aiAgents.label }}
            </a>
            <a
              v-for="agent in hero.aiAgents.items"
              :key="agent.name"
              class="rg-agent"
              :href="linkOf(agent.link)"
              :aria-label="agent.name"
              :title="agent.name"
            >
              <span
                class="rg-agent-icon"
                aria-hidden="true"
                :style="{ '--rg-agent-icon': `url(${linkOf(agent.icon)})` }"
              />
            </a>
          </div>
        </div>
      </div>

      <div class="rg-hero-preview">
        <FrameworkHeroPreview
          v-if="frameworkId"
          :key="frameworkId"
          :framework="frameworkId"
        />
        <HomeHeroShowcase
          v-else-if="hero?.showcase"
          v-model:active-index="showcaseProductIndex"
          class="rg-hero-showcase"
          :labels="hero.showcase"
          :products="headlineProducts"
        />
        <div
          v-else-if="hero?.demoLabels && hero?.demoTabs?.length"
          class="rg-hero-visual"
        >
          <HomeHero :labels="hero.demoLabels" :tabs="hero.demoTabs" />
        </div>
      </div>
    </div>
  </section>
</template>

<script lang="ts" setup>
import { computed, defineAsyncComponent, ref } from 'vue';
import { getFilmProductLabels } from '../../../scripts/product-film/timeline.mjs';
import { VPButton } from 'vitepress/theme';
import '@revolist/ui/styles.css';
import './hero/hero-intro.css';
import HomeChevron from './HomeChevron.vue';
import FrameworkHeroPreview from './hero/FrameworkHeroPreview.vue';
import {
  frameworkHeroContent,
  type FrameworkHeroId,
} from './hero/frameworkHeroContent';
import HomeHeroHeadline from './hero/HomeHeroHeadline.vue';
import HomeHeroShowcase from './hero/showcase/HomeHeroShowcase.vue';
import {
  linkProductMentions,
  type HomeV2Record,
  useHomeV2Links,
} from './homeV2Utils';

const HomeHero = defineAsyncComponent(() => import('./hero/HomeHeroDemos.vue'));

const props = defineProps<{
  hero?: HomeV2Record;
}>();

const { linkOf } = useHomeV2Links();

const frameworkId = computed(() => {
  const id = props.hero?.frameworkPreview;
  if (typeof id === 'string' && Object.hasOwn(frameworkHeroContent, id)) {
    return id as FrameworkHeroId;
  }
});
const frameworkDetails = computed(() =>
  frameworkId.value ? frameworkHeroContent[frameworkId.value] : undefined,
);
const frameworkColors = computed(() => {
  if (!frameworkDetails.value) return;

  return {
    '--framework-accent': frameworkDetails.value.accent,
    '--framework-accent-text': frameworkDetails.value.accentText,
  };
});

const headlineProducts = computed(() =>
  props.hero?.showcase
    ? getFilmProductLabels(props.hero.showcase.products)
    : (props.hero?.rotatingProducts ?? []),
);
const showcaseProductIndex = ref(0);

const heroFocused = ref(false);
function onHeroFocusOut(event: FocusEvent) {
  heroFocused.value =
    !!event.relatedTarget &&
    (event.currentTarget as HTMLElement).contains(event.relatedTarget as Node);
}

const installCopied = ref(false);

async function copyInstallCommand() {
  if (typeof window === 'undefined') return;

  const command = String(props.hero?.installCommand ?? '');
  if (!command) return;

  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(command);
    } else {
      const textarea = document.createElement('textarea');
      textarea.value = command;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      textarea.style.top = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }

    installCopied.value = true;
    window.setTimeout(() => {
      installCopied.value = false;
    }, 1400);
  } catch (error) {
    console.warn('Unable to copy install command', error);
  }
}
</script>

<style lang="scss" scoped>
.rg-hero {
  padding: 56px 0 28px;
}

.rg-hero-grid {
  --hero-gutter: 24px;
  padding-inline: var(--hero-gutter);
  grid-template-columns: minmax(0, 1fr);
  gap: 36px;
}

.rg-hero-copy {
  width: 100%;
  margin-inline: auto;
  text-align: center;
}

.rg-hero-performance a {
  font-weight: inherit;
  text-decoration: none;
}

.rg-frameworks {
  justify-content: center;
  margin-top: 0;
  gap: 8px 18px;
}

.rg-hero-integrations {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px 18px;
}

.rg-integration-label {
  color: var(--rg-text-3);
  font-size: 11px;
  white-space: nowrap;
}

.rg-hero-agents {
  display: flex;
  align-items: center;
  gap: 4px;
  padding-inline-start: 14px;
  border-inline-start: 1px solid var(--rg-border);
}

.rg-agents-guide,
.rg-agent {
  display: inline-flex;
  align-items: center;
  min-height: 28px;
}

.rg-agents-guide {
  margin-inline-end: 4px;
}

.rg-agent {
  justify-content: center;
  width: 28px;
  border-radius: 6px;
  color: var(--rg-text-2);
}

.rg-agent:hover,
.rg-agents-guide:hover {
  color: var(--rg-text);
}

.rg-agent:hover {
  background: var(--rg-bg-2);
}

.rg-agent-icon {
  width: 18px;
  height: 18px;
  background: currentColor;
  mask: var(--rg-agent-icon) center / contain no-repeat;
}

.rg-framework {
  border: 0;
  background: transparent;
  padding: 4px 0;
  color: var(--rg-text-2);
}

.rg-hero-preview {
  min-width: 0;
  -webkit-user-select: none;
  user-select: none;
}

.rg-framework img {
  flex: 0 0 18px;
  object-fit: contain;
}
.rg-hero-visual {
  min-width: 0;
  padding: 14px 20px 18px;
  border: 1px solid var(--vp-c-divider);
  border-radius: 14px;
  background: transparent;
}
.rg-hero :deep(a:not(.rv-btn):not(.VPButton):focus-visible) {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 4px;
}

@media (min-width: 1600px) {
  .rg-hero {
    padding-top: 92px;
  }
}

@media (max-width: 640px) {
  .rg-hero-performance {
    display: none;
  }

  .rg-hero {
    padding-top: 56px;
  }

  .rg-hero:has(.rg-hero-showcase) {
    padding-bottom: 0;
  }

  .rg-hero-tertiary {
    grid-column: 1 / -1;
  }
  .rg-frameworks {
    gap: 8px;
  }
  .rg-framework {
    font-size: 11px;
  }

  .rg-hero-integrations {
    flex-direction: column;
    gap: 2px;
  }

  .rg-frameworks .rg-integration-label {
    flex-basis: 100%;
  }

  .rg-hero-agents {
    padding-inline-start: 0;
    border-inline-start: 0;
  }

  .rg-agent,
  .rg-agents-guide {
    min-height: 40px;
  }

  .rg-agent {
    width: 40px;
  }

  .rg-hero-showcase {
    margin-inline: calc(-1 * var(--hero-gutter));
    border-inline: 0;
    border-radius: 0;
  }
}

.rg-hero-framework-page {
  padding: clamp(42px, 6vw, 92px) 0 clamp(42px, 6vw, 84px);
  font-weight: 500;

  &::before {
    mask-image: linear-gradient(#000 72%, transparent);
    background-size: 22px 22px;
  }

  .rg-hero-grid {
    max-width: 1376px;
    padding-inline: clamp(20px, 4vw, 64px);
    gap: clamp(30px, 4vw, 64px);
  }

  .rg-hero-copy {
    text-align: left;
  }

  :deep(.rg-hero-title) {
    font-size: clamp(34px, 3.9vw, 54px);
    letter-spacing: -0.052em;
    text-wrap: balance;
    margin: 20px 0 16px;
  }

  :deep(.rg-hero-title em) {
    color: var(--framework-accent-text);
  }

  .rg-hero-sub {
    max-width: 43ch;
    margin: 0;
    padding: 0;
    line-height: 1.65;
  }

  .rg-actions {
    display: flex;
    justify-content: flex-start;
    gap: 8px;
    margin: 24px 0 18px;
  }

  .rg-actions :deep(.VPButton) {
    min-height: 44px;
    padding-inline: clamp(12px, 1.2vw, 17px);
    font-size: clamp(12px, 1.15vw, 14px);
    font-weight: 500;
  }

  .rg-actions :deep(.VPButton.brand) {
    --vp-button-brand-bg: var(--framework-accent);
    --vp-button-brand-hover-bg: color-mix(
      in srgb,
      var(--framework-accent) 87%,
      white
    );
    --vp-button-brand-active-bg: color-mix(
      in srgb,
      var(--framework-accent) 94%,
      black
    );
  }

  .rg-actions :deep(.VPButton.alt) {
    border-color: var(--rg-border-hover);
    background: var(--rg-bg);
    color: var(--rg-text);
  }

  .rg-actions :deep(.VPButton.rg-hero-tertiary) {
    padding-inline: 8px;
    border-color: transparent;
    background: transparent;
  }

  .rg-actions :deep(.VPButton.alt:hover) {
    background: var(--rg-bg-2);
  }

  .rg-hero-install {
    margin-top: 0;
    gap: 8px;
    padding: 4px 5px 4px 11px;
    background: var(--rg-bg);
  }

  .rg-hero-install::before {
    content: '$' / '';
    color: var(--vp-c-text-2);
    font: 500 12px var(--vp-font-family-mono);
  }

  .rg-hero-install code {
    min-width: 0;
    font-size: clamp(10px, 2.8vw, 13px);
    overflow-wrap: anywhere;
    white-space: normal;
  }

  .rg-hero-install :deep(.VPButton) {
    min-height: 26px;
    padding: 0 8px;
    border-color: var(--rg-border);
    border-radius: 6px;
    background: var(--rg-bg-2);
    color: var(--rg-text);
    font-size: 10px;
    font-weight: 500;
    line-height: 24px;
  }

  .rg-hero-install :deep(.VPButton:hover) {
    border-color: var(--framework-accent-text);
  }
}

.dark .rg-hero-framework-page :deep(.rg-hero-title em) {
  color: var(--framework-accent);
}

.rg-hero-framework-page::before,
.dark .rg-hero-framework-page::before {
  background-image: radial-gradient(
    color-mix(in srgb, var(--rg-text) 17%, transparent) 0.9px,
    transparent 0.9px
  );
}

.rg-hero-framework-label {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  color: var(--vp-c-text-2);
  font-size: 13px;

  strong {
    color: var(--vp-c-text-1);
    font-weight: 500;
  }
}

.rg-hero-framework-icon {
  display: grid;
  width: 30px;
  height: 30px;
  place-items: center;
  border: 1px solid var(--rg-border);
  border-radius: 9px;
  background: var(--rg-bg-2);
}

@media (min-width: 961px) {
  .rg-hero-framework-page .rg-hero-grid {
    grid-template-columns: minmax(0, 0.43fr) minmax(0, 0.57fr);
  }

  .rg-hero-framework-page :deep(.rg-hero-title) {
    text-wrap: pretty;
  }

  .rg-hero-framework-page :deep(.rg-hero-title em) {
    white-space: nowrap;
  }
}
</style>
