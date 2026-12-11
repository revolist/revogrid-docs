<script setup lang="ts">
import Icon from '../../../.vitepress/theme/home-v2/FontAwesomeSvgIcon.vue';
import type { TourCopy } from './copy';

defineProps<{
  copy: TourCopy['table'];
  variance: boolean;
  cursorView?: string;
}>();
</script>

<template>
  <div class="field-strip">
    <dl class="field-groups">
      <div>
        <dt>{{ copy.rows }}</dt>
        <dd>
          <span class="field-chip"
            ><Icon name="gripVertical" />{{ copy.workstream }}</span
          >
          <Icon name="chevronRight" />
          <span class="field-chip"
            ><Icon name="gripVertical" />{{ copy.region }}</span
          >
        </dd>
      </div>
      <div>
        <dt>{{ copy.columns }}</dt>
        <dd>
          <span
            class="field-chip"
            :class="{ 'field-chip-active': !variance }"
            :data-showcase-focus="!variance ? cursorView : undefined"
          >
            <Icon name="gripVertical" />{{ copy.quarter }}
          </span>
        </dd>
      </div>
      <div>
        <dt>{{ copy.values }}</dt>
        <dd>
          <span
            class="field-chip"
            :class="{ 'field-chip-active': variance }"
            :data-showcase-focus="variance ? cursorView : undefined"
          >
            <span class="field-operator" aria-hidden="true">{{
              variance ? 'Δ' : 'Σ'
            }}</span>
            {{ variance ? copy.varianceColumn : copy.budget }}
          </span>
        </dd>
      </div>
    </dl>
    <div v-if="variance" class="variance-key">
      <span>{{ copy.under }}</span>
      <i aria-hidden="true" />
      <span>{{ copy.over }}</span>
    </div>
  </div>
</template>

<style scoped>
.field-strip {
  min-height: 51px;
  padding: 8px 14px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 7px 12px;
  background: var(--preview-surface);
  border-bottom: 1px solid var(--preview-rule);
  color: var(--preview-muted);
  font-size: 12px;
}
.field-groups {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px 10px;
  margin: 0;
}
.field-groups > div,
.field-groups dd,
.field-chip,
.variance-key {
  display: flex;
  align-items: center;
  gap: 7px;
  white-space: nowrap;
}
.field-groups > div + div {
  padding-inline-start: 10px;
  border-inline-start: 1px solid var(--preview-line);
}
.field-groups dd {
  margin: 0;
}
.field-chip {
  min-height: 28px;
  padding: 2px 8px;
  border: 1px solid var(--preview-line);
  border-radius: 8px;
  color: var(--preview-ink);
}
.field-chip-active {
  border-color: var(--preview-accent);
}
.field-strip :deep(.fa-svg-icon) {
  width: 9px;
  height: 9px;
  color: var(--preview-muted);
}
.field-operator {
  color: var(--preview-accent);
  font-weight: 500;
}
.variance-key {
  font-size: 11px;
}
.variance-key i {
  width: 38px;
  height: 5px;
  border-radius: 3px;
  background: linear-gradient(
    90deg,
    var(--pivot-under),
    var(--preview-chrome),
    var(--pivot-over)
  );
}
@media (prefers-reduced-motion: no-preference) {
  .field-chip {
    animation: showcase-content-in 320ms var(--preview-ease) 50ms both;
  }
  .field-groups > div:nth-child(2) .field-chip {
    animation-delay: 110ms;
  }
  .field-groups > div:nth-child(3) .field-chip {
    animation-delay: 170ms;
  }
  .field-chip-active {
    animation-name: pivot-field-pop;
  }
}
@keyframes pivot-field-pop {
  from {
    opacity: 0;
    scale: 0.9;
  }
  65% {
    opacity: 1;
    scale: 1.04;
  }
}
@container hero-content (max-width: 520px) {
  .field-strip {
    padding-inline: 8px;
    font-size: 11px;
  }
  .field-groups {
    gap: 5px 9px;
  }
  .field-groups > div + div {
    border: 0;
    padding: 0;
  }
  .field-chip {
    min-height: 24px;
    padding-inline: 5px;
  }
}
</style>
