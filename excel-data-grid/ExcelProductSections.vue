<template>
  <div class="xl-product-sections">
    <section
      id="features"
      ref="featureElement"
      class="xl-product-block xl-product-block--paper"
      aria-labelledby="xl-features-title"
    >
      <div class="xl-product-container">
        <header class="xl-section-head xl-section-head--legend">
          <div>
            <p class="xl-kicker">Excel capabilities</p>
            <h2 id="xl-features-title">
              Excel features your users already expect
            </h2>
            <p>
              Try the same spreadsheet features your users rely on, inside a
              data grid your application controls.
            </p>
          </div>
          <div class="xl-feature-legend" aria-label="Feature tiers">
            <p><span class="xl-tier">Core</span> Free and open source, MIT</p>
            <p>
              <span class="xl-tier xl-tier--pro">Pro</span> Included in the
              30-day trial
            </p>
            <a href="#core-vs-pro">Compare Core and Pro →</a>
          </div>
        </header>
        <div
          class="xl-feature-grid"
          :class="{ 'xl-previews-animate': animateFeatures }"
        >
          <article
            v-for="feature in features"
            :key="feature.title"
            class="xl-feature-card"
          >
            <div class="xl-feature-preview" aria-hidden="true">
              <template v-if="feature.preview === 'formula'">
                <div class="xl-mini-sheet xl-mini-sheet--formula">
                  <div class="xl-mini-input">
                    <i>ƒx</i> =SU<span class="xl-mini-caret"></span>
                  </div>
                  <span
                    v-for="name in ['SUM', 'SUMIF', 'SUMPRODUCT']"
                    :key="name"
                    >{{ name }} <small>math</small></span
                  >
                </div>
              </template>
              <template v-else-if="feature.preview === 'sheets'">
                <div class="xl-mini-sheet">
                  <div class="xl-mini-input">Summary!E8</div>
                  <div>=Revenue!E8 − <mark>Costs!E8</mark></div>
                  <div class="xl-mini-tabs">
                    <b>Summary</b><span>Revenue</span><span>Costs</span>
                  </div>
                </div>
              </template>
              <template v-else-if="feature.preview === 'files'">
                <div class="xl-mini-file-flow">
                  <span>in.xlsx</span><span>Your app</span><span>out.xlsx</span>
                </div>
                <div class="xl-mini-tags">
                  <span>formulas</span><span>styles</span
                  ><span>merged cells</span><span>sheets</span>
                </div>
              </template>
              <template v-else-if="feature.preview === 'editing'">
                <div class="xl-mini-sheet xl-mini-data">
                  <b
                    v-for="cell in [
                      'Jan',
                      'Feb',
                      'Mar',
                      'Apr',
                      '100',
                      '110',
                      '120',
                      '130',
                    ]"
                    :key="cell"
                    >{{ cell }}</b
                  >
                </div>
                <div class="xl-mini-tags">
                  <kbd>⌘C</kbd><kbd>⌘V</kbd><kbd>⌘Z</kbd
                  ><span>drag to fill</span>
                </div>
              </template>
              <template v-else-if="feature.preview === 'formatting'">
                <div class="xl-mini-formats">
                  <span>Q3 · merged</span>
                  <div><b>+15.7%</b><b>−1.5%</b><b>+3.6%</b><b>+11.8%</b></div>
                </div>
                <div class="xl-mini-tags">
                  <span>Rule</span><code>value &lt; 0</code>
                </div>
              </template>
              <template v-else>
                <div class="xl-mini-sheet xl-mini-rows">
                  <div><span>row</span><span>txn</span><span>amount</span></div>
                  <div
                    v-for="(value, index) in [
                      '12,400',
                      '60,671',
                      '108,942',
                      '157,213',
                    ]"
                    :key="value"
                  >
                    <span>{{ 482_110 + index }}</span
                    ><span>TX-{{ 90_411 + index }}</span
                    ><span>{{ value }}</span>
                  </div>
                </div>
              </template>
            </div>
            <div class="xl-feature-copy">
              <div>
                <h3>{{ feature.title }}</h3>
                <span
                  class="xl-tier"
                  :class="{ 'xl-tier--pro': feature.tier === 'Pro' }"
                  >{{ feature.tier }}</span
                >
              </div>
              <p>{{ feature.detail }}</p>
              <a :href="feature.href">{{ feature.action }} →</a>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section
      id="integration"
      class="xl-product-block"
      aria-labelledby="xl-integration-title"
    >
      <div id="developers" class="xl-product-container xl-integration">
        <div class="xl-integration-copy">
          <p class="xl-kicker">Developer integration</p>
          <h2 id="xl-integration-title">Add a spreadsheet to your app</h2>
          <p>
            One grid core with typed framework wrappers. Start with rows and
            columns, and add spreadsheet modules as your product grows.
          </p>
          <ol class="xl-steps">
            <li>
              <div>
                <strong>Install the package</strong>
                <p>Choose the package for your framework.</p>
                <code class="excel-install-line">{{ installCommand }}</code>
              </div>
            </li>
            <li>
              <div>
                <strong>Render the grid</strong>
                <p>
                  Pass your rows and columns to turn on familiar editing,
                  selection and clipboard interactions.
                </p>
              </div>
            </li>
            <li>
              <div>
                <strong>Add Pro modules</strong>
                <p>
                  Use the 30-day Pro trial to evaluate formulas, history and
                  Excel import and export.
                </p>
              </div>
            </li>
          </ol>
          <div class="xl-link-row">
            <a :href="integration.guide">Getting started guide →</a
            ><a href="/guide/cell/formula">Formula guide →</a>
          </div>
        </div>
        <div class="xl-integration-code">
          <div class="xl-integration-code__top">
            <div
              role="tablist"
              aria-label="Framework examples"
              class="xl-code-tabs"
            >
              <button
                v-for="name in frameworkNames"
                :id="`xl-framework-${name}`"
                :key="name"
                role="tab"
                type="button"
                :tabindex="framework === name ? 0 : -1"
                :aria-selected="framework === name"
                aria-controls="xl-code-sample"
                @click="framework = name"
                @keydown="onFrameworkKeydown($event, name)"
              >
                {{ name }}
              </button>
            </div>
            <button type="button" class="xl-copy-button" @click="copySnippet">
              {{ copyFeedback || 'Copy' }}
            </button>
            <span class="xl-screen-reader" role="status">{{
              copyFeedback
            }}</span>
          </div>
          <ExcelHighlightedCode
            id="xl-code-sample"
            class="excel-code-panel__sample"
            role="tabpanel"
            tabindex="0"
            :aria-labelledby="`xl-framework-${framework}`"
            :code="integration.code"
            :language="integration.language"
            :label="`${framework} RevoGrid integration example`"
          />
          <div class="xl-integration-code__bottom">
            <span>{{ integration.filename }}</span
            ><span>TypeScript types included</span
            ><a :href="integration.guide">Open guide →</a>
          </div>
        </div>
        <div class="xl-extension-grid">
          <article
            v-for="extension in content.developer.extensions"
            :key="extension.title"
          >
            <FontAwesomeSvgIcon :name="extension.icon" />
            <strong>{{ extension.title }}</strong>
            <p>{{ extension.detail }}</p>
          </article>
        </div>
      </div>
    </section>

    <section
      id="data-grid"
      class="xl-product-block xl-product-block--paper"
      aria-labelledby="xl-grid-title"
    >
      <div class="xl-product-container">
        <header class="xl-section-head">
          <p class="xl-kicker">Beyond the spreadsheet</p>
          <h2 id="xl-grid-title">A full JavaScript data grid underneath</h2>
          <p>
            Pick a workflow to try it in the grid, or see the code behind it.
          </p>
        </header>
        <div class="xl-workflow-layout">
          <div class="xl-workflow-list" aria-label="Data grid workflows">
            <button
              v-for="item in workflows"
              :id="item.id"
              :key="item.id"
              type="button"
              :aria-pressed="activeWorkflow === item.id"
              aria-controls="xl-workflow-example"
              @click="chooseWorkflow(item.id)"
            >
              <span class="xl-workflow-icon" aria-hidden="true"
                ><FontAwesomeSvgIcon :name="item.icon"
              /></span>
              <span
                ><strong>{{ item.title }}</strong
                ><small>{{ item.detail }}</small></span
              >
            </button>
          </div>
          <div
            id="xl-workflow-example"
            class="xl-workflow-preview"
            :aria-label="`${workflow.title} example`"
          >
            <div class="xl-workflow-controls">
              <div aria-label="Example view">
                <button
                  type="button"
                  :aria-pressed="!showWorkflowCode"
                  @click="showWorkflowCode = false"
                >
                  Preview
                </button>
                <button
                  type="button"
                  :aria-pressed="showWorkflowCode"
                  @click="showWorkflowCode = true"
                >
                  Code
                </button>
              </div>
              <a :href="workflow.guide">{{ workflow.docsLabel }} →</a>
            </div>
            <div v-show="showWorkflowCode">
              <ExcelHighlightedCode
                :code="workflow.code"
                :label="`${workflow.title} code example`"
              />
            </div>
            <div v-show="!showWorkflowCode" class="xl-workflow-live">
              <template v-if="mountExamples">
                <ExcelClipboardSection
                  v-if="activeWorkflow === 'copy-paste'"
                  id="xl-grid-preview-copy-paste"
                  :content="content.clipboard"
                />
                <ExcelFilteringSection
                  v-else-if="activeWorkflow === 'filtering'"
                  id="xl-grid-preview-filtering"
                  :content="content.filtering"
                />
                <ExcelStructureSection
                  v-else-if="activeWorkflow === 'structure'"
                  id="xl-grid-preview-structure"
                  :content="content.structure"
                />
                <ExcelGroupingSection
                  v-else-if="activeWorkflow === 'grouping'"
                  id="xl-grid-preview-grouping"
                  :content="content.grouping"
                />
                <ExcelTreeSection
                  v-else-if="activeWorkflow === 'tree'"
                  id="xl-grid-preview-tree"
                  :content="content.tree"
                />
                <ExcelRemoteSection
                  v-else-if="activeWorkflow === 'remote-data'"
                  id="xl-grid-preview-remote-data"
                  :content="content.remote"
                />
                <ExcelEditingSection
                  v-else-if="activeWorkflow === 'editing'"
                  id="xl-grid-preview-editing"
                  :content="content.editing"
                />
              </template>
              <p v-else class="xl-workflow-loading">{{ workflow.detail }}</p>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section
      id="performance"
      class="xl-product-block xl-product-block--performance"
      aria-labelledby="xl-performance-title"
    >
      <div class="xl-product-container">
        <header class="xl-section-head">
          <p class="xl-kicker">Performance</p>
          <h2 id="xl-performance-title">Built for millions of rows</h2>
          <p>
            Row and column virtualization render the viewport rather than the
            entire dataset. Start with the live fixture, or run the benchmarks
            on your hardware.
          </p>
        </header>
        <div id="scale" class="xl-performance-layout">
          <div ref="scaleElement" class="xl-scale-live">
            <div class="xl-scale-figure">
              <div class="xl-scale-figure__top">
                <strong>How virtualization works</strong><span>50,000 × 7</span>
              </div>
              <div
                v-if="!mountScale"
                class="xl-scale-figure__viewport"
                :class="{
                  'xl-scale-figure__viewport--paused':
                    scaleMotionPaused || !scaleOnScreen,
                }"
                aria-hidden="true"
              >
                <div class="xl-scale-figure__window"></div>
                <span
                  v-for="line in 13"
                  :key="line"
                  class="xl-scale-figure__line"
                  :style="{
                    '--line': line,
                    '--length': `${72 + ((line * 17) % 25)}%`,
                  }"
                ></span>
                <span class="xl-scale-figure__scroll"></span>
              </div>
              <ExcelScaleSection
                v-else
                id="xl-scale-example"
                :content="content.scale"
              />
              <p v-if="!mountScale" class="xl-scale-figure__legend">
                <span>Visible rows in the DOM</span
                ><span>Offscreen rows are virtual</span>
              </p>
              <div class="xl-scale-figure__actions">
                <button
                  type="button"
                  :aria-pressed="mountScale"
                  @click="mountScale = !mountScale"
                >
                  {{ mountScale ? 'Show diagram' : 'Try the 50,000-row grid' }}
                </button>
                <button
                  v-if="!mountScale"
                  type="button"
                  class="xl-scale-figure__motion"
                  :aria-pressed="scaleMotionPaused"
                  @click="scaleMotionPaused = !scaleMotionPaused"
                >
                  {{ scaleMotionPaused ? 'Play motion' : 'Pause motion' }}
                </button>
              </div>
            </div>
          </div>
          <div class="xl-performance-facts">
            <div class="xl-performance-metrics">
              <p>
                <strong>50,000 × 7</strong
                ><span>rows and columns in this fixture</span>
              </p>
              <p>
                <strong>Rows + columns</strong
                ><span>virtualized on both axes</span>
              </p>
              <p>
                <strong>No fixed row cap</strong
                ><span>capacity depends on your workload</span>
              </p>
            </div>
            <div class="xl-performance-table">
              <table>
                <thead>
                  <tr>
                    <th scope="col">Scenario</th>
                    <th scope="col">What to try</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <th scope="row">Read-only data grid</th>
                    <td><a href="/demo/grid-at-scale">Grid at scale</a></td>
                  </tr>
                  <tr>
                    <th scope="row">Workbook with formulas</th>
                    <td><a href="#workbook">Workbook preview</a></td>
                  </tr>
                  <tr>
                    <th scope="row">Grouped records</th>
                    <td><a href="#grouping">Grouping example</a></td>
                  </tr>
                </tbody>
              </table>
              <a href="/benchmarks">Run the benchmark yourself →</a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section
      id="use-cases"
      class="xl-product-block"
      aria-labelledby="xl-use-cases-title"
    >
      <div id="positioning" class="xl-product-container">
        <header class="xl-section-head">
          <p class="xl-kicker">In production</p>
          <h2 id="xl-use-cases-title">
            Spreadsheet workflows, inside your product
          </h2>
          <p>
            Keep bulk edits, reporting, forecasts and familiar workbook
            interactions where users already work.
          </p>
        </header>
        <div class="xl-proof-grid">
          <blockquote>
            <p>
              “Thank you for this amazing library, we are really impressed about
              the performance of the grid component.”
            </p>
            <footer>
              RevoGrid user ·
              <a href="https://github.com/revolist/revogrid/issues/141"
                >GitHub feedback →</a
              >
            </footer>
          </blockquote>
          <blockquote>
            <p>
              “I have to add my voice that it is truly wonderful. Building it
              with StencilJS was a very smart strategy!”
            </p>
            <footer>
              RevoGrid user ·
              <a href="https://github.com/revolist/revogrid/issues/193"
                >GitHub feedback →</a
              >
            </footer>
          </blockquote>
          <article class="xl-proof-code">
            <p class="xl-kicker">revolist/revogrid</p>
            <h3>Open-source Core</h3>
            <p>MIT-licensed, with development in the open.</p>
            <a href="https://github.com/revolist/revogrid">View on GitHub →</a>
          </article>
        </div>
        <div class="xl-use-case-grid">
          <article v-for="item in content.useCases.items" :key="item.id">
            <p class="xl-kicker">Use case</p>
            <h3>{{ item.title }}</h3>
            <p>{{ item.detail }}</p>
          </article>
        </div>
      </div>
    </section>

    <section
      id="core-vs-pro"
      class="xl-product-block xl-product-block--paper"
      aria-labelledby="xl-core-title"
    >
      <div id="matrix" class="xl-product-container xl-core-layout">
        <div>
          <p class="xl-kicker">Core vs Pro</p>
          <h2 id="xl-core-title">
            Start free with Core.<br />Add Pro for workbooks.
          </h2>
          <p>
            Core is the fast grid and editing model. Formulas, Excel files,
            formatting and advanced ranges are maintained Pro modules.
          </p>
          <ul class="xl-core-points">
            <li>Full Pro for 30 days, no registration or key</li>
            <li>No per-deployment fee</li>
            <li>
              Pro Advanced adds source access, Pivot, Kanban, Gantt and
              Scheduler
            </li>
          </ul>
          <div class="xl-link-row">
            <a class="xl-small-cta" href="/trial">Start 30-day Pro trial</a
            ><a href="/pricing">See pricing →</a>
          </div>
        </div>
        <div class="xl-matrix">
          <table>
            <thead>
              <tr>
                <th scope="col">Feature</th>
                <th scope="col">Core<small>MIT · free</small></th>
                <th scope="col">Pro<small>30-day trial</small></th>
              </tr>
            </thead>
            <tbody v-for="group in comparison" :key="group.title">
              <tr>
                <th colspan="3" scope="rowgroup">{{ group.title }}</th>
              </tr>
              <tr v-for="label in group.items" :key="label">
                <th scope="row">{{ label }}</th>
                <td>
                  <span aria-hidden="true">{{ group.core ? '✓' : '–' }}</span
                  ><span class="xl-screen-reader">{{
                    group.core ? 'Included' : 'Not included'
                  }}</span>
                </td>
                <td>
                  <span aria-hidden="true">✓</span
                  ><span class="xl-screen-reader">Included</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </section>

    <section id="faq" class="xl-product-block" aria-label="FAQ">
      <div class="xl-product-container xl-faq">
        <CommercialFaq id="excel-data-grid-faq" heading-anchor="xl-faq-title">
          <template #heading>
            <h2 id="xl-faq-title">Frequently asked questions</h2>
            <p>
              Something else?
              <a href="mailto:contact@revolist.eu">Talk to the team →</a>
            </p>
          </template>
        </CommercialFaq>
      </div>
    </section>

    <section class="xl-final" aria-labelledby="xl-final-title">
      <div class="xl-product-container">
        <p class="xl-kicker">Ready when you are</p>
        <h2 id="xl-final-title">
          Give users the spreadsheet they already know
        </h2>
        <p>
          Formulas, worksheets and Excel files inside your own product, with
          your data and logic in control.
        </p>
        <div class="xl-link-row">
          <a class="xl-small-cta" href="/trial">Start free trial</a
          ><a class="xl-final-secondary" href="#workbook"
            >Explore Excel Workbook</a
          >
        </div>
        <p>
          <code>pnpm add @revolist/react-datagrid</code> ·
          <a href="/guide/react/">Read the docs →</a>
        </p>
        <small
          >30-day Pro trial · No registration required · No deployment
          fees</small
        >
      </div>
    </section>
  </div>
</template>

<script setup lang="ts">
import {
  computed,
  defineAsyncComponent,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
} from 'vue';
import FontAwesomeSvgIcon from '../.vitepress/theme/home-v2/FontAwesomeSvgIcon.vue';
import CommercialFaq from '../pro/CommercialFaq.vue';
import ExcelHighlightedCode from './ExcelHighlightedCode.vue';
import { integrationExamples, workflowExamples } from './excelProductExamples';
import type { ExcelLandingContent } from './excelLandingContent';

const ExcelClipboardSection = defineAsyncComponent(
  () => import('./ExcelClipboardSection.vue'),
);
const ExcelFilteringSection = defineAsyncComponent(
  () => import('./ExcelFilteringSection.vue'),
);
const ExcelStructureSection = defineAsyncComponent(
  () => import('./ExcelStructureSection.vue'),
);
const ExcelGroupingSection = defineAsyncComponent(
  () => import('./ExcelGroupingSection.vue'),
);
const ExcelTreeSection = defineAsyncComponent(
  () => import('./ExcelTreeSection.vue'),
);
const ExcelRemoteSection = defineAsyncComponent(
  () => import('./ExcelRemoteSection.vue'),
);
const ExcelEditingSection = defineAsyncComponent(
  () => import('./ExcelEditingSection.vue'),
);
const ExcelScaleSection = defineAsyncComponent(
  () => import('./ExcelScaleSection.vue'),
);
const features = [
  {
    title: 'Formulas',
    tier: 'Pro',
    preview: 'formula',
    detail:
      '100+ Excel-like functions, autocomplete, a formula bar, named ranges, and clickable references.',
    href: '#workbook-formulas',
    action: 'Try formulas in the workbook',
  },
  {
    title: 'Multiple worksheets',
    tier: 'Pro',
    preview: 'sheets',
    detail:
      'Switch between sheets and reference cells across them. Related formulas recalculate when their inputs change.',
    href: '#workbook-worksheets',
    action: 'Try worksheets in the workbook',
  },
  {
    title: 'Excel compatibility',
    tier: 'Pro',
    preview: 'files',
    detail:
      'Import an .xlsx workbook, edit it in your product, and export supported workbook data and styles back to Excel.',
    href: '#workbook-files',
    action: 'Try import and export',
  },
  {
    title: 'Spreadsheet editing',
    tier: 'Core + Pro',
    preview: 'editing',
    detail:
      'Clipboard and range selection in Core. Smart autofill, multi-range selection and undo/redo in Pro.',
    href: '#workbook',
    action: 'Try editing in the workbook',
  },
  {
    title: 'Formatting',
    tier: 'Pro',
    preview: 'formatting',
    detail:
      'Conditional rules, cell styles, number formats, validation and merged cells.',
    href: '#workbook-formatting',
    action: 'Try formatting in the workbook',
  },
  {
    title: 'Large datasets',
    tier: 'Core',
    preview: 'scale',
    detail: 'Virtualized rows and columns keep offscreen cells out of the DOM.',
    href: '#performance',
    action: 'See benchmarks',
  },
];

const comparison = [
  {
    title: 'Editing foundation',
    core: true,
    items: [
      'Cell editing and keyboard navigation',
      'Range selection, clipboard copy and paste',
      'Sorting, filtering, virtualized rows and columns',
      'Custom renderers, editors, pinned rows and columns',
    ],
  },
  {
    title: 'Spreadsheet workflow',
    core: false,
    items: [
      'Excel-like functions, formula bar and named ranges',
      'Smart autofill and multi-range selection',
      'Undo and redo',
      'Cell validation and formatting',
    ],
  },
  {
    title: 'Workbook operations',
    core: false,
    items: [
      'Excel import and export',
      'Merged cells, context menus and advanced filters',
      'Collaborative presence',
    ],
  },
];

type Framework = keyof typeof integrationExamples;
const frameworkNames = Object.keys(integrationExamples) as Framework[];
const framework = ref<Framework>('React');
const integration = computed(() => integrationExamples[framework.value]);
const installCommand = computed(() => `pnpm add ${integration.value.pkg}`);
const copyFeedback = ref('');
let copyTimer: ReturnType<typeof setTimeout> | undefined;
async function copySnippet() {
  try {
    await navigator.clipboard.writeText(integration.value.code);
    copyFeedback.value = 'Copied';
  } catch {
    copyFeedback.value = 'Select the code to copy';
  }
  clearTimeout(copyTimer);
  copyTimer = setTimeout(() => {
    copyFeedback.value = '';
  }, 2500);
}
function onFrameworkKeydown(event: KeyboardEvent, name: Framework) {
  const index = frameworkNames.indexOf(name);
  const target = (
    {
      ArrowLeft: (index + frameworkNames.length - 1) % frameworkNames.length,
      ArrowRight: (index + 1) % frameworkNames.length,
      Home: 0,
      End: frameworkNames.length - 1,
    } as Record<string, number>
  )[event.key];
  if (target === undefined) return;
  event.preventDefault();
  framework.value = frameworkNames[target];
  void nextTick(() =>
    document.getElementById(`xl-framework-${framework.value}`)?.focus(),
  );
}

const workflows = workflowExamples;
type Workflow = (typeof workflows)[number]['id'];
const activeWorkflow = ref<Workflow>('grouping');
const workflow = computed(
  () =>
    workflows.find((item) => item.id === activeWorkflow.value) ?? workflows[0],
);
defineProps<{ content: ExcelLandingContent }>();
const mountExamples = ref(false);
const mountScale = ref(false);
const featureElement = ref<HTMLElement>();
const scaleElement = ref<HTMLElement>();
const scaleOnScreen = ref(false);
const animateFeatures = ref(false);
const scaleMotionPaused = ref(false);
const showWorkflowCode = ref(false);
let observer: IntersectionObserver | undefined;
function chooseWorkflow(id: Workflow, updateHash = true) {
  activeWorkflow.value = id;
  showWorkflowCode.value = false;
  mountExamples.value = true;
  if (updateHash && location.hash !== `#${id}`) {
    const oldURL = location.href;
    history.pushState(history.state, '', `#${id}`);
    window.dispatchEvent(
      new HashChangeEvent('hashchange', { oldURL, newURL: location.href }),
    );
  }
}
function syncWorkflowHash() {
  const hash = location.hash.slice(1);
  const id = hash === 'remote' ? 'remote-data' : hash;
  const matching = workflows.find((item) => item.id === id);
  if (matching) chooseWorkflow(matching.id, false);
  else if (!hash || hash === 'data-grid') activeWorkflow.value = 'grouping';
}
onMounted(() => {
  syncWorkflowHash();
  window.addEventListener('hashchange', syncWorkflowHash);
  window.addEventListener('popstate', syncWorkflowHash);
  if (typeof IntersectionObserver !== 'function') {
    mountExamples.value = true;
    animateFeatures.value = true;
    scaleOnScreen.value = true;
    return;
  }
  observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.target === scaleElement.value) {
          scaleOnScreen.value = entry.isIntersecting;
          continue;
        }
        if (!entry.isIntersecting) continue;
        if (entry.target === featureElement.value) animateFeatures.value = true;
        else mountExamples.value = true;
        observer?.unobserve(entry.target);
      }
    },
    { rootMargin: '320px' },
  );
  const preview = document.getElementById('xl-workflow-example');
  if (preview) observer.observe(preview);
  if (featureElement.value) observer.observe(featureElement.value);
  if (scaleElement.value) observer.observe(scaleElement.value);
});
onBeforeUnmount(() => {
  observer?.disconnect();
  window.removeEventListener('hashchange', syncWorkflowHash);
  window.removeEventListener('popstate', syncWorkflowHash);
  clearTimeout(copyTimer);
});
</script>

<style scoped lang="scss" src="./excelProductSections.scss"></style>
