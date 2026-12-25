<template>
  <section :id="id" class="integration" :aria-labelledby="`${id}-title`">
    <div class="integration__inner">
      <div class="integration__layout">
        <div class="integration__copy">
          <span class="integration__eyebrow">Developer integration</span>
          <h2 :id="`${id}-title`">{{ title }}</h2>
          <p>{{ description }}</p>
          <ClientOnly>
            <Stepper
              class="integration__steps"
              label="Getting started"
              orientation="vertical"
              :step="0"
              :steps="steps"
            >
              <template #stepDetails="{ index }">
                <div v-if="index === 0" class="integration__install-steps">
                  <div
                    v-for="command in installCommands"
                    :key="command.id"
                    class="integration__command-group"
                  >
                    <span class="integration__command-label">{{
                      command.label
                    }}</span>
                    <div class="integration__install">
                      <span class="integration__prompt" aria-hidden="true"
                        >$</span
                      >
                      <code
                        :class="
                          command.id === 'packages'
                            ? 'integration__install-line'
                            : 'integration__registry-line'
                        "
                        >{{ command.value }}</code
                      >
                      <button
                        type="button"
                        class="integration__copy-install"
                        :aria-label="
                          copied === command.id
                            ? 'Copied'
                            : `Copy ${command.label.toLowerCase()} command`
                        "
                        :title="
                          copied === command.id ? 'Copied' : 'Copy command'
                        "
                        @click="copyInstall(command.id, command.value)"
                      >
                        <FontAwesomeSvgIcon
                          :name="copied === command.id ? 'check' : 'copy'"
                        />
                      </button>
                    </div>
                  </div>
                  <a class="integration__trial-link" href="/trial"
                    >Trial setup details →</a
                  >
                  <span class="integration__copy-status" role="status">{{
                    copied ? 'Command copied' : ''
                  }}</span>
                </div>
              </template>
            </Stepper>
          </ClientOnly>
          <div class="integration__links">
            <ProDocButton :href="activeGuide" variant="secondary" arrow>{{
              guideLabel
            }}</ProDocButton>
            <ProDocButton
              :href="secondaryLink.href"
              variant="secondary"
              arrow
              >{{ secondaryLink.label }}</ProDocButton
            >
          </div>
        </div>
        <div class="integration__code">
          <SharedCodePanel
            v-model="activeFramework"
            class="integration__sample shared-code-panel--inset"
            :tabs="tabs"
          />
          <slot name="code-after" />
        </div>
      </div>
      <slot name="after" />
    </div>
  </section>
</template>
<script setup lang="ts">
import { computed, ref } from 'vue';
import { Stepper } from '@revolist/ui/vue';
import ProDocButton from '../../../pro/ProDocButton.vue';
import FontAwesomeSvgIcon from './FontAwesomeSvgIcon.vue';
import SharedCodePanel from './SharedCodePanel.vue';
import '@revolist/ui/styles.css';

const props = withDefaults(
  defineProps<{
    id: string;
    title: string;
    description: string;
    steps: { id: string; label: string; description: string }[];
    tabs: {
      id: string;
      label: string;
      lang: string;
      filename: string;
      package: string;
      guide: string;
      code: string;
    }[];
    secondaryLink: { href: string; label: string };
    guideLabel?: string;
    packageManager?: 'npm' | 'pnpm';
  }>(),
  { guideLabel: 'Getting started guide', packageManager: 'pnpm' },
);
const activeFramework = defineModel<string>({ required: true });
const active = computed(
  () =>
    props.tabs.find((tab) => tab.id === activeFramework.value) ?? props.tabs[0],
);
const activePackage = computed(() => active.value.package);
const activeGuide = computed(() => active.value.guide);
const installCommands = computed(() => [
  {
    id: 'registry',
    label: '1. Set the trial registry',
    value:
      'npm config set @revolist:registry \\\n  https://trial.rv-grid.com \\\n  --location=project',
  },
  {
    id: 'packages',
    label: '2. Install the packages',
    value: `${props.packageManager === 'npm' ? 'npm install' : 'pnpm add'} \\\n  ${activePackage.value} \\\n  @revolist/rv-pro-trial`,
  },
]);
const copied = ref('');
async function copyInstall(id: string, value: string) {
  try {
    await navigator.clipboard.writeText(value);
    copied.value = id;
    window.setTimeout(() => {
      if (copied.value === id) copied.value = '';
    }, 1400);
  } catch {
    copied.value = '';
  }
}
</script>
<style scoped>
.integration {
  background: var(--xl-bg, var(--rg-bg-2));
  color: var(--xl-text, var(--rg-text));
}
.integration__inner {
  max-width: 1200px;
  margin: auto;
  padding: 104px 40px;
}
.integration__layout {
  display: grid;
  grid-template-columns: minmax(0, 5fr) minmax(0, 7fr);
  gap: 64px;
  align-items: start;
}
.integration__code {
  min-width: 0;
}
.integration__sample {
  min-height: 286px;
}
.integration__sample :deep(.shiki) {
  min-height: 286px;
}
.integration__eyebrow {
  color: var(--xl-accent, var(--rg-font-green));
  font: 13px var(--vp-font-family-mono);
}
.integration h2 {
  margin: 10px 0 12px;
  padding: 0;
  border: 0;
  font-size: 36px;
  line-height: 44px;
  letter-spacing: -0.7px;
  font-weight: 500;
}
.integration__copy > p {
  margin: 0 0 40px;
  font-size: 16px;
  line-height: 26px;
  color: var(--xl-muted, var(--rg-text-2));
}
/* Keep VitePress typography and list rules from changing the UI stepper. */
.integration__copy :deep(.rv-stepper) {
  --rv-ui-accent: var(--xl-accent-strong, var(--rg-green));
  --rv-ui-text: var(--xl-text, var(--rg-text));
  --rv-ui-text-muted: var(--xl-muted, var(--rg-text-2));
  --rv-ui-surface: var(--xl-surface, var(--rg-bg));
  --rv-ui-border-strong: var(--xl-line, var(--rg-border));
  --rv-stepper-marker-size: 32px;
  --rv-stepper-inset: 0px;
}
.integration__copy
  :deep(.rv-stepper[data-orientation='vertical'] .rv-stepper-list > li > span) {
  align-items: flex-start;
  gap: 18px;
}
.integration__copy
  :deep(.rv-stepper-list > li[data-state='upcoming'] .rv-stepper-number) {
  background: var(--xl-surface, var(--rg-bg));
  border-color: var(--xl-accent, var(--rg-font-green));
  color: var(--xl-accent, var(--rg-font-green));
}
.integration__copy :deep(.rv-stepper-list > li:not(:last-child)::after) {
  background: var(--xl-line, var(--rg-border));
}
.integration__copy :deep(.rv-stepper [data-part='title']) {
  color: var(--xl-text, var(--rg-text));
  font-size: 16px;
  font-weight: 600;
  line-height: 32px;
}
.integration__copy :deep(.rv-stepper [data-part='description']) {
  color: var(--xl-muted, var(--rg-text-2));
  font-size: 14px;
  line-height: 22px;
}
.integration__copy :deep(.rv-stepper-step-details) {
  padding-inline-start: 50px !important;
}

.integration__copy :deep(.rv-stepper-list) {
  list-style: none;
  margin: 0;
  padding: 0;
}
.integration__copy :deep(.rv-stepper-list > li) {
  list-style: none;
  margin: 0;
}
.integration__install-steps {
  margin-top: 12px;
  min-width: 0;
}
.integration__command-group + .integration__command-group {
  margin-top: 12px;
}
.integration__command-label {
  display: block;
  color: var(--xl-muted, var(--rg-text-2));
  font-size: 12px;
  font-weight: 500;
}
.integration__install {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  max-width: 100%;
  margin-top: 5px;
  padding: 8px 10px;
  border: 0;
  border-radius: 6px;
  background: var(--xl-soft, var(--rg-bg-3));
  font: 12px/1.5 var(--vp-font-family-mono);
}
.integration__prompt {
  color: var(--xl-accent, var(--rg-font-green));
  font-weight: 600;
}
.integration__copy :deep(.integration__install-line),
.integration__copy :deep(.integration__registry-line) {
  min-width: 0;
  flex: 1 1 auto;
  white-space: pre;
  overflow-x: auto;
  padding: 0;
  border: 0;
  border-radius: 0;
  background: transparent;
  color: var(--xl-text, var(--rg-text));
  overflow-wrap: anywhere;
  font: inherit;
}
.integration__trial-link {
  display: inline-block;
  margin-top: 10px;
  color: var(--xl-accent, var(--rg-font-green));
  font-size: 12px;
  text-decoration: none;
}
.integration__copy-install {
  flex: none;
  display: inline-grid;
  place-items: center;
  padding: 2px;
  border: 0;
  background: transparent;
  color: var(--xl-muted, var(--rg-text-2));
  cursor: pointer;
}
.integration__copy-install:hover {
  color: var(--xl-accent, var(--rg-font-green));
}
.integration__copy-install:focus-visible {
  outline: 2px solid var(--xl-accent, var(--rg-font-green));
  outline-offset: 3px;
}
.integration__copy-install :deep(svg) {
  width: 14px;
  height: 14px;
}
.integration__copy-status {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
  white-space: nowrap;
}
.integration__links {
  display: flex;
  flex-wrap: wrap;
  gap: 22px;
  margin-top: 8px;
}
@media (max-width: 900px) {
  .integration__layout {
    grid-template-columns: minmax(0, 1fr);
    gap: 40px;
  }
}
@media (max-width: 600px) {
  .integration__inner {
    padding: 64px 16px;
  }
  .integration h2 {
    font-size: 30px;
    line-height: 38px;
  }
}
</style>
