<template>
  <section class="rg-build" aria-labelledby="rg-build-title">
    <div class="rg-container">
      <div class="rg-build-panel">
        <header class="rg-build-heading">
          <h2 id="rg-build-title" class="rg-section-title">
            {{ section.title }}
          </h2>
          <p class="rg-section-desc">{{ section.description }}</p>
        </header>

        <div class="rg-build-options">
          <div
            v-for="option in section.options"
            :key="option.title"
            class="rg-build-option"
            :class="{
              'rg-build-option--featured': option.icon === 'circleCheck',
            }"
          >
            <header>
              <h3>
                <component
                  :is="headerIcons[option.headerIcon]"
                  class="rg-build-card-icon"
                  aria-hidden="true"
                />
                <span>{{ option.title }}</span>
              </h3>
            </header>

            <ul role="list">
              <li v-for="item in option.items" :key="item">
                <FontAwesomeSvgIcon :name="option.icon" class="rg-build-icon" />
                <span>{{ item }}</span>
              </li>
            </ul>
            <p v-if="option.note" class="rg-build-note">
              <FontAwesomeSvgIcon name="starOutline" />
              <span>{{ option.note }}</span>
            </p>
          </div>
        </div>

        <a class="rg-build-link" :href="linkOf(section.action.link)">
          {{ section.action.text }}
          <FontAwesomeSvgIcon name="arrowRight" />
        </a>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import ExcavatorIcon from '../images/excavator.svg?component';
import PersonDiggingIcon from '../images/person-digging.svg?component';
import FontAwesomeSvgIcon from './FontAwesomeSvgIcon.vue';
import { useHomeV2Links } from './homeV2Utils';

const { linkOf } = useHomeV2Links();
const headerIcons = {
  personDigging: PersonDiggingIcon,
  excavator: ExcavatorIcon,
};

defineProps<{
  section: {
    title: string;
    description: string;
    options: {
      title: string;
      icon: 'tool' | 'circleCheck';
      headerIcon: keyof typeof headerIcons;
      items: string[];
      note?: string;
    }[];
    action: { text: string; link: string };
  };
}>();
</script>

<style scoped lang="scss">
.rg-build {
  padding-block-start: clamp(24px, 4vw, 56px);
}

.rg-build > .rg-container::after {
  display: block;
  margin-block-start: 24px;
  border-block-end: 1px solid var(--rg-border);
  content: '';
}

.rg-build-panel {
  padding: clamp(16px, 4vw, 48px);
  padding-block-end: 0;
}

.rg-build-heading {
  margin-bottom: clamp(24px, 3vw, 36px);
  text-align: center;

  h2 {
    text-wrap: balance;
  }

  p {
    max-width: 640px;
    text-wrap: pretty;
  }
}

.rg-build-options {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.rg-build-option {
  padding: clamp(16px, 3vw, 28px);
  border: 1px solid var(--rg-border);
  border-radius: 16px;
  background: var(--rg-bg);

  header {
    padding-bottom: 16px;
    border-bottom: 1px solid var(--rg-border);
  }

  h3,
  li,
  .rg-build-note {
    display: grid;
    grid-template-columns: 22px minmax(0, 1fr);
    column-gap: 8px;

    > :first-child {
      justify-self: center;
    }
  }

  h3 {
    align-items: center;
    margin: 0;
    font-size: 18px;
    font-weight: 500;
    line-height: 1.3;
    letter-spacing: -0.02em;
  }

  ul {
    display: grid;
    gap: 12px;
    margin: 18px 0 0;
    padding: 0;
    list-style: none;
  }

  li {
    font-size: 15px;
    line-height: 1.5;
  }
}

.rg-build-option--featured {
  --rg-build-card-bg: var(--rg-featured-card-start);
  --rg-build-card-foreground: color-mix(
    in srgb,
    var(--rg-font-green) 68%,
    var(--rg-text)
  );
  --rg-build-card-accent: color-mix(
    in srgb,
    var(--rg-font-green) 30%,
    var(--rg-bg)
  );
  border: 0;
  background: var(--rg-featured-card-gradient);

  header {
    border-color: var(--rg-green-border);
  }
}

.rg-build .rg-build-card-icon {
  width: 22px;
  height: 22px;

  :deep(.construction-primary) {
    fill: var(
      --rg-build-card-foreground,
      color-mix(in srgb, var(--vp-c-indigo-1) 42%, var(--rg-text))
    );
  }

  :deep(.construction-secondary) {
    fill: var(
      --rg-build-card-accent,
      color-mix(in srgb, var(--rg-text-2) 55%, var(--rg-bg))
    );
  }

  :deep(.excavator-divider) {
    stroke: var(--rg-build-card-bg, var(--rg-bg));
  }
}

.rg-build .rg-build-icon {
  width: 15px;
  height: 15px;
  margin-top: 4px;
  color: var(--rg-text-2);

  :deep(.tool-wrench) {
    fill: color-mix(in srgb, var(--rg-text-2) 55%, var(--rg-bg));
  }

  :deep(.tool-screwdriver) {
    fill: color-mix(in srgb, var(--vp-c-indigo-1) 42%, var(--rg-text));
  }

  :deep(.check-disc) {
    fill: color-mix(in srgb, currentColor 30%, var(--rg-bg));
  }

  :deep(.check-mark) {
    fill: color-mix(in srgb, currentColor 68%, var(--rg-text));
  }
}

.rg-build .rg-build-option--featured .rg-build-icon,
.rg-build-link {
  color: var(--rg-font-green);
}

.rg-build-link {
  display: flex;
  align-items: center;
  gap: 8px;
  width: fit-content;
  min-height: 44px;
  margin: 16px auto -8px;
  font-size: 14px;
  font-weight: 500;

  &:hover {
    text-decoration: underline;
    text-underline-offset: 3px;
  }

  .fa-svg-icon {
    width: 12px;
    height: 12px;
  }
}

.rg-build-note {
  margin: 14px 0 0;
  padding-block-start: 12px;
  border-block-start: 1px solid var(--rg-green-border);
  color: var(--rg-text-2);
  font-size: 13px;
  line-height: 1.5;
  text-wrap: pretty;

  .fa-svg-icon {
    width: 14px;
    height: 14px;
    margin-top: 2px;
    color: var(--rg-font-green);
  }
}

.rg-build :deep(.fa-svg-icon svg) {
  fill: currentColor;
}

@media (max-width: 720px) {
  .rg-build-options {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
