<template>
  <section
    class="rg-hero"
    aria-labelledby="rg-hero-title"
    @focusin="heroFocused = true"
    @focusout="onHeroFocusOut"
  >
    <div class="rg-container rg-hero-grid">
      <div class="rg-hero-copy">
        <div class="rg-hero-eyebrow">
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
        <p class="rg-hero-sub" v-html="heroTagline"></p>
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
        <div v-else-if="hero?.frameworks?.length" class="rg-frameworks">
          <span class="rg-frameworks-label">{{
            hero?.frameworksLabel ?? 'Works with'
          }}</span>
          <a
            v-for="fw in hero?.frameworks"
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
      </div>

      <div class="rg-hero-preview">
        <HomeHeroShowcase
          v-if="hero?.showcase"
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
import HomeChevron from './HomeChevron.vue';
import HomeHeroHeadline from './hero/HomeHeroHeadline.vue';
import HomeHeroShowcase from './hero/showcase/HomeHeroShowcase.vue';
import {
  escapeHtml,
  linkProductMentions,
  type HomeV2Record,
  useHomeV2Links,
} from './homeV2Utils';

const HomeHero = defineAsyncComponent(() => import('./hero/HomeHeroDemos.vue'));

const props = defineProps<{
  hero?: HomeV2Record;
}>();

const { linkOf } = useHomeV2Links();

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

const performanceClaim = '60fps, 3x less memory.';
const heroTagline = computed(() => {
  const tagline = linkProductMentions(props.hero?.tagline, linkOf);
  const label = escapeHtml(performanceClaim);
  const href = escapeHtml(linkOf('/benchmarks'));

  const claimIndex = tagline.indexOf(label);
  if (claimIndex < 0) return tagline;

  return `<span class="rg-hero-performance">${tagline.slice(0, claimIndex)}<a class="rg-product-link" href="${href}">${label}</a><br></span>${tagline.slice(claimIndex + label.length).trimStart()}`;
});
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
.rg-hero,
.rg-hero :deep([data-product='0']) {
  --hero-product-fill: #e0f5eb;
  --hero-product-ink: #087f55;
  --hero-product-icon-detail: #14a782;
}
.rg-hero :deep([data-product='1']) {
  --hero-product-fill: #ece7ff;
  --hero-product-ink: #6245cb;
  --hero-product-icon-detail: #a166e4;
}
.rg-hero :deep([data-product='2']) {
  --hero-product-fill: #e3efff;
  --hero-product-ink: #266fc2;
  --hero-product-icon-detail: #0e9fb7;
}
.rg-hero :deep([data-product='3']) {
  --hero-product-fill: #ffecd9;
  --hero-product-ink: #a85513;
  --hero-product-icon-detail: #e98536;
}
.rg-hero :deep([data-product='4']) {
  --hero-product-fill: #fce4f4;
  --hero-product-ink: #ae307d;
  --hero-product-icon-detail: #d65b9f;
}
.rg-hero :deep([data-product='5']) {
  --hero-product-fill: #e1f2fa;
  --hero-product-ink: #176a91;
  --hero-product-icon-detail: #15a69d;
}

.rg-hero :deep([data-product]) {
  --hero-selection-fill: var(--hero-product-fill);
  --hero-selection-ink: var(--hero-product-ink);
}
.dark .rg-hero :deep([data-product]) {
  --hero-selection-fill: color-mix(
    in srgb,
    var(--hero-product-fill) 12%,
    #17191d
  );
  --hero-selection-ink: color-mix(
    in srgb,
    var(--hero-product-ink) 55%,
    #f0f3f8
  );
}

.rg-hero {
  position: relative;
  isolation: isolate;
  padding: 56px 0 28px;
}

.rg-hero::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  background-image: radial-gradient(
    circle,
    rgb(15 23 42 / 16%) 1.2px,
    transparent 1.2px
  );
  background-size: 24px 24px;
  mask-image: linear-gradient(to top, #000, transparent);
}

.dark .rg-hero::before {
  background-image: radial-gradient(
    circle,
    rgb(255 255 255 / 16%) 1.2px,
    transparent 1.2px
  );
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

.rg-hero-eyebrow {
  color: var(--vp-c-brand-1);
  font-size: 12px;
  font-weight: 650;
  letter-spacing: 1.8px;
  text-transform: uppercase;
}

.rg-hero-sub {
  max-width: 820px;
  margin: auto;
  color: var(--vp-c-text-2);
  font-size: 16px;
  line-height: 1.8;
  padding: 10px 0;
}

.rg-actions,
.rg-frameworks {
  justify-content: center;
}

.rg-actions {
  gap: 12px;
  margin: 16px 0;
}

.rg-actions :deep(.VPButton) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.rg-frameworks {
  margin-top: 0;
  gap: 8px 18px;
}

.rg-frameworks-label {
  display: none;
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
  .rg-hero-sub :deep(.rg-hero-performance) {
    display: none;
  }

  .rg-hero {
    padding-top: 56px;
  }

  .rg-hero:has(.rg-hero-showcase) {
    padding-bottom: 0;
  }

  .rg-hero-sub {
    font-size: 16px;
  }
  .rg-actions {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 8px;
  }
  .rg-actions :deep(.VPButton) {
    min-height: 44px;
    padding-inline: 8px;
    font-size: 12px;
  }
  .rg-frameworks {
    gap: 8px;
  }
  .rg-framework {
    font-size: 11px;
  }

  .rg-hero-showcase {
    margin-inline: calc(-1 * var(--hero-gutter));
    border-inline: 0;
    border-radius: 0;
  }
}
</style>
