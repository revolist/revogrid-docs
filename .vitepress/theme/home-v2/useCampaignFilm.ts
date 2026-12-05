import { onScopeDispose, ref, shallowRef, watch, type Ref } from 'vue';
import {
  actionInput,
  AiAssistantPlugin,
  defineAiAction,
  type AiAssistantConfig,
} from '@revolist/revogrid-pro';
import type { HomeV2Record } from './homeV2Utils';

export const filmFields = ['brief', 'artwork', 'status'] as const;
const actionNames = [
  'campaign.writeBriefs',
  'campaign.renderArtwork',
  'campaign.launch',
] as const;

export interface Campaign {
  campaign: string;
  channel: string;
  brief: string;
}

export function useCampaignFilm(
  section: HomeV2Record,
  visible: Ref<boolean>,
  reduced: Ref<boolean>,
) {
  const campaigns: Campaign[] = section.campaigns;
  const labels = section.chapters;
  const stage = ref(0);
  const target = ref(-1);
  const count = ref(0);
  const editing = ref(false);
  const complete = ref(false);
  const assistant = shallowRef<AiAssistantPlugin>();
  let playback: AbortController | undefined;

  function initialRows(from: number) {
    return campaigns.map((item, index) => ({
      campaign: item.campaign,
      channel: item.channel,
      brief: from > 0 ? item.brief : '',
      artwork: from > 1 ? (section.artTitles[index % 3] as string) : '',
      status:
        index % 3 === 1
          ? (section.review as string)
          : (section.queued as string),
    }));
  }
  const rows = shallowRef(initialRows(0));

  // Suspending the timer keeps the current cell in place while the grid is offscreen.
  function hold(ms: number, signal: AbortSignal) {
    if (signal.aborted || reduced.value)
      return Promise.resolve(!signal.aborted);
    return new Promise<boolean>((resolve) => {
      let timer: ReturnType<typeof setTimeout>;
      const finish = (ok: boolean) => {
        clearTimeout(timer);
        unwatch();
        signal.removeEventListener('abort', cancel);
        resolve(ok);
      };
      const cancel = () => finish(false);
      const unwatch = watch(
        visible,
        (playing) => {
          clearTimeout(timer);
          if (playing) timer = setTimeout(() => finish(true), ms);
        },
        { immediate: true },
      );
      signal.addEventListener('abort', cancel, { once: true });
    });
  }

  const config: AiAssistantConfig = {
    mountTo: false,
    exclude: ['channel'],
    interpret: async ({ prompt }) => {
      const index = labels.findIndex(
        (chapter: HomeV2Record) => chapter.prompt === prompt,
      );
      return { kind: 'action', name: actionNames[index], input: {} };
    },
    actions: actionNames.map((name, chapter) =>
      defineAiAction({
        name,
        description: labels[chapter].prompt,
        inputSchema: {
          type: 'object',
          properties: {},
          additionalProperties: false,
        },
        parse: (input) => actionInput(input, []),
        async run(_, context) {
          const signal = AbortSignal.any([context.signal, playback!.signal]);
          const field = filmFields[chapter];
          for (const [index, item] of campaigns.entries()) {
            if (signal.aborted) break;
            editing.value = false;
            target.value = index;
            // Let the pointer finish its flight before lifting the cell and writing.
            if (!(await hold(index === 0 ? 600 : 440, signal))) break;
            editing.value = true;
            if (!(await hold(210, signal))) break;
            const value = [
              item.brief,
              section.artTitles[index % 3],
              section.live,
            ][chapter];
            rows.value = rows.value.map((row, i) =>
              i === index ? { ...row, [field]: value } : row,
            );
            count.value = index + 1;
            // Hold the first custom artwork renderer open, then fill the other cells.
            if (
              !(await hold(chapter === 1 && index === 0 ? 2250 : 320, signal))
            )
              break;
          }
          if (!signal.aborted) editing.value = false;
          return {
            message: labels[chapter].complete.replace(
              '{count}',
              String(count.value),
            ),
          };
        },
      }),
    ),
  };

  async function playFrom(from: number) {
    playback?.abort();
    assistant.value?.stop();
    const run = (playback = new AbortController());
    editing.value = false;
    stage.value = from;
    rows.value = initialRows(from);
    if (!assistant.value) return;
    for (
      let chapter = from;
      !run.signal.aborted;
      chapter = (chapter + 1) % labels.length
    ) {
      stage.value = chapter;
      complete.value = false;
      target.value = -1;
      count.value = 0;
      if (chapter === 0) rows.value = initialRows(0);
      if (!(await hold(550, run.signal))) return;
      await assistant.value.submit(labels[chapter].prompt);
      if (run.signal.aborted) return;
      complete.value = count.value === campaigns.length;
      if (!complete.value) return;
      if (
        reduced.value ||
        !(await hold(chapter === 2 ? 3400 : 650, run.signal))
      )
        return;
    }
  }

  async function attach(grid: HTMLRevoGridElement) {
    const plugins = await grid.getPlugins();
    assistant.value = plugins.find(
      (plugin): plugin is AiAssistantPlugin =>
        plugin instanceof AiAssistantPlugin,
    );
    if (assistant.value) void playFrom(stage.value);
  }
  watch(reduced, () => {
    if (assistant.value) void playFrom(stage.value);
  });
  onScopeDispose(() => {
    playback?.abort();
    assistant.value?.stop();
  });
  return {
    rows,
    stage,
    target,
    editing,
    count,
    complete,
    config,
    attach,
    playFrom,
  };
}
