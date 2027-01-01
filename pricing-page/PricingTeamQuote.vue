<template>
  <section class="team-quote" aria-labelledby="team-quote-title">
    <div class="team-quote-copy">
      <h2 id="team-quote-title">Buying for a team?</h2>
      <p>
        Request a written quotation if you need multiple developer seats, a
        purchase order, or procurement review.
      </p>
    </div>
    <div class="team-quote-actions">
      <VPButton
        class="team-quote-primary"
        tag="button"
        type="button"
        size="big"
        theme="brand"
        :disabled="!ready"
        @click="emit('request-quote')"
      >
        Request a team quote
      </VPButton>
      <ProDocButton :href="TEAM_QUOTE_EMAIL_HREF" variant="secondary">
        Open email draft
      </ProDocButton>
    </div>
  </section>
</template>

<script lang="ts" setup>
// The VitePress button renders its label on the server as well as after hydration.
import { onMounted, ref } from 'vue';
import { VPButton } from 'vitepress/theme';
import ProDocButton from '../pro/ProDocButton.vue';
import { TEAM_QUOTE_EMAIL_HREF } from '../pro/teamQuote';

const ready = ref(false);
onMounted(() => {
  ready.value = true;
});

const emit = defineEmits<{ (event: 'request-quote'): void }>();
</script>

<style lang="scss" scoped>
.team-quote {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 20px;
  margin: 28px 0 0;
  padding: clamp(18px, 3vw, 28px);
  border: 1px solid var(--pricing-panel-border);
  border-radius: var(--pricing-panel-radius);
  background: var(--pricing-panel-fill);
}

.team-quote-copy {
  h2 {
    margin: 0 0 8px;
    color: var(--rg-text);
    font-size: 20px;
    font-weight: 600;
    line-height: 1.3;
  }

  p {
    max-width: 470px;
    margin: 0;
    color: var(--rg-text-2);
    font-size: 14px;
    line-height: 1.55;
  }
}

.team-quote-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 10px;

  :deep(.team-quote-primary),
  :deep(.rg-btn) {
    min-height: 44px;
  }
}

@media (max-width: 820px) {
  .team-quote {
    grid-template-columns: minmax(0, 1fr);
  }

  .team-quote-actions {
    justify-content: flex-start;
  }
}

@media (max-width: 520px) {
  .team-quote-actions {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }

  .team-quote-actions :deep(.team-quote-primary),
  .team-quote-actions :deep(.rg-btn) {
    width: 100%;
  }
}
</style>
