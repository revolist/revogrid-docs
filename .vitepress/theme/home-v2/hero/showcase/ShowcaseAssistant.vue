<template>
  <aside
    class="showcase-assistant"
    :inert="!scrollableTranscript"
    :aria-hidden="!scrollableTranscript || undefined"
    :data-assistant-view="view"
    :data-answer="phase === 'completed' || gridEditTurn ? 'true' : undefined"
    :data-typing="typing ? 'true' : undefined"
    :style="
      view === 'charts'
        ? { '--budget-spent': portfolioSpendPercent + '%' }
        : undefined
    "
  >
    <div class="showcase-assistant-heading">
      <ShowcaseAssistantAvatar
        v-if="showAvatarInHeader"
        class="showcase-avatar-icon"
        data-animate-avatar
      />
      <FontAwesomeSvgIcon v-else name="star" />{{ labels.assistantTitle }}
    </div>
    <div ref="host" class="showcase-assistant-chat" />
    <Teleport v-if="composer" :to="composer">
      <span class="showcase-composer-identity" aria-hidden="true">
        <ShowcaseAssistantAvatar
          v-if="showAvatarInHeader"
          class="showcase-avatar-icon"
          data-animate-avatar
        />
        <FontAwesomeSvgIcon v-else name="star" />{{
          labels.assistantShortTitle
        }}
      </span>
      <span v-if="typing" class="showcase-draft-caret">{{ draft }}<i /></span>
    </Teleport>
  </aside>
</template>

<script setup lang="ts">
import {
  computed,
  h,
  onMounted,
  onUnmounted,
  ref,
  render,
  shallowRef,
  watch,
} from 'vue';
import { mountAiAssistant } from '@revolist/ui/ai';
import FontAwesomeSvgIcon from '../../FontAwesomeSvgIcon.vue';
import ShowcaseAssistantAvatar from './ShowcaseAssistantAvatar.vue';
import {
  useShowcaseAssistantExample,
  type AssistantExample,
} from './showcaseAssistantExamples';
import type { ShowcaseLabels } from './showcaseData';
import { portfolioSpendPercent } from './showcasePortfolio';

const props = defineProps<{
  view: string;
  labels: ShowcaseLabels;
  phase: 'idle' | 'typing' | 'understanding' | 'completed';
  typingProgress: number;
  gridEditTurn: boolean;
  conversation?: AssistantExample;
  showAvatarInHeader?: boolean;
  scrollableTranscript?: boolean;
}>();
const host = ref<HTMLElement>();
const composer = shallowRef<HTMLElement>();
let textarea: HTMLTextAreaElement | null | undefined;
const getExample = useShowcaseAssistantExample(props.view, props.labels);
const example = computed(
  () => props.conversation ?? getExample(props.gridEditTurn),
);
const typing = computed(() => props.phase === 'typing');
const characters = computed(() =>
  Array.from(
    new Intl.Segmenter().segment(example.value.prompt),
    ({ segment }) => segment,
  ),
);
const draft = computed(() =>
  typing.value
    ? characters.value
        .slice(0, Math.round(props.typingProgress * characters.value.length))
        .join('')
    : '',
);
let assistant: ReturnType<typeof mountAiAssistant> | undefined;

function renderConversation() {
  const { prompt, answer, result } = example.value;
  const phase = props.phase === 'typing' ? 'idle' : props.phase;
  assistant?.update({
    phase,
    request:
      phase === 'idle'
        ? undefined
        : { id: props.gridEditTurn ? 'grid-edit' : props.view, prompt },
    message:
      phase === 'completed'
        ? answer
        : phase === 'understanding'
          ? props.gridEditTurn
            ? props.labels.assistantGridEditing
            : props.labels.assistantWorking
          : '',
    result: phase === 'completed' ? result : undefined,
  });
}

function showDraft(value: string) {
  if (textarea && textarea.value !== value) {
    // Let the shared composer update its controlled draft and Send button.
    textarea.value = value;
    textarea.dispatchEvent(new Event('input', { bubbles: true }));
  }
}

onMounted(() => {
  if (!host.value) return;
  assistant = mountAiAssistant(host.value, {
    mode: 'chat',
    layout: 'fill',
    showNewConversation: false,
    label: props.labels.assistantTitle,
    emptyState: {
      title: props.labels.assistantWelcome,
      description: example.value.prompt,
      className: 'showcase-assistant-welcome',
      renderContent: (avatarHost) => {
        render(
          h(ShowcaseAssistantAvatar, {
            'data-animate-avatar': props.showAvatarInHeader ? '' : undefined,
          }),
          avatarHost,
        );
        return () => render(null, avatarHost);
      },
    },
    prompt: {
      label: props.labels.assistantTitle,
      placeholder: props.labels.assistantPlaceholder,
    },
    onSubmit() {},
    onStop() {},
  });
  renderConversation();
  composer.value =
    host.value.querySelector('.rv-ai-prompt-composer') ?? undefined;
  textarea = composer.value?.querySelector('textarea');
  if (props.scrollableTranscript) {
    // The transcript can receive focus while the scripted composer stays inert.
    const chatComposer = composer.value?.closest<HTMLElement>(
      '.rv-ai-chat-composer',
    );
    if (chatComposer) chatComposer.inert = true;
  }
  showDraft(draft.value);
});

watch(draft, showDraft);
watch(() => props.phase, renderConversation);
onUnmounted(() => assistant?.destroy());
</script>

<style scoped src="./assistant.css"></style>
