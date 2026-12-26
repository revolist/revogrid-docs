<template>
  <HomeFaq
    v-if="faq.items.length"
    :id="id"
    class="commercial-faq"
    :section="section"
    :heading-anchor="headingAnchor"
    :article-layout="isArticle"
    answers-are-html
  >
    <template v-if="$slots.heading" #heading><slot name="heading" /></template>
    <template v-for="(_, name) in answerSlots" :key="name" #[name]
      ><slot :name="name"
    /></template>
  </HomeFaq>
</template>
<script setup lang="ts">
import { computed, useSlots } from 'vue';
import { useData } from 'vitepress';
import HomeFaq from '../.vitepress/theme/home-v2/HomeFaq.vue';
interface CommercialFaqItem {
  q: string;
  a?: string;
  anchor?: string | null;
}
interface CommercialFaqData {
  heading?: string;
  items?: CommercialFaqItem[];
}
const props = withDefaults(
  defineProps<{
    data?: CommercialFaqData;
    id?: string;
    headingAnchor?: string;
  }>(),
  { data: undefined, id: 'commercial-faq' },
);
const { frontmatter } = useData();
const isArticle = computed(
  () =>
    frontmatter.value.pageClass?.split(/\s+/).includes('blog-article-page') ??
    false,
);
const slots = useSlots();
const faq = computed(() => {
  const source =
    props.data ?? (frontmatter.value.faq as CommercialFaqData | undefined);
  return { heading: source?.heading, items: source?.items ?? [] };
});
const section = computed(() => ({
  label: 'FAQ',
  title: faq.value.heading || 'Frequently asked questions',
  items: faq.value.items,
}));
const answerSlots = computed(() =>
  Object.fromEntries(
    Object.entries(slots).filter(([name]) => name.startsWith('answer-')),
  ),
);
</script>
