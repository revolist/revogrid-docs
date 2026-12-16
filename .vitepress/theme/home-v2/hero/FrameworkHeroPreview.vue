<template>
  <figure
    class="framework-preview"
    role="img"
    :aria-label="`${scene.name} Data Grid preview showing the grouped ${scene.title.toLowerCase()} table, an inline ${scene.columns[1].toLowerCase()} edit, and example code.`"
  >
    <div class="framework-preview-layout" aria-hidden="true" inert>
      <div class="preview-window">
        <div class="preview-titlebar">
          <span class="window-dots"><i></i><i></i><i></i></span>
          <span class="window-title">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor">
              <rect x="2" y="3" width="12" height="10" rx="2" />
              <path d="M2 6.5h12M6 6.5V13" />
            </svg>
            {{ scene.title }}
          </span>
        </div>
        <div class="preview-toolbar">
          <span class="toolbar-chip">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor">
              <path d="M2 4h12M4.5 8h7M6 12h4" />
            </svg>
            Group by <strong>{{ scene.groupBy }}</strong>
          </span>
          <span class="toolbar-chip filter-chip">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor">
              <path d="M2 3h12L9 8v4l-2 1V8z" />
            </svg>
            <span>{{ scene.filter }}</span>
          </span>
          <span class="toolbar-chip search-chip">
            <svg viewBox="0 0 16 16" fill="none" stroke="currentColor">
              <circle cx="7" cy="7" r="3.5" />
              <path d="m9.5 9.5 3 3" />
            </svg>
            {{ scene.search }}
          </span>
        </div>
        <table class="preview-table">
          <thead>
            <tr>
              <th class="check-column">
                <span class="row-check mixed"></span>
              </th>
              <th
                v-for="(column, index) in scene.columns"
                :key="column"
                :class="columnClasses[index]"
              >
                {{ column }}
              </th>
            </tr>
          </thead>
          <tbody>
            <template
              v-for="(group, groupIndex) in scene.groups"
              :key="group.name"
            >
              <tr class="group-row">
                <td colspan="4">
                  <i class="chevron expanded"></i
                  ><strong>{{ group.name }}</strong> {{ group.summary }}
                </td>
                <td class="detail-column"></td>
                <td class="trend-column"></td>
              </tr>
              <tr
                v-for="(row, rowIndex) in group.rows"
                :key="row.name"
                :class="{ 'selected-row': groupIndex === 0 && rowIndex < 2 }"
              >
                <td class="check-column"><span class="row-check"></span></td>
                <td class="name-column">{{ row.name }}</td>
                <td
                  v-if="groupIndex === 0 && rowIndex === 2"
                  class="status-column edit-cell"
                >
                  <span class="edit-status">
                    <span
                      class="preview-status original-status"
                      :data-tone="row.tone"
                      >{{ row.status }}</span
                    >
                    <span
                      class="preview-status changed-status"
                      :data-tone="lastOption.tone"
                      >{{ lastOption.label }}</span
                    >
                  </span>
                  <i class="chevron expanded"></i>
                  <div class="editor-menu">
                    <span
                      v-for="option in scene.editor.options"
                      :key="option.label"
                      class="preview-status editor-option"
                      :data-tone="option.tone"
                      >{{ option.label }}</span
                    >
                    <svg
                      class="editor-pointer"
                      viewBox="0 0 20 24"
                      width="15"
                      height="18"
                    >
                      <path
                        d="M2 2 17 13l-7 1-3 7z"
                        fill="#18211f"
                        stroke="white"
                        stroke-width="1.5"
                        stroke-linejoin="round"
                      />
                    </svg>
                  </div>
                </td>
                <td v-else class="status-column">
                  <span class="preview-status" :data-tone="row.tone">{{
                    row.status
                  }}</span>
                </td>
                <td class="detail-column">
                  <img
                    v-if="heroOwnerPhotos[row.detail]"
                    class="preview-owner"
                    :src="heroOwnerPhotos[row.detail]"
                    :alt="row.detail"
                    width="20"
                    height="20"
                    loading="lazy"
                  />
                  <template v-else>{{ row.detail }}</template>
                </td>
                <td class="metric-column">{{ row.metric }}</td>
                <td class="trend-column">
                  <svg viewBox="0 0 72 22" :class="['sparkline', row.trend]">
                    <path
                      :d="trends[row.trend]"
                      fill="none"
                      stroke="currentColor"
                      stroke-width="1.5"
                      stroke-linecap="round"
                      stroke-linejoin="round"
                      pathLength="1"
                    />
                  </svg>
                </td>
              </tr>
            </template>
            <tr class="group-row collapsed-group">
              <td colspan="4">
                <i class="chevron"></i
                ><strong>{{ scene.collapsedGroup.name }}</strong>
                {{ scene.collapsedGroup.summary }}
              </td>
              <td class="detail-column"></td>
              <td class="trend-column"></td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="preview-code">
        <div class="code-titlebar">
          <span>{{ scene.filename }}</span><span>{{ scene.name }}</span>
        </div>
        <pre><code><span v-for="(line, index) in scene.code" :key="index" class="code-line"><span v-for="(token, tokenIndex) in line" :key="tokenIndex" :class="token.tone">{{ token.text }}</span></span></code></pre>
      </div>
    </div>
  </figure>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import {
  frameworkHeroContent,
  type FrameworkHeroId,
} from './frameworkHeroContent';
import { heroOwnerPhotos } from './people';

const props = defineProps<{ framework: FrameworkHeroId }>();
const scene = computed(() => frameworkHeroContent[props.framework]);
const lastOption = computed(() => scene.value.editor.options.at(-1)!);
const columnClasses = [
  'name-column',
  'status-column',
  'detail-column',
  'metric-column',
  'trend-column',
];
const trends = {
  up: 'M1 19 9 17 16 18 24 13 32 14 40 9 48 10 56 6 63 7 71 3',
  flat: 'M1 15 9 13 17 16 25 9 34 12 42 13 50 11 58 16 66 13 71 14',
  down: 'M1 4 9 6 17 5 25 10 33 8 41 13 49 14 57 17 64 16 71 19',
};
</script>

<style scoped src="./frameworkHeroPreview.scss" lang="scss"></style>
