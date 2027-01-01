<template>
  <div
    ref="board"
    class="campaign-board"
    role="group"
    :aria-label="section.workspace"
  >
    <div class="camera-viewport" inert>
      <div
        ref="surface"
        class="surface"
        :style="{ '--campaign-row-height': rowHeight + 'px' }"
      >
        <ClientOnly>
          <VGrid
            class="campaign-grid"
            :theme="isDark ? 'darkCompact' : 'compact'"
            :row-size="rowHeight"
            :columns="columns"
            :source="displayRows"
            :plugins="plugins"
            :ai-assistant.prop="config"
            readonly
            :can-focus="false"
            hide-attribution
            :style="{
              '--campaign-rows-height': rows.length * rowHeight + 'px',
            }"
            @aftergridinit="onGridReady"
          />
        </ClientOnly>

        <span
          v-if="!reduced"
          class="agent-pointer"
          :class="{
            visible: target >= 0 && !complete,
            above: stage === 1 || target >= rows.length - 2,
            'at-right': stage >= 1,
          }"
          :style="cursorStyle"
          aria-hidden="true"
        >
          <Cursor color="#3666ed" :name="section.assistantName" />
        </span>
        <Transition name="gallery">
          <div v-if="showArt" class="creative-preview">
            <div class="gallery-heading">
              <FontAwesomeSvgIcon name="palette" />{{ section.columns.artwork }}
            </div>
            <div class="posters">
              <div
                v-for="(title, i) in section.artTitles"
                :key="title"
                class="poster"
                :style="{ '--art-x': i * 50 + '%', '--order': i }"
              >
                <strong>{{ title }}</strong>
              </div>
            </div>
          </div>
        </Transition>
      </div>
    </div>
    <p class="sr-only" role="status">{{ completionMessage }}</p>
  </div>
</template>
<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useData } from 'vitepress';
import { useElementVisibility, usePreferredReducedMotion } from '@vueuse/core';
import VGrid from '@revolist/vue3-datagrid';
import { Cursor } from '@revolist/ui/vue';
import type { ColumnRegular } from '@revolist/revogrid';
import { AdvanceFilterPlugin, AiAssistantPlugin } from '@revolist/revogrid-pro';
import FontAwesomeSvgIcon from './FontAwesomeSvgIcon.vue';
import type { HomeV2Record } from './homeV2Utils';
import { useCampaignCursor } from './useCampaignCursor';
import { filmFields, useCampaignFilm } from './useCampaignFilm';

const props = defineProps<{
  section: HomeV2Record & { artTitles: string[] };
}>();
const emit = defineEmits<{ chapter: [index: number] }>();
const { isDark } = useData();
const board = ref<HTMLElement>();
const surface = ref<HTMLElement>();
const visible = useElementVisibility(board);
const preference = usePreferredReducedMotion();
const reduced = computed(() => preference.value === 'reduce');
const {
  rows,
  stage,
  target,
  editing,
  count,
  complete,
  config,
  attach,
  playFrom,
} = useCampaignFilm(props.section, visible, reduced);
const plugins = [AdvanceFilterPlugin, AiAssistantPlugin];
defineExpose({ playFrom });
watch(stage, (index) => emit('chapter', index));

const { width, cursorStyle } = useCampaignCursor(
  surface,
  stage,
  target,
  rows.value.length,
);
const rowHeight = computed(() => (width.value && width.value < 490 ? 40 : 48));
const displayRows = computed(() =>
  editing.value && !reduced.value
    ? rows.value.map((row, i) =>
        i === target.value
          ? { ...row, editingField: filmFields[stage.value] }
          : row,
      )
    : rows.value,
);
const completionMessage = computed(() =>
  complete.value
    ? props.section.chapters[stage.value].complete.replace(
        '{count}',
        String(count.value),
      )
    : '',
);
const showArt = computed(
  () =>
    !reduced.value &&
    stage.value === 1 &&
    target.value === 0 &&
    count.value === 1,
);

const columns = computed<ColumnRegular[]>(() => {
  const size = Math.floor(width.value || 640) - 1;
  const narrow = size < 490;
  const fields = narrow
    ? ['campaign', 'brief', 'artwork', 'status']
    : ['campaign', 'channel', 'brief', 'artwork', 'status'];
  const weights = narrow
    ? [0.285, 0.3, 0.205, 0.21]
    : [0.24, 0.125, 0.265, 0.215, 0.155];
  let used = 0;
  return fields.map((field, i) => {
    const colWidth =
      i + 1 === fields.length ? size - used : Math.floor(size * weights[i]);
    used += colWidth;
    return {
      prop: field,
      name: props.section.columns[field],
      size: colWidth,
      cellTemplate(h, { model, rowIndex }) {
        const value = String(model[field] || '');
        const attrs = {
          'data-film-cell': field + '-' + rowIndex,
          title: value,
        };
        const face = (content: ReturnType<typeof h>) =>
          h(
            'div',
            {
              class: {
                'cell-face': true,
                'cell-focus': model.editingField === field,
              },
            },
            content,
          );
        if (field === 'artwork' && value) {
          return face(
            h(
              'span',
              { ...attrs, class: 'art-cell', role: 'img', 'aria-label': value },
              [
                h('i', {
                  style: {
                    backgroundPosition: (rowIndex % 3) * 50 + '% center',
                  },
                }),
                h('span', {}, value),
              ],
            ),
          );
        }
        let kind = field;
        if (field === 'channel') kind += ' tone-' + (rowIndex % 3);
        if (field === 'status')
          kind +=
            value === props.section.live
              ? ' is-live'
              : value === props.section.review
                ? ' is-review'
                : ' is-queued';
        return face(
          h(
            'span',
            {
              ...attrs,
              class: 'cell-value ' + kind + (!value ? ' empty' : ''),
            },
            value || '–',
          ),
        );
      },
    };
  });
});

async function onGridReady(event: CustomEvent) {
  await attach(event.target as HTMLRevoGridElement);
}
</script>

<style scoped src="./assistantGrid.css"></style>
