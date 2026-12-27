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
            to look up
            <a class="rg-product-link" :href="linkOf('/guide/api/revoGrid')">APIs</a>
            and migration notes while you work.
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
      <ul class="rg-coding-agents-list">
        <li v-for="agent in agents" :key="agent.name">
          <a class="rg-coding-agent-link" :href="linkOf(agent.link)">
            <span class="rg-coding-agent-mark" aria-hidden="true">
              <span :style="{ '--rg-agent-icon': `url(${linkOf(agent.icon)})` }" />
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
