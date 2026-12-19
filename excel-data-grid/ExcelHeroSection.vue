<template>
  <section class="xl-hero" aria-labelledby="excel-hero-title">
    <div class="xl-hero-copy xl-shell">
      <p class="xl-kicker">{{ content.eyebrow }}</p>
      <h1 id="excel-hero-title">
        <span>{{ content.titleAccent }}</span
        ><br />{{ content.titleLine }}
      </h1>
      <p class="xl-hero-lead">{{ content.description }}</p>
      <div class="xl-hero-actions">
        <a
          class="xl-pill xl-pill--primary"
          :href="content.primary.href"
          data-demo-action="excel_hero_explore_workbook"
        >
          {{ content.primary.label }} <FontAwesomeSvgIcon name="arrowDown" />
        </a>
        <a
          class="xl-pill"
          :href="content.secondary.href"
          data-demo-action="excel_hero_start_trial"
          >{{ content.secondary.label }}</a
        >
      </div>
      <ul class="xl-hero-facts">
        <li v-for="fact in content.facts" :key="fact">
          <FontAwesomeSvgIcon name="check" />{{ fact }}
        </li>
      </ul>
    </div>

    <div id="workbook" class="xl-shell xl-hero-workbook">
      <h2 class="xl-visually-hidden">Excel workbook preview</h2>
      <div class="xl-sheet-frame">
        <div id="workbook-files" class="xl-sheet-title">
          <div class="xl-sheet-filename">
            <span class="xl-window-dots" aria-hidden="true"
              ><i></i><i></i><i></i
            ></span>
            <FontAwesomeSvgIcon name="grid" />
            <span>{{ filename }}</span>
            <span class="xl-live-badge"
              ><i aria-hidden="true"></i>live preview</span
            >
          </div>
          <div class="xl-sheet-actions">
            <a
              href="/demo/excel"
              class="xl-open-full"
              data-demo-action="excel_hero_open_full_workbook"
              >Open full screen ↗</a
            >
            <button
              type="button"
              class="rv-btn rv-btn-ghost xl-tool"
              @click="showEmbed"
            >
              <FontAwesomeSvgIcon name="code" /> Use in your app
            </button>
            <button
              v-if="importedFilename"
              type="button"
              class="rv-btn rv-btn-ghost xl-tool"
              :disabled="fileBusy"
              @click="showForecast"
            >
              Back to forecast
            </button>
            <span class="xl-tool-divider" aria-hidden="true"></span>
            <input
              ref="fileInput"
              type="file"
              accept=".xlsx"
              hidden
              @change="onFileInput"
            />
            <button
              type="button"
              class="rv-btn rv-btn-ghost xl-tool"
              :disabled="fileBusy"
              @click="fileInput?.click()"
            >
              <FontAwesomeSvgIcon name="arrowDown" /> Import .xlsx
            </button>
            <button
              type="button"
              class="rv-btn rv-btn-ghost xl-tool"
              :disabled="fileBusy"
              @click="download"
            >
              <FontAwesomeSvgIcon name="arrowDown" />
              {{ importedFilename ? 'Export sheet .xlsx' : 'Export .xlsx' }}
            </button>
          </div>
        </div>

        <component
          :is="importedComponent"
          v-if="importedComponent"
          ref="importedEditor"
          :visible="Boolean(importedFilename)"
          :busy="fileBusy"
        />
        <div v-show="!importedFilename">
          <div
            :id="importedFilename ? undefined : 'workbook-formatting'"
            class="xl-toolbar"
            role="group"
            aria-label="Workbook formatting"
          >
            <div ref="historyHost" class="xl-history-host"></div>
            <span class="xl-tool-divider" aria-hidden="true"></span>
            <select
              class="xl-tool"
              aria-label="Number format"
              :value="numberMode"
              @change="applyFormat(($event.target as HTMLSelectElement).value)"
            >
              <option value="currency">Currency</option>
              <option value="percent">Percent</option>
              <option value="general">General</option>
            </select>
            <button
              type="button"
              class="rv-btn rv-btn-ghost xl-icon-tool xl-mono"
              aria-label="Currency format"
              @click="applyFormat('currency')"
            >
              $
            </button>
            <button
              type="button"
              class="rv-btn rv-btn-ghost xl-icon-tool xl-mono"
              aria-label="Percent format"
              @click="applyFormat('percent')"
            >
              %
            </button>
            <button
              type="button"
              class="rv-btn rv-btn-ghost xl-icon-tool xl-mono"
              aria-label="Decrease decimal places"
              @click="changeDecimals(-1)"
            >
              .0←
            </button>
            <button
              type="button"
              class="rv-btn rv-btn-ghost xl-icon-tool xl-mono"
              aria-label="Increase decimal places"
              @click="changeDecimals(1)"
            >
              .00→
            </button>
            <span class="xl-tool-divider" aria-hidden="true"></span>
            <select
              class="xl-tool"
              aria-label="Cell font"
              :value="activeStyle.font || 'Poppins'"
              @change="
                setStyle('font', ($event.target as HTMLSelectElement).value)
              "
            >
              <option>Poppins</option>
              <option>Monospace</option>
            </select>
            <button
              v-for="item in textStyles"
              :key="item.key"
              type="button"
              class="rv-btn rv-btn-ghost xl-icon-tool"
              :class="[
                'xl-mark--' + item.key,
                {
                  'is-applied':
                    activeStyle[item.key] ||
                    (item.key === 'bold' && isDefaultCell),
                },
              ]"
              :aria-label="item.label"
              :aria-pressed="Boolean(activeStyle[item.key])"
              @click="setStyle(item.key, !activeStyle[item.key])"
            >
              {{ item.text }}
            </button>
            <span class="xl-tool-divider" aria-hidden="true"></span>
            <button
              type="button"
              class="rv-btn rv-btn-ghost xl-word-tool"
              :aria-pressed="Boolean(activeStyle.fill)"
              @click="setStyle('fill', !activeStyle.fill)"
            >
              <i class="xl-fill-square" aria-hidden="true"></i>Fill
            </button>
            <a class="xl-word-tool" href="/guide/cell/merge">Merge</a>
            <button
              type="button"
              class="rv-btn rv-btn-ghost xl-word-tool"
              @click="showRules"
            >
              Conditional
            </button>
            <label class="xl-word-tool xl-filter-label">
              Filter
              <input
                v-if="filterOpen"
                v-model="query"
                aria-label="Filter worksheet rows"
                placeholder="Find rows"
              />
            </label>
            <button
              type="button"
              class="rv-btn rv-btn-ghost xl-filter-toggle"
              :aria-expanded="filterOpen"
              aria-label="Toggle worksheet filter"
              @click="toggleFilter"
            >
              <FontAwesomeSvgIcon name="filter" />
            </button>
          </div>

          <div
            :id="importedFilename ? undefined : 'workbook-formulas'"
            class="xl-formula-bar"
          >
            <output aria-label="Selected cell" class="xl-cell-address">{{
              activeRef
            }}</output>
            <span class="xl-tool-divider" aria-hidden="true"></span>
            <span class="xl-fx" aria-hidden="true">fx</span>
            <label class="xl-formula-input">
              <span class="xl-visually-hidden"
                >Formula or value for {{ activeRef }}</span
              >
              <span
                v-if="!formulaFocused"
                class="xl-formula-display"
                aria-hidden="true"
              >
                <span
                  v-for="(token, i) in formulaTokens"
                  :key="i"
                  :class="'xl-token--' + token.kind"
                  >{{ token.text }}</span
                ><span v-if="showHint" class="xl-formula-caret"></span>
              </span>
              <input
                ref="formulaInput"
                v-model="draft"
                :class="{ 'is-overlay': !formulaFocused }"
                autocomplete="off"
                spellcheck="false"
                @focus="formulaFocused = true"
                @blur="onFormulaBlur"
                @keydown.enter.prevent="commitFormula(true)"
                @keydown.esc.prevent.stop="cancelFormula"
              />
            </label>
            <div v-if="showHint" class="xl-formula-hint" aria-hidden="true">
              <b>SUM</b>(number1, [number2], …) · adds all numbers in a range
            </div>
          </div>

          <div class="xl-sheet-scroll">
            <ExcelForecastGrid
              ref="forecastGrid"
              :sheet-name="activeSheet.name"
              :source="gridRows"
              :active="selected"
              :display="gridDisplay"
              :classes="gridClasses"
              :formatting="gridFormatting"
              :visible="!importedFilename"
              @ready="nativeReady = true"
              @failed="notice = 'The interactive workbook could not start.'"
              @select="onGridSelect"
              @range="gridRange = $event"
              @edit="onGridEdit"
            />
            <table
              v-if="!nativeReady"
              class="xl-sheet-table"
              aria-hidden="true"
            >
              <colgroup>
                <col class="xl-sheet-gutter" />
                <col class="xl-sheet-product" />
                <col class="xl-sheet-region" />
                <col span="4" />
              </colgroup>
              <thead>
                <tr>
                  <th aria-hidden="true"></th>
                  <th
                    v-for="(col, i) in workbookColumns"
                    :key="col"
                    scope="col"
                    :class="{ 'is-col-active': i === selected.col }"
                  >
                    {{ col }}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="row in visibleRows"
                  :key="row"
                  :class="{ 'is-total': row === 7 }"
                >
                  <th
                    scope="row"
                    :class="{ 'is-col-active': row === selected.row }"
                  >
                    {{ row + 1 }}
                  </th>
                  <td
                    v-for="(col, i) in workbookColumns"
                    :key="col"
                    :class="cellClass(row, i)"
                  >
                    <span class="xl-fallback-cell" :style="cellStyle(row, i)">
                      {{ displayCell(row, i) }}
                    </span>
                  </td>
                </tr>
              </tbody>
            </table>
            <p v-if="query.trim() && visibleRows.length === 1" class="xl-empty">
              No rows match the filter.
            </p>
          </div>

          <div
            :id="importedFilename ? undefined : 'workbook-worksheets'"
            class="xl-sheet-footer"
          >
            <div class="xl-sheet-tabs" role="group" aria-label="Worksheets">
              <button
                class="rv-btn rv-btn-ghost"
                v-for="(sheet, i) in sheets"
                :key="sheet.name"
                type="button"
                :aria-pressed="i === activeIndex"
                @click="selectSheet(i)"
              >
                <i v-if="sheet.name === 'Costs'" aria-hidden="true"></i
                >{{ sheet.name }}
              </button>
              <button
                type="button"
                class="rv-btn rv-btn-ghost xl-add-sheet"
                aria-label="Add worksheet"
                :disabled="sheets.length >= 8"
                @click="addSheet"
              >
                +
              </button>
            </div>
            <output aria-live="polite" class="xl-selection-summary">
              <span v-if="summary.numbers"
                >sum
                {{
                  summary.money ? money(summary.sum) : number(summary.sum)
                }}</span
              >
              <span v-if="summary.numbers > 1"
                >avg
                {{
                  summary.money
                    ? money(summary.sum / summary.numbers)
                    : number(summary.sum / summary.numbers)
                }}</span
              >
              <span>count {{ summary.count }}</span>
            </output>
          </div>
        </div>
        <span
          class="xl-workbook-pin xl-workbook-pin--formula"
          aria-hidden="true"
          >1</span
        >
        <span class="xl-workbook-pin xl-workbook-pin--files" aria-hidden="true"
          >2</span
        >
        <span
          class="xl-workbook-pin xl-workbook-pin--worksheets"
          aria-hidden="true"
          >3</span
        >
        <p v-if="notice" role="status" class="xl-workbook-notice">
          {{ notice }}
        </p>
      </div>
      <ol class="xl-workbook-notes">
        <li>
          <span>1</span>
          <p>
            <strong>Formulas across sheets.</strong> Edit a value on Costs to
            see the total on Summary recalculate.
          </p>
        </li>
        <li>
          <span>2</span>
          <p>
            <strong>Real .xlsx files.</strong> Preview values from your
            workbook, or export the worked example and open it in Excel.
          </p>
        </li>
        <li>
          <span>3</span>
          <p>
            <strong>Worksheets and status bar.</strong> Switch sheets or
            Shift-select a range to see sum and average.
          </p>
        </li>
      </ol>
    </div>

    <dialog
      ref="embedDialog"
      class="xl-panel xl-panel--embed"
      aria-labelledby="xl-embed-title"
      @click.self="embedDialog?.close()"
    >
      <div class="xl-panel-inner">
        <header class="xl-panel-header">
          <div>
            <h2 id="xl-embed-title">Use this workbook in your app</h2>
            <p>
              Start with the grid and add the workbook features you just tried.
            </p>
          </div>
          <button
            type="button"
            class="rv-btn rv-btn-ghost xl-tool xl-panel-close"
            aria-label="Close integration panel"
            @click="embedDialog?.close()"
          >
            ×
          </button>
        </header>
        <div class="xl-panel-content">
          <VueSegmentedSwitch
            class-name="xl-panel-tabs"
            role="radiogroup"
            aria-label="Framework"
            :value="framework"
            :options="frameworkOptions"
            :on-change="selectFramework"
          />
          <div>
            <p class="xl-panel-label">1 · Install</p>
            <div class="xl-install-command">
              <code>{{ installCommand }}</code
              ><button
                type="button"
                class="rv-btn rv-btn-ghost xl-tool"
                @click="copyInstall"
              >
                {{ copied ? 'Copied' : 'Copy' }}
              </button>
            </div>
          </div>
          <div>
            <p class="xl-panel-label xl-panel-filename">
              <span>2 · Paste the Core starter</span
              ><code>{{ activeFramework.filename }}</code>
            </p>
            <pre
              class="xl-panel-code"
            ><code>{{ activeFramework.code }}</code></pre>
          </div>
          <div>
            <p class="xl-panel-label">3 · Pro modules for workbook workflows</p>
            <div class="xl-panel-modules">
              <span>Formulas</span><span>History</span><span>Excel export</span
              ><span>Formatting</span>
            </div>
          </div>
        </div>
        <footer class="xl-panel-footer">
          <a class="xl-pill xl-pill--primary" :href="content.secondary.href"
            >Start free trial</a
          >
          <a class="xl-open-full" :href="activeFramework.guide">Full guide →</a>
        </footer>
      </div>
    </dialog>
    <dialog
      ref="settingsDialog"
      class="xl-panel xl-panel--rules"
      aria-labelledby="xl-conditional-title"
      @click.self="settingsDialog?.close()"
    >
      <div class="xl-panel-inner">
        <header class="xl-panel-header">
          <div>
            <h2 id="xl-conditional-title">Conditional formatting</h2>
            <p>Color cells by their value</p>
          </div>
          <button
            type="button"
            class="rv-btn rv-btn-ghost xl-tool xl-panel-close"
            aria-label="Close conditional formatting"
            @click="settingsDialog?.close()"
          >
            ×
          </button>
        </header>
        <div class="xl-panel-content">
          <p class="xl-panel-filename">
            <span>Applies to</span
            ><code class="xl-conditional-range">Summary!F2:F7</code>
          </p>
          <div>
            <p class="xl-panel-label">Rules · first match wins</p>
            <div
              v-for="(rule, index) in draftRules"
              :key="index"
              class="xl-rule-row"
              :class="{ 'is-tuning': editedRuleIndex === index }"
            >
              <button
                class="rv-btn rv-btn-ghost"
                type="button"
                :aria-pressed="editedRuleIndex === index"
                @click="editedRuleIndex = index"
              >
                <i
                  class="xl-rule-swatch"
                  :class="'xl-rule--' + rule.color"
                  aria-hidden="true"
                ></i>
                <code
                  >Value {{ rule.operator === 'less' ? '&lt;' : '>' }}
                  {{ rule.threshold }}%</code
                >
              </button>
              <input
                v-model="rule.enabled"
                type="checkbox"
                role="switch"
                :aria-label="'Enable rule ' + (index + 1)"
              />
            </div>
          </div>
          <div class="xl-rule-editor">
            <p class="xl-panel-label">Edit rule {{ editedRuleIndex + 1 }}</p>
            <VueSegmentedSwitch
              class-name="xl-panel-tabs"
              role="radiogroup"
              aria-label="Rule comparison"
              :value="editedRule.operator"
              :options="comparisonOptions"
              :on-change="selectComparison"
            />
            <div class="xl-rule-controls">
              <div class="xl-rule-threshold">
                <button
                  class="rv-btn rv-btn-ghost"
                  type="button"
                  aria-label="Decrease rule threshold"
                  @click="editedRule.threshold--"
                >
                  −
                </button>
                <output>{{ editedRule.threshold }}%</output>
                <button
                  class="rv-btn rv-btn-ghost"
                  type="button"
                  aria-label="Increase rule threshold"
                  @click="editedRule.threshold++"
                >
                  +
                </button>
              </div>
              <div class="xl-rule-palette" role="group" aria-label="Rule color">
                <button
                  v-for="color in ruleColors"
                  :key="color"
                  type="button"
                  class="rv-btn rv-btn-ghost xl-rule-swatch"
                  :class="'xl-rule--' + color"
                  :aria-label="color"
                  :aria-pressed="editedRule.color === color"
                  @click="editedRule.color = color"
                ></button>
              </div>
            </div>
          </div>
          <div>
            <p class="xl-panel-label xl-panel-filename">
              <span>Preview · Growth q/q</span
              ><code
                >{{ rulesPreview.filter((row) => row.color).length }} of
                {{ rulesPreview.length }} cells styled</code
              >
            </p>
            <table
              class="xl-rule-preview"
              aria-label="Growth formatting preview"
            >
              <tbody>
                <tr v-for="row in rulesPreview" :key="row.index">
                  <th scope="row">{{ row.label }}</th>
                  <td :class="row.color ? 'xl-rule--' + row.color : undefined">
                    {{ row.value }}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
        <footer class="xl-panel-footer">
          <button
            type="button"
            class="rv-btn rv-btn-ghost xl-pill"
            @click="settingsDialog?.close()"
          >
            Cancel
          </button>
          <button
            type="button"
            class="rv-btn rv-btn-ghost xl-pill xl-pill--primary"
            @click="applyRules"
          >
            Apply
          </button>
        </footer>
      </div>
    </dialog>
  </section>
</template>

<script setup lang="ts">
import { HistoryControls } from '@revolist/ui/history-controls';
import { renderPreactInto } from '@revolist/ui/preact-mount';
import { VueSegmentedSwitch } from '@revolist/ui/vue-segmented-switch';
import {
  computed,
  nextTick,
  onBeforeUnmount,
  ref,
  shallowRef,
  watch,
  watchPostEffect,
} from 'vue';
import type { DataGridFormattingPresetState } from '@revolist/revogrid-pro';
import ExcelForecastGrid from './ExcelForecastGrid.vue';
import type ExcelImportedWorkbook from './ExcelImportedWorkbook.vue';
import FontAwesomeSvgIcon from '../.vitepress/theme/home-v2/FontAwesomeSvgIcon.vue';
import type { ExcelLandingContent } from './excelLandingContent';
import { integrationExamples } from './excelProductExamples';
import {
  createPreviewWorkbook,
  createPreviewResults,
  recalculatePreview,
  workbookColumns,
  type PreviewResults,
  type WorkbookSheet,
  type WorkbookValue,
} from './excelHeroWorkbook';

defineProps<{ content: ExcelLandingContent['hero'] }>();

type Cell = { row: number; col: number };
type Edit = Cell & {
  sheet: number;
  before: WorkbookValue;
  after: WorkbookValue;
};
type Style = {
  format?: string;
  decimals?: number;
  font?: string;
  bold?: boolean;
  italic?: boolean;
  underline?: boolean;
  strike?: boolean;
  fill?: boolean;
};
const textStyles = [
  { key: 'bold', label: 'Bold', text: 'B' },
  { key: 'italic', label: 'Italic', text: 'I' },
  { key: 'underline', label: 'Underline', text: 'U' },
  { key: 'strike', label: 'Strikethrough', text: 'S' },
] as const;
const frameworkNames = [
  'React',
  'Vue',
  'Angular',
  'Svelte',
  'JavaScript',
] as const;
type FrameworkName = (typeof frameworkNames)[number];
const frameworkOptions = frameworkNames.map((name) => ({
  value: name,
  label: name,
}));
function selectFramework(value: string | number) {
  const name = frameworkNames.find((option) => option === value);
  if (!name) return;
  framework.value = name;
  copied.value = false;
}
const comparisonOptions = [
  { value: 'less', label: 'Less than' },
  { value: 'greater', label: 'Greater than' },
];
function selectComparison(value: string | number) {
  if (value === 'less' || value === 'greater') {
    editedRule.value.operator = value;
  }
}
const ruleColors = ['red', 'green', 'amber', 'blue'] as const;
type RuleColor = (typeof ruleColors)[number];
type Rule = {
  operator: 'less' | 'greater';
  threshold: number;
  color: RuleColor;
  enabled: boolean;
};
const rules = ref<Rule[]>([
  { operator: 'less', threshold: 0, color: 'red', enabled: true },
  { operator: 'greater', threshold: 10, color: 'green', enabled: true },
]);
const draftRules = ref<Rule[]>(rules.value.map((rule) => ({ ...rule })));
const editedRuleIndex = ref(0);
const editedRule = computed(() => draftRules.value[editedRuleIndex.value]);
function matchedRule(rules: Rule[], value: number) {
  return rules.find(
    (rule) =>
      rule.enabled &&
      (rule.operator === 'less'
        ? value * 100 < rule.threshold
        : value * 100 > rule.threshold),
  )?.color;
}
const sheets = shallowRef(createPreviewWorkbook());
const results = shallowRef(createPreviewResults());
const activeIndex = ref(0);
const selected = ref<Cell>({ row: 7, col: 4 });
const gridRange = ref<{ first: Cell; last: Cell } | null>(null);
const forecastGrid = ref<InstanceType<typeof ExcelForecastGrid>>();
const nativeReady = ref(false);
const forecastFilename = 'q3-forecast.xlsx';
const importedFilename = ref('');
const filename = computed(() => importedFilename.value || forecastFilename);
const importedComponent = shallowRef<typeof ExcelImportedWorkbook>();
const importedEditor = ref<InstanceType<typeof ExcelImportedWorkbook>>();
const notice = ref('');
const fileInput = ref<HTMLInputElement>();
const formulaInput = ref<HTMLInputElement>();
const embedDialog = ref<HTMLDialogElement>();
const settingsDialog = ref<HTMLDialogElement>();
const fileBusy = ref(false);
const formulaFocused = ref(false);
const query = ref('');
const filterOpen = ref(false);
const styles = ref<Record<string, Style>>({});
const undoStack = ref<Edit[][]>([]);
const redoStack = ref<Edit[][]>([]);
const historyHost = ref<HTMLElement>();
watchPostEffect(() => {
  const host = historyHost.value;
  if (!host) return;
  renderPreactInto(
    host,
    HistoryControls({
      canUndo: undoStack.value.length > 0,
      canRedo: redoStack.value.length > 0,
      undoLabel: 'Undo edit',
      redoLabel: 'Redo edit',
      onUndo: undo,
      onRedo: redo,
    }),
  );
});
onBeforeUnmount(() => {
  if (historyHost.value) renderPreactInto(historyHost.value, null);
});

const framework = ref<FrameworkName>('React');
const copied = ref(false);
const activeFramework = computed(() => integrationExamples[framework.value]);
const installCommand = computed(() => `pnpm add ${activeFramework.value.pkg}`);
const activeSheet = computed(() => sheets.value[activeIndex.value]);
const activeRef = computed(
  () => workbookColumns[selected.value.col] + (selected.value.row + 1),
);
const raw = (row: number, col: number) =>
  activeSheet.value.cells[row]?.[col] ?? null;
const inputValue = () => {
  const value = raw(selected.value.row, selected.value.col);
  return value instanceof Date
    ? value.toISOString().slice(0, 10)
    : String(value ?? '');
};
const draft = ref(inputValue());
const isFormula = (value: WorkbookValue): value is string =>
  typeof value === 'string' && value.startsWith('=');
const valueAt = (row: number, col: number) => {
  const source = raw(row, col);
  return isFormula(source)
    ? (results.value[activeSheet.value.name]?.[row]?.[col] ?? source)
    : source;
};
const styleKey = (row: number, col: number) =>
  `${activeSheet.value.name}:${row}:${col}`;
const activeStyle = computed(
  () => styles.value[styleKey(selected.value.row, selected.value.col)] ?? {},
);
const isDefaultCell = computed(
  () => activeIndex.value === 0 && activeRef.value === 'E8',
);
const numberMode = computed(
  () =>
    activeStyle.value.format ??
    (selected.value.col >= 2 && selected.value.col < 5
      ? 'currency'
      : 'general'),
);
const showHint = computed(
  () =>
    /^=SUM\(/i.test(draft.value) &&
    (formulaFocused.value || isDefaultCell.value),
);
const visibleRows = computed(() =>
  activeSheet.value.cells
    .map((_, i) => i)
    .filter(
      (row) =>
        row === 0 ||
        !query.value.trim() ||
        workbookColumns.some((_, col) =>
          displayCell(row, col)
            .toLowerCase()
            .includes(query.value.trim().toLowerCase()),
        ),
    ),
);
const number = (value: number, maximumFractionDigits = 2) =>
  value.toLocaleString('en-US', { maximumFractionDigits });
const money = (value: number, digits = 0) =>
  value.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
watch(visibleRows, (rows) => {
  if (rows.length && !rows.includes(selected.value.row))
    selectCell(rows[0], selected.value.col);
});
const percent = (value: number, digits = 1) =>
  value.toLocaleString('en-US', {
    style: 'percent',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
const isActive = (row: number, col: number) =>
  selected.value.row === row && selected.value.col === col;
function isSelected(row: number, col: number) {
  const first = gridRange.value?.first ?? selected.value;
  const last = gridRange.value?.last ?? selected.value;
  return (
    row >= Math.min(first.row, last.row) &&
    row <= Math.max(first.row, last.row) &&
    col >= Math.min(first.col, last.col) &&
    col <= Math.max(first.col, last.col)
  );
}
const summary = computed(() => {
  let count = 0,
    numbers = 0,
    sum = 0;
  let allCurrency = true;
  visibleRows.value.forEach((row) =>
    workbookColumns.forEach((_, col) => {
      if (!isSelected(row, col)) return;
      const value = valueAt(row, col);
      if (value !== null && value !== '') count++;
      if (typeof value !== 'number' || !Number.isFinite(value)) return;
      numbers++;
      sum += value;
      allCurrency &&=
        (styles.value[styleKey(row, col)]?.format ??
          defaultFormat(row, col)) === 'currency';
    }),
  );
  return { count, numbers, sum, money: allCurrency };
});

const formulaTokens = computed(() => {
  const tokens: { text: string; kind: string }[] = [];
  if (!draft.value.startsWith('='))
    return [{ text: draft.value, kind: 'text' }];
  const expression = draft.value.replace(/\s*-\s*/g, ' - ');
  let offset = 0;
  for (const match of expression.matchAll(
    /(?:[A-Z]+!)?\$?[A-Z]{1,3}\$?\d+(?::\$?[A-Z]{1,3}\$?\d+)?/gi,
  )) {
    if (match.index > offset)
      tokens.push({
        text: expression.slice(offset, match.index),
        kind: 'text',
      });
    tokens.push({
      text: match[0],
      kind: match[0].includes('!') ? 'external' : 'range',
    });
    offset = match.index + match[0].length;
  }
  tokens.push({ text: expression.slice(offset), kind: 'text' });
  return tokens;
});
const referencedRanges = computed(() =>
  formulaTokens.value.flatMap((token) => {
    const match =
      token.kind === 'range' &&
      /^\$?([A-F])\$?(\d+)(?::\$?([A-F])\$?(\d+))?$/i.exec(token.text);
    if (!match) return [];
    const left = workbookColumns.findIndex(
      (letter) => letter === match[1].toUpperCase(),
    );
    const right = match[3]
      ? workbookColumns.findIndex((letter) => letter === match[3].toUpperCase())
      : left;
    const top = Number(match[2]) - 1;
    const bottom = match[4] ? Number(match[4]) - 1 : top;
    return [{ left, right, top, bottom }];
  }),
);
const hasGrowth = (row: number, col: number) =>
  activeIndex.value === 0 && col === 5 && row >= 1 && row <= 6;
function defaultFormat(row: number, col: number) {
  if (!row) return 'general';
  if (col >= 2 && col <= 4) return 'currency';
  if (col === 5 && activeIndex.value === 1) return 'currency';
  if (col === 5 && row <= 6) return 'percent';
  return 'general';
}
function displayCell(row: number, col: number): string {
  const value = valueAt(row, col);
  const style = styles.value[styleKey(row, col)];
  if (typeof value !== 'number')
    return value instanceof Date
      ? value.toISOString().slice(0, 10)
      : String(value ?? '');
  const format = style?.format ?? defaultFormat(row, col);
  if (format === 'currency') return money(value, style?.decimals);
  if (format === 'percent') {
    if (hasGrowth(row, col))
      return (
        (value < 0 ? '▼ ' : '▲ ') + percent(Math.abs(value), style?.decimals)
      );
    return percent(value, style?.decimals);
  }
  return number(value, style?.decimals);
}
function cellClass(row: number, col: number) {
  const value = valueAt(row, col);
  const range = referencedRanges.value.find(
    (r) => col >= r.left && col <= r.right && row >= r.top && row <= r.bottom,
  );
  const color =
    hasGrowth(row, col) && typeof value === 'number'
      ? matchedRule(rules.value, value)
      : null;
  return {
    'is-numeric': typeof value === 'number' || (row === 0 && col >= 2),
    'is-active': isActive(row, col),
    'is-range-selected': isSelected(row, col) && !isActive(row, col),
    'is-reference': Boolean(range),
    'is-reference-top': row === range?.top,
    'is-reference-bottom': row === range?.bottom,
    'is-reference-left': col === range?.left,
    'is-reference-right': col === range?.right,
    ...(color ? { ['xl-rule--' + color]: true } : {}),
  };
}
function cellStyle(row: number, col: number) {
  const style = styles.value[styleKey(row, col)];
  if (!style) return undefined;
  return {
    fontWeight: style.bold ? 600 : undefined,
    fontStyle: style.italic ? 'italic' : undefined,
    textDecoration: [
      style.underline && 'underline',
      style.strike && 'line-through',
    ]
      .filter(Boolean)
      .join(' '),
    fontFamily: style.font === 'Poppins' ? 'var(--xl-hero-font)' : undefined,
    backgroundColor: style.fill ? 'var(--xl-accent-soft)' : undefined,
  };
}
const gridRows = computed(() =>
  visibleRows.value.map((rowId) => ({
    rowId,
    A: raw(rowId, 0),
    B: raw(rowId, 1),
    C: raw(rowId, 2),
    D: raw(rowId, 3),
    E: raw(rowId, 4),
    F: raw(rowId, 5),
  })),
);
const gridDisplay = computed(() =>
  activeSheet.value.cells.map((_, row) =>
    workbookColumns.map((_, col) => displayCell(row, col)),
  ),
);
const gridClasses = computed(() =>
  activeSheet.value.cells.map((_, row) =>
    workbookColumns.map((_, col) => cellClass(row, col)),
  ),
);
const gridFormatting = computed<DataGridFormattingPresetState>(() => ({
  cells: visibleRows.value.flatMap((sourceRow, row) =>
    workbookColumns.flatMap((_, column) => {
      const style = styles.value[styleKey(sourceRow, column)];
      if (
        !style ||
        !['bold', 'italic', 'underline', 'strike', 'font', 'fill'].some(
          (key) => key in style,
        )
      )
        return [];
      return [
        {
          range: { start: { row, column } },
          format: {
            appearance: {
              bold: style.bold,
              italic: style.italic,
              underline: style.underline,
              strike: style.strike,
              fontFamily:
                style.font === 'Poppins'
                  ? 'Poppins, system-ui, sans-serif'
                  : undefined,
              fillColor: style.fill ? 'var(--xl-hero-tint)' : undefined,
            },
          },
        },
      ];
    }),
  ),
}));
function setStyle<K extends keyof Style>(key: K, value: Style[K]) {
  const coordinates = styleKey(selected.value.row, selected.value.col);
  styles.value[coordinates] = { ...activeStyle.value, [key]: value };
}
function applyFormat(format: string) {
  setStyle('format', format);
}
function changeDecimals(change: number) {
  const current =
    activeStyle.value.decimals ?? (numberMode.value === 'percent' ? 1 : 0);
  setStyle('decimals', Math.min(5, Math.max(0, current + change)));
}
function selectCell(row: number, col: number) {
  gridRange.value = null;
  selected.value = { row, col };
  draft.value = inputValue();
}
function onGridSelect(cell: Cell) {
  selectCell(cell.row, cell.col);
}
function selectSheet(index: number) {
  activeIndex.value = index;
  query.value = '';
  const name = activeSheet.value.name;
  selectCell(
    ['Summary', 'Revenue', 'Costs'].includes(name) ? 7 : 0,
    name === 'Revenue' ? 5 : name === 'Summary' || name === 'Costs' ? 4 : 0,
  );
}
function addSheet() {
  let i = 1;
  while (sheets.value.some((sheet) => sheet.name === `Sheet${i}`)) i++;
  sheets.value = [
    ...sheets.value,
    { name: `Sheet${i}`, cells: Array.from({ length: 10 }, () => []) },
  ];
  selectSheet(sheets.value.length - 1);
}
function toggleFilter() {
  filterOpen.value = !filterOpen.value;
  if (!filterOpen.value) query.value = '';
}
function focusCell() {
  void forecastGrid.value?.focusSelection();
}
let revision = 0;
type FormulaCalculator = Parameters<typeof recalculatePreview>[0];
let formulaEngine: Promise<FormulaCalculator> | undefined;
function loadFormulaEngine() {
  formulaEngine ??= import('@revolist/revogrid-pro')
    .then((module) => module.calculateFormulaWorkbook)
    .catch((error) => {
      formulaEngine = undefined;
      throw error;
    });
  return formulaEngine;
}
async function calculate(candidate: WorkbookSheet[]): Promise<PreviewResults> {
  const engine = await loadFormulaEngine();
  return recalculatePreview(engine, candidate);
}
async function replaceValues(edits: Edit[], direction: 'before' | 'after') {
  const update = ++revision;
  sheets.value = sheets.value.map((sheet, index) => {
    const sheetEdits = edits.filter((edit) => edit.sheet === index);
    if (!sheetEdits.length) return sheet;
    const cells = sheet.cells.map((row, i) => {
      const rowEdits = sheetEdits.filter((edit) => edit.row === i);
      if (!rowEdits.length) return row;
      const next = Array.from(
        { length: workbookColumns.length },
        (_, c) => row[c] ?? null,
      );
      for (const edit of rowEdits) next[edit.col] = edit[direction];
      return next;
    });
    return { ...sheet, cells };
  });
  draft.value = inputValue();
  try {
    const next = await calculate(sheets.value);
    if (update === revision) results.value = next;
  } catch {
    if (update === revision)
      notice.value =
        'The formula engine could not load. Refresh the page to try again.';
  }
}
function recordEdits(changes: Array<Cell & { value: unknown }>) {
  const edits = changes.flatMap(({ row, col, value }) => {
    const before = raw(row, col);
    const after =
      typeof value === 'string'
        ? parseInput(value)
        : value instanceof Date ||
            typeof value === 'number' ||
            typeof value === 'boolean'
          ? value
          : null;
    return Object.is(before, after)
      ? []
      : [{ row, col, sheet: activeIndex.value, before, after }];
  });
  if (!edits.length) return;
  undoStack.value.push(edits);
  redoStack.value = [];
  void replaceValues(edits, 'after');
}
function onGridEdit(changes: Array<Cell & { value: unknown }>) {
  recordEdits(changes);
}
function parseInput(text: string): WorkbookValue {
  const clean = text.trim();
  if (!clean) return null;
  if (/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(clean)) return Number(clean);
  return text;
}
function commitFormula(restore = false) {
  if (fileBusy.value) return;
  const changed = draft.value !== inputValue();
  const value = draft.value;
  formulaFocused.value = false;
  if (changed) recordEdits([{ ...selected.value, value }]);
  if (restore) focusCell();
}
function onFormulaBlur() {
  if (formulaFocused.value) void commitFormula();
}
function cancelFormula() {
  draft.value = inputValue();
  formulaFocused.value = false;
  focusCell();
}
function undo() {
  const edits = undoStack.value.pop();
  if (!edits) return;
  redoStack.value.push(edits);
  void replaceValues(edits, 'before');
}
function redo() {
  const edits = redoStack.value.pop();
  if (!edits) return;
  undoStack.value.push(edits);
  void replaceValues(edits, 'after');
}
async function onFileInput(event: Event) {
  const field = event.target as HTMLInputElement;
  const file = field.files?.[0];
  field.value = '';
  if (!file || fileBusy.value) return;
  if (
    !file.name.toLowerCase().endsWith('.xlsx') ||
    file.size > 2 * 1024 * 1024
  ) {
    notice.value = 'Choose an .xlsx file under 2 MB for this preview.';
    return;
  }
  fileBusy.value = true;
  notice.value = 'Opening workbook…';
  try {
    importedComponent.value ??= (
      await import('./ExcelImportedWorkbook.vue')
    ).default;
    await nextTick();
    const editor = importedEditor.value;
    if (!editor) throw new Error('Could not start the workbook preview.');
    await editor.open(file);
    importedFilename.value = file.name;
    notice.value = 'Worksheet values loaded in this browser.';
  } catch (error) {
    if (!importedFilename.value) importedComponent.value = undefined;
    notice.value =
      error instanceof RangeError
        ? 'This workbook is too large to preview.'
        : 'Could not read worksheet values from this file.';
  } finally {
    fileBusy.value = false;
  }
}
function showForecast() {
  importedFilename.value = '';
  importedComponent.value = undefined;
  notice.value = '';
}
async function download() {
  if (fileBusy.value) return;
  fileBusy.value = true;
  notice.value = 'Preparing workbook…';
  try {
    if (importedFilename.value) {
      if (!importedEditor.value)
        throw new Error('Could not export this workbook.');
      await importedEditor.value.exportFile(importedFilename.value);
      notice.value = 'Worksheet values downloaded.';
      return;
    }
    const { exportPreviewWorkbook } = await import('./excelHeroFiles');
    const calculated = await calculate(sheets.value);
    const formats = Object.fromEntries(
      Object.entries(styles.value).flatMap(([key, style]) => {
        if (!style.format && style.decimals === undefined) return [];
        const decimals = style.decimals ? '.' + '0'.repeat(style.decimals) : '';
        return [
          [
            key,
            style.format === 'currency'
              ? '$#,##0' + decimals
              : style.format === 'percent'
                ? '0' + decimals + '%'
                : '#,##0' + decimals,
          ],
        ];
      }),
    );
    await exportPreviewWorkbook(
      forecastFilename,
      sheets.value,
      calculated,
      formats,
      styles.value,
    );
    notice.value = 'Workbook downloaded.';
  } catch {
    notice.value = 'Could not export this workbook.';
  } finally {
    fileBusy.value = false;
  }
}
const rulesPreview = computed(() =>
  (sheets.value[0]?.cells ?? []).slice(1, 7).map((row, index) => {
    const value = results.value.Summary?.[index + 1]?.[5];
    return {
      index,
      label: row[0],
      value:
        typeof value === 'number'
          ? (value >= 0 ? '+' : '') + percent(value)
          : '–',
      color:
        typeof value === 'number'
          ? matchedRule(draftRules.value, value)
          : undefined,
    };
  }),
);
function showRules() {
  draftRules.value = rules.value.map((rule) => ({ ...rule }));
  editedRuleIndex.value = 0;
  settingsDialog.value?.showModal();
}
function applyRules() {
  rules.value = draftRules.value.map((rule) => ({ ...rule }));
  settingsDialog.value?.close();
}
function showEmbed() {
  copied.value = false;
  embedDialog.value?.showModal();
}
async function copyInstall() {
  try {
    await navigator.clipboard.writeText(installCommand.value);
    copied.value = true;
  } catch {
    copied.value = false;
  }
}
</script>

<style src="./excelHero.scss" lang="scss"></style>
