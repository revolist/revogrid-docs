<template>
  <ModalDialog
    :is-visible="isVisible"
    :close-disabled="isSubmitting"
    title-id="contact-dialog-title"
    description-id="contact-dialog-description"
    close-label="Close contact form"
    initial-focus="input:not([disabled])"
    @close="closeModal"
  >
    <header class="contact-modal-heading">
      <h2 id="contact-dialog-title">
        {{
          intent === 'team-quote'
            ? 'Request a team quote'
            : 'Contact the RevoGrid team'
        }}
      </h2>
      <p id="contact-dialog-description">
        {{
          intent === 'team-quote'
            ? 'Complete the quote details below so we can review your licensing and procurement needs.'
            : 'Tell us about your product, team, or licensing question.'
        }}
      </p>
    </header>
    <TrialRequestForm
      :submit-label="intent === 'team-quote' ? 'Send quote request' : 'Submit'"
      :initial-application-info="
        intent === 'team-quote' ? TEAM_QUOTE_DETAILS : ''
      "
      :contact-purpose="intent === 'team-quote' ? 'team-quote' : undefined"
      request-type="contact"
      @submitting="isSubmitting = $event"
      @submit="handleSubmit"
    />
  </ModalDialog>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import ModalDialog from '../.vitepress/theme/ModalDialog.vue';
import TrialRequestForm from './TrialRequestForm.vue';
import { TEAM_QUOTE_DETAILS } from './teamQuote';

type ContactRequestPayload = {
  fullName: string;
  companyName: string;
  businessEmail: string;
  applicationInfo: string;
  consent: boolean;
  requestType: 'contact' | 'trial';
  requestLabel: string;
};

withDefaults(
  defineProps<{
    isVisible: boolean;
    intent?: 'contact' | 'team-quote';
  }>(),
  { intent: 'contact' },
);

const emit = defineEmits<{
  (event: 'close'): void;
  (event: 'submit', formData: ContactRequestPayload): void;
}>();

const isSubmitting = ref(false);
const closeModal = () => emit('close');

const handleSubmit = (formData: ContactRequestPayload) => {
  emit('submit', formData);
};
</script>

<style lang="scss" scoped>
.contact-modal-heading {
  padding-right: 38px;
  margin-bottom: 24px;

  h2 {
    margin: 0 0 8px;
    color: var(--vp-c-text-1);
    font-size: 26px;
    line-height: 1.2;
  }

  p {
    margin: 0;
    color: var(--vp-c-text-2);
    font-size: 14px;
    line-height: 1.55;
  }
}

@media (max-width: 560px) {
  .contact-modal-heading {
    padding-right: 44px;
  }
}
</style>
