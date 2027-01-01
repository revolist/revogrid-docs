<template>
  <section
    class="rg-section rg-faq-section"
    :class="{ 'rg-faq-section--article': articleLayout }"
    :aria-labelledby="headingId"
  >
    <div class="rg-container">
      <slot name="heading">
        <h2 v-if="articleLayout" :id="headingId">{{ section?.title }}</h2>
        <HomeSectionHeader v-else :section="section" :title-id="headingId" />
      </slot>
      <div class="rg-faq-list">
        <div
          v-for="(item, index) in section?.items"
          :key="item.q"
          :id="item.anchor || undefined"
          class="rg-faq-item"
          :class="{ open: openFaqs[index] }"
        >
          <button
            type="button"
            :aria-expanded="!!openFaqs[index]"
            :aria-controls="`${faqId}-answer-${index}`"
            @click="toggleFaq(index)"
          >
            <span>{{ item.q }}</span>
            <span aria-hidden="true">+</span>
          </button>
          <div
            v-show="openFaqs[index]"
            :id="`${faqId}-answer-${index}`"
            class="rg-faq-answer"
          >
            <slot :name="`answer-${index}`"
              ><div v-html="answerHtml(item)"></div
            ></slot>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<script lang="ts" setup>
import { computed, onMounted, onUnmounted, ref, useId } from 'vue';
import HomeSectionHeader from './HomeSectionHeader.vue';
import {
  linkProductMentions,
  type HomeV2Record,
  useHomeV2Links,
} from './homeV2Utils';

interface FaqItem {
  q: string;
  a?: string;
  anchor?: string | null;
  answerIsHtml?: boolean;
}

const props = defineProps<{
  section?: HomeV2Record & { items?: FaqItem[] };
  answersAreHtml?: boolean;
  headingAnchor?: string;
  articleLayout?: boolean;
}>();

const faqId = useId();
const headingId = computed(() => props.headingAnchor ?? `${faqId}-heading`);
const openFaqs = ref<Record<number, boolean>>({ 0: true });
const { linkOf } = useHomeV2Links();

function answerHtml(item: FaqItem) {
  return props.answersAreHtml || item.answerIsHtml
    ? (item.a ?? '')
    : linkProductMentions(item.a, linkOf);
}

function openLinkedQuestion() {
  const index =
    props.section?.items?.findIndex(
      (item) =>
        item.anchor &&
        `#${encodeURIComponent(item.anchor)}` === window.location.hash,
    ) ?? -1;
  if (index >= 0) openFaqs.value = { ...openFaqs.value, [index]: true };
}
onMounted(() => {
  openLinkedQuestion();
  window.addEventListener('hashchange', openLinkedQuestion);
});
onUnmounted(() => window.removeEventListener('hashchange', openLinkedQuestion));

function toggleFaq(index: number) {
  openFaqs.value = {
    ...openFaqs.value,
    [index]: !openFaqs.value[index],
  };
}
</script>

<style scoped>
.rg-faq-section {
  padding: 88px 0;
}
.rg-faq-section.rg-faq-section--band {
  padding: 34px 0 74px;
  background: var(--rg-faq-band-bg, var(--rg-bg-2));
  border-top: 1px solid var(--rg-border);
  border-bottom: 1px solid var(--rg-faq-band-border, var(--rg-border));
}
.rg-faq-section .rg-container {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 24px;
}
.rg-faq-section :deep(.rg-section-header) {
  text-align: center;
  margin-bottom: 56px;
}
.rg-faq-section :deep(.rg-section-label) {
  color: var(--rg-font-green, var(--vp-c-brand-1));
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  margin-bottom: 12px;
}
.rg-faq-section :deep(.rg-section-title) {
  border: 0;
  padding: 0;
  color: var(--rg-text, var(--vp-c-text-1));
  font-size: clamp(26px, 3vw, 38px);
  font-weight: 500;
  line-height: 1.14;
  letter-spacing: -0.02em;
  margin: 0 0 14px;
}
.rg-faq-list {
  max-width: 760px;
  margin: 0 auto;
}
.rg-faq-section--article {
  padding: 0;
}
.rg-faq-section--article .rg-container {
  max-width: none;
  padding: 0;
}
.rg-faq-section--article .rg-faq-list {
  max-width: none;
}
.rg-faq-item {
  border-bottom: 1px solid var(--rg-border, var(--vp-c-divider));
}
.rg-faq-section--article .rg-faq-item:last-child {
  border-bottom: 0;
}
.rg-faq-item button {
  width: 100%;
  background: transparent;
  border: 0;
  color: var(--rg-text, var(--vp-c-text-1));
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  padding: 20px 0;
  font: inherit;
  font-size: 16px;
  font-weight: 600;
  text-align: left;
}
.rg-faq-item button span:last-child {
  color: var(--rg-text-3, var(--vp-c-text-3));
  font-size: 20px;
  transition: transform 0.18s;
}
.rg-faq-answer {
  color: var(--rg-text-2, var(--vp-c-text-2));
  line-height: 1.65;
  margin: 0;
  padding-bottom: 20px;
}
.rg-faq-item.open button span:last-child {
  color: var(--rg-font-green, var(--vp-c-brand-1));
  transform: rotate(45deg);
}
.rg-faq-answer :deep(a) {
  color: var(--rg-font-green, var(--vp-c-brand-1));
  text-decoration: underline;
  text-underline-offset: 3px;
}
.rg-faq-item button:focus-visible {
  outline: 2px solid var(--rg-font-green, var(--vp-c-brand-1));
  outline-offset: 3px;
}
@media (prefers-reduced-motion: reduce) {
  .rg-faq-item button span:last-child {
    transition: none;
  }
}
</style>
