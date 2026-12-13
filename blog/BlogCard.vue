<template>
  <article class="blog-card" :class="{ 'blog-card--featured': featured }">
    <a
      class="blog-card__link"
      :href="withBase(post.url)"
      :aria-labelledby="`post-${id}`"
    >
      <div class="blog-card__media" :data-topic="post.topic">
        <img
          :src="withBase(post.image)"
          :alt="post.imageAlt"
          :loading="featured ? 'eager' : 'lazy'"
          :fetchpriority="featured ? 'high' : 'auto'"
          decoding="async"
          width="960"
          height="540"
        />
      </div>
      <div class="blog-card__content">
        <div class="blog-card__eyebrow" :data-theme="isDark ? 'dark' : 'light'">
          <UiBadge
            class="blog-card__topic"
            :variant="topicColor ? 'accent' : 'neutral'"
            shape="rounded"
            :style="{ '--product-color': topicColor }"
          >
            <BlogTopicIcon :topic="post.topic" />
            {{ featured ? 'Featured article' : post.topic }}
          </UiBadge>
        </div>
        <component
          :is="featured ? 'h2' : (heading ?? 'h3')"
          :id="`post-${id}`"
          class="blog-card__title ignore-header"
          >{{ post.cardTitle }}</component
        >
        <p>{{ post.excerpt }}</p>
        <div class="blog-card__footer">
          <span>{{ post.readingTime }}</span
          ><span aria-hidden="true">·</span>
          <time v-if="post.date" :datetime="post.date">{{
            post.dateLabel
          }}</time>
          <span v-else>Engineering guide</span>
          <span class="blog-card__arrow" aria-hidden="true">→</span>
        </div>
      </div>
    </a>
  </article>
</template>
<script setup lang="ts">
import { computed } from 'vue';
import { useData, withBase } from 'vitepress';
import { VueBadge as UiBadge } from '@revolist/ui/vue-badge';
import '@revolist/ui/styles.css';
import { productColors } from '../.vitepress/theme/productColors';
import { blogProductViews, type BlogPost } from './blog';
import BlogTopicIcon from './BlogTopicIcon.vue';
const props = defineProps<{
  post: BlogPost;
  featured?: boolean;
  heading?: 'h3' | 'h4';
}>();
const { isDark } = useData();
const topicColor = computed(() => {
  const view = blogProductViews[props.post.topic];
  return view && productColors[view];
});
const id = computed(
  () =>
    `${props.featured ? 'featured-' : ''}${props.post.url.split('/').pop()}`,
);
</script>
<style>
.blog-page,
.blog-article-page {
  --blog-accent: #087757;
}
.dark .blog-page,
.dark .blog-article-page {
  --blog-accent: #4bddaf;
}

.blog-card {
  border: 1px solid var(--vp-c-divider);
  border-radius: 16px;
  background: var(--vp-c-bg);
  overflow: hidden;
  min-width: 0;
  transition:
    border-color 0.18s,
    box-shadow 0.18s;
}
.blog-card:hover {
  border-color: var(--blog-accent, var(--vp-c-brand-1));
  box-shadow: 0 8px 24px rgb(0 0 0 / 5%);
}
.blog-card__link {
  display: flex;
  height: 100%;
  flex-direction: column;
  color: var(--vp-c-text-1) !important;
  text-decoration: none !important;
}
.blog-card__link:focus-visible {
  outline: 3px solid var(--vp-c-brand-1);
  outline-offset: -4px;
  border-radius: 15px;
}
.blog-card__media {
  display: flex;
  align-items: center;
  aspect-ratio: 16 / 9;
  background: #fff;
  border-block-end: 1px solid var(--vp-c-divider);
  overflow: hidden;
}
.blog-card__media img {
  width: 100%;
  height: 100%;
  object-fit: contain;
  margin: 0;
}
.blog-card__content {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 12px;
  padding: 24px;
  min-width: 0;
  font-weight: 500;
}
.blog-card__eyebrow {
  display: flex;
  align-items: center;
  font-size: 12px;
  letter-spacing: 0.055em;
  text-transform: uppercase;
  color: var(--blog-accent, var(--vp-c-brand-1));
}
.blog-card__eyebrow .blog-card__topic.rv-badge {
  --rv-ui-selected-bg: color-mix(
    in srgb,
    var(--product-color) 12%,
    var(--vp-c-bg)
  );
  --rv-ui-selected-accent-fg: color-mix(
    in srgb,
    var(--product-color) 65%,
    var(--vp-c-text-1)
  );
  gap: 5px;
  font-size: 10px;
}
.blog-card__topic > .showcase-view-icon {
  width: calc(1.25em - 1px);
  height: calc(1.25em - 1px);
}
.blog-card__eyebrow .blog-card__topic > .blog-updates-icon {
  width: calc(1.05em - 1px);
  height: calc(1.05em - 1px);
}
.blog-card__content .blog-card__title {
  border: 0;
  padding: 0;
  margin: 0;
  font-size: 21px;
  line-height: 1.35;
  font-weight: inherit;
  letter-spacing: -0.025em;
  overflow-wrap: break-word;
}
.blog-card__content p {
  color: var(--vp-c-text-2);
  margin: 0;
  font-size: 14px;
  line-height: 1.65;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.blog-card__footer {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  align-items: center;
  color: var(--vp-c-text-2);
  font-size: 12px;
  margin-top: auto;
  padding-top: 12px;
}
.blog-card__footer time {
  font-weight: 400;
}
.blog-card__arrow {
  margin-left: auto;
  color: var(--blog-accent, var(--vp-c-brand-1));
  font-size: 14px;
}
.blog-card--featured {
  background: transparent;
}
.blog-card--featured .blog-card__link {
  display: grid;
  grid-template-columns: 1.15fr 1fr;
}
.blog-card--featured .blog-card__media {
  aspect-ratio: auto;
  min-height: 330px;
  border-block-end: 0;
  border-inline-end: 1px solid var(--vp-c-divider);
}
.blog-card--featured .blog-card__content {
  padding: 36px;
  justify-content: center;
  gap: 18px;
}
.blog-card--featured .blog-card__content h2 {
  font-size: clamp(25px, 3vw, 34px);
  line-height: 1.2;
}
.blog-card--featured .blog-card__content p {
  font-size: 16px;
}
.blog-card--featured .blog-card__footer {
  margin-top: 0;
}
@media (max-width: 700px) {
  .blog-card--featured .blog-card__link {
    grid-template-columns: 1fr;
  }
  .blog-card--featured .blog-card__media {
    min-height: 0;
    aspect-ratio: 16 / 9;
    border-block-end: 1px solid var(--vp-c-divider);
    border-inline-end: 0;
  }
  .blog-card--featured .blog-card__content {
    padding: 24px;
  }
  .blog-card__content {
    padding: 22px;
  }
}
@media (prefers-reduced-motion: reduce) {
  .blog-card {
    transition: none;
  }
}
</style>
