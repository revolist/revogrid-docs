<template>
  <section
    id="coding-agents"
    class="rg-section rg-coding-agents"
    aria-labelledby="rg-coding-agents-title"
  >
    <div class="rg-container">
      <header class="rg-coding-agents-header">
        <div>
          <h2 id="rg-coding-agents-title">{{ section.title }}</h2>
          <p>
            {{ section.description }} Connect
            <a class="rg-product-link" :href="linkOf('/guide/mcp')">MCP</a>
            for version-aware
            <a class="rg-product-link" :href="linkOf('/guide/api/revoGrid')"
              >API references</a
            >
            and migration notes.
          </p>
        </div>
        <a
          class="rg-btn rg-btn-secondary rg-coding-agents-action"
          :href="linkOf(section.action.link)"
        >
          {{ section.action.text }}
          <HomeChevron />
        </a>
      </header>
      <div v-if="section.benchmark" class="rg-agent-benchmark">
        <h3 id="rg-agent-benchmark-title">{{ section.benchmark.title }}</h3>
        <dl
          aria-labelledby="rg-agent-benchmark-title"
          class="rg-agent-benchmark-results"
        >
          <div v-for="result in section.benchmark.results" :key="result.label">
            <dt>{{ result.label }}</dt>
            <dd>{{ result.score }}</dd>
          </div>
        </dl>
        <div class="rg-agent-benchmark-footer">
          <p>{{ section.benchmark.scope }}</p>
          <a
            class="rg-product-link"
            :href="linkOf(section.benchmark.action.link)"
          >
            {{ section.benchmark.action.text }}
          </a>
        </div>
      </div>
      <h3 id="rg-supported-agents-title" class="rg-supported-agents-title">
        {{ section.agentsLabel }}
      </h3>
      <ul
        class="rg-coding-agents-list"
        aria-labelledby="rg-supported-agents-title"
      >
        <li v-for="agent in agents" :key="agent.name">
          <a class="rg-coding-agent-link" :href="linkOf(agent.link)">
            <span class="rg-coding-agent-mark" aria-hidden="true">
              <span
                :style="{ '--rg-agent-icon': `url(${linkOf(agent.icon)})` }"
              />
            </span>
            <span>{{ agent.name }}</span>
            <HomeChevron />
          </a>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup lang="ts">
import HomeChevron from './HomeChevron.vue';
import { useHomeV2Links } from './homeV2Utils';

defineProps<{
  section: {
    title: string;
    description: string;
    action: { text: string; link: string };
    benchmark?: {
      title: string;
      results: { label: string; score: string }[];
      scope: string;
      action: { text: string; link: string };
    };
    agentsLabel: string;
  };
  agents: { name: string; icon: string; link: string }[];
}>();

const { linkOf } = useHomeV2Links();
</script>

<style scoped>
.rg-coding-agents {
  padding-block: clamp(32px, 5vw, 64px);
  scroll-margin-top: calc(var(--vp-nav-height) + 12px);
}

.rg-coding-agents-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px 32px;
  margin-bottom: 20px;
}

.rg-coding-agents-header h2 {
  color: var(--rg-text);
  font-size: clamp(24px, 3vw, 34px);
  font-weight: 400;
  letter-spacing: -0.035em;
  line-height: 1.15;
}

.rg-coding-agents-header p {
  max-width: 62ch;
  margin-top: 8px;
  color: var(--rg-text-2);
  font-size: 15px;
  line-height: 1.6;
}

.rg-coding-agents-action {
  flex-shrink: 0;
  gap: 8px;
}

.rg-agent-benchmark {
  margin-block-end: 24px;
  padding: clamp(14px, 2vw, 24px);
  border: 1px solid var(--rg-border);
  border-radius: 12px;
  background: var(--rg-bg-2);
}

.rg-agent-benchmark h3,
.rg-supported-agents-title {
  color: var(--rg-text);
  font-size: 15px;
  font-weight: 600;
  line-height: 1.4;
}

.rg-agent-benchmark-results {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 12px;
  margin-block: 16px;
  padding: 0;
}

.rg-agent-benchmark-results > div {
  min-width: 0;
  padding-inline-start: 14px;
  border-inline-start: 1px solid var(--rg-border-hover);
}

.rg-agent-benchmark-results dt {
  color: var(--rg-text-2);
  font-size: 14px;
  line-height: 1.4;
}

.rg-agent-benchmark-results dd {
  margin: 4px 0 0;
  color: var(--rg-text);
  font-size: clamp(24px, 3vw, 32px);
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  line-height: 1.2;
}

.rg-agent-benchmark-footer {
  display: flex;
  align-items: flex-start;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px 24px;
  font-size: 14px;
  line-height: 1.5;
}

.rg-agent-benchmark-footer p {
  flex: 1 1 60ch;
  color: var(--rg-text-2);
}

.rg-supported-agents-title {
  margin-block-end: 10px;
}

.rg-coding-agents-header a:focus-visible,
.rg-agent-benchmark a:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: 3px;
}

.rg-coding-agents-list {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1px;
  overflow: hidden;
  margin: 0;
  padding: 0;
  border: 1px solid var(--rg-border);
  border-radius: 12px;
  background: var(--rg-border);
  list-style: none;
}

.rg-coding-agent-link {
  display: flex;
  align-items: center;
  gap: 10px;
  min-height: 64px;
  height: 100%;
  padding: 10px 14px;
  background: var(--rg-bg);
  color: var(--rg-text);
  font-size: 14px;
  font-weight: 500;
  line-height: 1.3;
  text-decoration: none;
}

.rg-coding-agent-link:hover {
  background: var(--rg-bg-2);
}

.rg-coding-agent-link:focus-visible {
  outline: 2px solid var(--vp-c-brand-1);
  outline-offset: -3px;
}

.rg-coding-agent-link :deep(.rg-chevron) {
  flex: none;
  margin-inline-start: auto;
  color: var(--rg-text-2);
}

.rg-coding-agent-mark {
  display: grid;
  flex: 0 0 32px;
  height: 32px;
  place-items: center;
  border-radius: 8px;
  background: var(--rg-bg-2);
}

.rg-coding-agent-mark span {
  width: 18px;
  height: 18px;
  background: currentColor;
  mask: var(--rg-agent-icon) center / contain no-repeat;
}

@media (max-width: 720px) {
  .rg-coding-agents-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .rg-agent-benchmark-results,
  .rg-coding-agents-list {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 380px) {
  .rg-coding-agent-link {
    gap: 6px;
    padding-inline: 8px;
    font-size: 13px;
  }
}
</style>
