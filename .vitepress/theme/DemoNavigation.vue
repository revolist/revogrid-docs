<template>
  <template v-if="isDemo">
    <aside
      id="demo-examples-navigation"
      ref="drawer"
      class="demo-nav"
      :class="{ open }"
      :role="isDrawer && open ? 'dialog' : undefined"
      :aria-modal="isDrawer && open ? true : undefined"
      :inert="isDrawer && !open"
      aria-label="Demo examples"
    >
      <header>
        <button
          ref="closeButton"
          type="button"
          aria-label="Close examples"
          @click="closeDrawer()"
        >
          ×
        </button>
      </header>
      <nav ref="featureList">
        <div
          class="demo-nav__search"
          :data-rv-color-scheme="isDark ? 'dark' : 'light'"
        >
          <SearchInput
            v-model="query"
            type="search"
            aria-label="Find a demo"
            placeholder="Find a demo"
          />
        </div>
        <div
          v-if="!queryValue || filteredFeaturedItems.length"
          class="demo-nav__pinned"
        >
          <section>
            <h2>{{ featuredGroup.label }}</h2>
            <a
              v-for="item in filteredFeaturedItems"
              :key="item.id"
              :href="item.href"
              :class="{ active: active(item.href) }"
              :aria-current="active(item.href) ? 'page' : undefined"
              @click="handleLinkClick($event, item.href)"
              ><ShowcaseViewIcon :view="item.icon" /><span>{{
                item.label
              }}</span
              ><small v-if="item.plan">{{ item.plan }}</small></a
            >
          </section>
        </div>
        <p v-if="!queryValue" class="demo-nav__eyebrow">Product demos</p>
        <section v-for="group in filteredFeatureGroups" :key="group.id">
          <h2>
            <button
              type="button"
              class="demo-nav__group-toggle"
              :aria-expanded="isGroupExpanded(group)"
              :aria-controls="`demo-nav-group-${group.id}`"
              :disabled="Boolean(queryValue)"
              @click="toggleGroup(group)"
            >
              <ShowcaseViewIcon
                v-if="group.productIcon"
                :view="group.productIcon"
              />
              <FontAwesomeSvgIcon v-else :name="group.icon" />
              <span>{{ group.label }}</span><span
                aria-hidden="true"
                class="demo-nav__chevron"
              />
            </button>
          </h2>
          <div
            :id="`demo-nav-group-${group.id}`"
            v-show="isGroupExpanded(group)"
            class="demo-nav__children"
          >
            <template v-for="(item, index) in group.items" :key="item.id">
              <h3
                v-if="
                  showcaseIds.has(item.id) &&
                  (index === 0 || !showcaseIds.has(group.items[index - 1].id))
                "
                class="demo-nav__subheading"
              >
                Showcases
              </h3>
              <a
                :href="item.href"
                :class="{ active: active(item.href) }"
                :aria-current="active(item.href) ? 'page' : undefined"
                @click="handleLinkClick($event, item.href)"
                ><FontAwesomeSvgIcon :name="item.icon" /><span>{{
                  item.label
                }}</span
                ><small v-if="item.plan">{{ item.plan }}</small></a
              >
            </template>
          </div>
        </section>
        <section
          v-if="!queryValue || filteredTechnicalItems.length"
          class="demo-nav__technical"
        >
          <h2>Technical evaluation</h2>
          <a
            v-for="item in filteredTechnicalItems"
            :key="item.id"
            :href="item.href"
            :class="{ active: active(item.href) }"
            :aria-current="active(item.href) ? 'page' : undefined"
            @click="handleLinkClick($event, item.href)"
            ><FontAwesomeSvgIcon
              :name="item.icon"
              class="demo-nav__performance-icon"
            /><span>{{ item.label }}</span
            ><small v-if="item.plan">{{ item.plan }}</small></a
          >
        </section>
        <p v-if="!hasSearchMatches">No matching demos</p>
      </nav>
    </aside>
    <button
      v-if="open"
      ref="scrim"
      class="demo-nav-scrim"
      type="button"
      aria-hidden="true"
      tabindex="-1"
      @click="closeDrawer()"
    />
  </template>
</template>
<script setup lang="ts">
import { SearchInput } from '@revolist/ui/vue';
import '@revolist/ui/styles.css';
import { useMediaQuery, useScrollLock } from '@vueuse/core';
import {
  computed,
  nextTick,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue';
import { inBrowser, useData, useRoute } from 'vitepress';
import { PRODUCT_CATALOG, type DemoId } from '../../commercial/productCatalog';
import { ADVANCED_GRID_SHOWCASES } from '../../commercial/advancedGridShowcases.ts';
import { getDemoPageConfig } from './demoPageLayout';
import FontAwesomeSvgIcon from './home-v2/FontAwesomeSvgIcon.vue';
import ShowcaseViewIcon from './home-v2/hero/showcase/ShowcaseViewIcon.vue';
const route = useRoute();
const { isDark, frontmatter } = useData();
const open = ref(false);
const isDrawer = useMediaQuery('(max-width: 1099px)');
const drawer = ref<HTMLElement | null>(null);
const closeButton = ref<HTMLButtonElement | null>(null);
const scrim = ref<HTMLButtonElement | null>(null);
const query = ref('');
const featureList = ref<HTMLElement | null>(null);
const expandedGroups = ref<Set<string>>(new Set(['data-grid']));
const manuallyCollapsedGroups = ref<Set<string>>(new Set());
const isDemo = computed(
  () =>
    frontmatter.value.demoNavigation !== false &&
    (route.path === '/demo' || route.path.startsWith('/demo/')),
);
const isPageScrollLocked = useScrollLock(inBrowser ? document.body : null);
const expandedGroupsStorageKey = 'revogrid-demo-navigation-expanded-groups';

// VitePress owns the local Menu button. We already intercept its click for
// demo pages; keep its disclosure attributes pointing at the actual drawer.
let menuControl: HTMLButtonElement | null = null;
let originalMenuAttributes: Record<string, string | null> = {};

function restoreMenuControl() {
  if (!menuControl) return;
  for (const [name, value] of Object.entries(originalMenuAttributes)) {
    if (value === null) menuControl.removeAttribute(name);
    else menuControl.setAttribute(name, value);
  }
  menuControl = null;
}

function syncMenuControl() {
  if (!inBrowser) return;
  const menu =
    isDemo.value && isDrawer.value
      ? document.querySelector<HTMLButtonElement>('.VPLocalNav .menu')
      : null;
  if (menu !== menuControl) {
    restoreMenuControl();
    if (menu) {
      menuControl = menu;
      originalMenuAttributes = {
        'aria-controls': menu.getAttribute('aria-controls'),
        'aria-expanded': menu.getAttribute('aria-expanded'),
      };
    }
  }
  menuControl?.setAttribute('aria-controls', 'demo-examples-navigation');
  menuControl?.setAttribute('aria-expanded', String(open.value));
}

// aria-modal alone does not prevent assistive technology or programmatic
// focus from reaching the covered page. The navigation is a layout-top slot
// sibling of the default theme chrome and content.
const backgroundInertElements = new Set<HTMLElement>();

function restoreModalBackground() {
  for (const element of backgroundInertElements) element.inert = false;
  backgroundInertElements.clear();
}

function syncModalBackground() {
  if (!isDemo.value || !isDrawer.value || !open.value) {
    restoreModalBackground();
    return;
  }
  for (const element of drawer.value?.parentElement?.children ?? []) {
    if (
      element instanceof HTMLElement &&
      element !== drawer.value &&
      element !== scrim.value &&
      !element.inert
    ) {
      element.inert = true;
      backgroundInertElements.add(element);
    }
  }
}

watch(
  [isDemo, isDrawer, open],
  () => {
    if (!isDemo.value || !isDrawer.value) open.value = false;
    isPageScrollLocked.value = isDemo.value && isDrawer.value && open.value;
    syncMenuControl();
    syncModalBackground();
  },
  { flush: 'post' },
);

function closeDrawer(restoreFocus = true) {
  if (!open.value) return;
  const menu = menuControl;
  open.value = false;
  if (restoreFocus) {
    void nextTick(() => {
      if (!open.value && isDemo.value && isDrawer.value && menu?.isConnected) {
        menu.focus({ preventScroll: true });
      }
    });
  }
}

function handleLinkClick(event: MouseEvent, href: string) {
  if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
  closeDrawer(active(href));
}

function openFromLocalMenu(event: MouseEvent) {
  const target = event.target;
  if (
    !isDemo.value ||
    !isDrawer.value ||
    !(target instanceof Element) ||
    !target.closest('.VPLocalNav .menu')
  )
    return;

  event.preventDefault();
  event.stopImmediatePropagation();
  syncMenuControl();
  open.value = true;
  void nextTick(() => {
    if (open.value) closeButton.value?.focus({ preventScroll: true });
  });
}

function drawerFocusableElements() {
  return Array.from(
    drawer.value?.querySelectorAll<HTMLElement>(
      'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ) ?? [],
  ).filter(
    (element) =>
      element.tabIndex >= 0 &&
      element.getClientRects().length > 0 &&
      getComputedStyle(element).visibility === 'visible',
  );
}

function handleDrawerKeydown(event: KeyboardEvent) {
  if (!open.value || !isDrawer.value || !drawer.value || event.isComposing)
    return;
  if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    closeDrawer();
    return;
  }
  if (event.key !== 'Tab') return;

  const focusable = drawerFocusableElements();
  const index = focusable.indexOf(document.activeElement as HTMLElement);
  if (
    index < 0 ||
    (event.shiftKey ? index === 0 : index === focusable.length - 1)
  ) {
    event.preventDefault();
    (event.shiftKey ? focusable.at(-1) : focusable[0])?.focus();
  }
}

onMounted(() => {
  try {
    const storedValue = localStorage.getItem(expandedGroupsStorageKey);
    const storedGroups = storedValue === null ? null : JSON.parse(storedValue);
    if (Array.isArray(storedGroups)) {
      expandedGroups.value = new Set(
        storedGroups.filter(
          (value) => typeof value === 'string' && featureGroupIds.has(value),
        ),
      );
    }
  } catch {
    expandedGroups.value = new Set();
  }
  document.addEventListener('click', openFromLocalMenu, true);
  document.addEventListener('keydown', handleDrawerKeydown, true);
  void nextTick(() => {
    syncMenuControl();
    keepActiveDemoVisible();
  });
});
onBeforeUnmount(() => {
  document.removeEventListener('click', openFromLocalMenu, true);
  document.removeEventListener('keydown', handleDrawerKeydown, true);
  restoreMenuControl();
  restoreModalBackground();
  isPageScrollLocked.value = false;
});

const createItem = (
  id: DemoId,
  label: string,
  href: string,
  icon = 'grid',
  aliases: readonly string[] = [],
) => {
  const catalogDemo = PRODUCT_CATALOG.demos[id];
  const page = getDemoPageConfig(id);

  return {
    id,
    label,
    href,
    icon,
    searchTerms: [
      label,
      catalogDemo.title,
      page.title,
      id.replaceAll('-', ' '),
      ...aliases,
      ...page.featureBadges.map((feature) => feature.label),
    ].map((term) => term.toLowerCase()),
    plan:
      catalogDemo.planId === 'open-source'
        ? 'Free'
        : catalogDemo.planId === 'pro-lite'
          ? 'Pro'
          : 'Advanced',
  };
};
const featuredGroup = {
  id: 'featured-applications',
  label: 'Featured applications',
  items: [
    createItem('planning', 'Project workspace', '/demo/', 'planning', [
      'planning',
    ]),
    createItem(
      'excel-workbook',
      'Excel Workbook',
      PRODUCT_CATALOG.demos['excel-workbook'].pageUrl,
      'workbook',
      ['Spreadsheet', 'Formulas', 'XLSX'],
    ),
    createItem(
      'pivot-charts',
      'Analytics Dashboard',
      '/demo/pivot-charts',
      'dashboard',
      ['Charts dashboard', 'Pivot'],
    ),
    createItem(
      'financial-reporting',
      'Financial Reporting',
      PRODUCT_CATALOG.demos['financial-reporting'].pageUrl,
      'financial-reporting',
      ['Finance', 'Profit & Loss', 'Budget', 'Forecast', 'General Ledger'],
    ),
  ],
};
const technicalGroup = {
  id: 'technical-evaluation',
  label: 'Technical evaluation',
  items: [
    createItem(
      'grid-at-scale',
      'Performance',
      '/demo/grid-at-scale',
      'rocket',
      ['HR'],
    ),
  ],
};
const ganttShowcaseIds = new Set<DemoId>([
  'construction-operations',
  'gantt-erp',
  'gantt-resource-planning',
  'gantt-professional-services',
]);
const showcaseItems = [
  ...ADVANCED_GRID_SHOWCASES.filter(
    ({ id }) =>
      id !== 'service-visits' &&
      id !== 'job-schedule' &&
      id !== 'reliability-index',
  ).flatMap(({ id, title }) => [
    ...(id === 'project-budget'
      ? [
          createItem(
            'project-tracker',
            'Task Board',
            '/demo/task-board',
            'listCheck',
            ['Color', 'Data grid'],
          ),
        ]
      : []),
    createItem(id, title, PRODUCT_CATALOG.demos[id].pageUrl, 'grid', [
      'Data grid',
    ]),
  ]),
  createItem(
    'excel',
    'Collaboration',
    PRODUCT_CATALOG.demos.excel.pageUrl,
    'users',
    ['Excel', 'Spreadsheet', 'Data grid'],
  ),
  createItem(
    'service-visits',
    'Visit Planner',
    PRODUCT_CATALOG.demos['service-visits'].pageUrl,
    'grid',
    ['Data grid'],
  ),
  createItem(
    'job-schedule',
    'Crew Timesheets',
    PRODUCT_CATALOG.demos['job-schedule'].pageUrl,
    'grid',
    ['Data grid'],
  ),
  createItem(
    'pivot-financial',
    'Financial analysis',
    '/demo/pivot-financial',
    'chartColumn',
    ['Pivot'],
  ),
  createItem(
    'pivot-operations',
    'Ticket investigation',
    '/demo/pivot-operations',
    'chartColumn',
    ['Pivot'],
  ),
  createItem(
    'reliability-index',
    'Service Health',
    PRODUCT_CATALOG.demos['reliability-index'].pageUrl,
    'chartColumn',
  ),
  ...Array.from(ganttShowcaseIds, (id) => {
    const { title, pageUrl } = PRODUCT_CATALOG.demos[id];
    return createItem(id, title, pageUrl, 'gantt');
  }),
  createItem(
    'property-booking',
    'Property booking',
    '/demo/property-booking',
    'calendarDays',
    ['Scheduler', 'Reservations', 'Hospitality', 'Nightly stays'],
  ),
  createItem(
    'event-scheduler',
    'Shift scheduling',
    '/demo/event-scheduler',
    'calendarDays',
    ['Scheduler', 'Calendar', 'Event scheduler'],
  ),
];
const showcaseIds = new Set(showcaseItems.map((item) => item.id));
const featureGroups = [
  {
    id: 'data-grid',
    label: 'Data grid',
    productIcon: 'grid' as const,
    items: [
      createItem('tree-data', 'Tree data', '/demo/tree-data', 'tree'),
      createItem(
        'filtering',
        'Advanced filtering',
        '/demo/filtering',
        'filter',
      ),
      createItem('ai-agent', 'AI Agent', '/demo/ai-agent', 'message'),
      createItem(
        'infinity-scroll',
        'Server-side scrolling',
        '/demo/infinity-scroll',
        'server',
      ),
      createItem(
        'column-collapse',
        'Column collapse',
        '/demo/column-collapse',
        'collapseColumns',
      ),
      createItem(
        'context-menu',
        'Grid formatting',
        '/demo/context-menu',
        'tool',
        ['Context menu'],
      ),
      createItem(
        'row-master',
        'Master detail',
        '/demo/row-master',
        'rectangleList',
        ['Row master'],
      ),
      createItem(
        'audit-history',
        'Audit history',
        '/demo/audit-history',
        'edit',
      ),
      createItem(
        'project-portfolio',
        'Row Grouping',
        '/demo/project-portfolio',
        'chart',
        ['Project portfolio'],
      ),
    ],
  },
  {
    id: 'pivot',
    label: 'Pivot & Charts',
    productIcon: 'pivot' as const,
    items: [
      createItem('pivot', 'Pivot table', '/demo/pivot', 'chartColumn'),
      createItem(
        'pivot-import',
        'Pivot your data',
        '/demo/pivot-import',
        'chartColumn',
      ),
      createItem(
        'pivot-scale',
        'Pivot at scale',
        '/demo/pivot-scale',
        'chartColumn',
      ),
    ],
  },
  {
    id: 'gantt',
    label: 'Gantt',
    productIcon: 'gantt' as const,
    items: [
      createItem('gantt', 'Gantt chart', '/demo/gantt', 'gantt'),
      createItem(
        'gantt-big-data',
        '10K tasks',
        '/demo/gantt-big-data',
        'gantt',
      ),
      createItem(
        'gantt-horizontal-big-data',
        '20-year timeline',
        '/demo/gantt-horizontal-big-data',
        'gantt',
      ),
    ],
  },
  {
    id: 'scheduler',
    label: 'Scheduler',
    productIcon: 'scheduler' as const,
    items: [
      createItem(
        'scheduler-basic',
        'Basic scheduler',
        '/demo/scheduler-basic',
        'calendarDays',
        ['Resource timeline', 'Events', 'Drag and drop'],
      ),
      createItem('calendar', 'Calendar', '/demo/calendar', 'calendarDays', [
        'Events',
        'Week',
        'Month',
        'Schedule',
      ]),
    ],
  },
  {
    id: 'kanban',
    label: 'Kanban',
    productIcon: 'kanban' as const,
    items: [
      createItem('kanban', 'Task board', '/demo/kanban', 'columns'),
      createItem(
        'kanban-performance',
        '50K cards',
        '/demo/kanban-performance',
        'columns',
      ),
      createItem(
        'kanban-server-loading',
        'Server loading',
        '/demo/kanban-server-loading',
        'columns',
      ),
    ],
  },
].map((group) => ({
  ...group,
  items: [
    ...group.items,
    ...showcaseItems.filter((item) => showcaseSection(item.id) === group.id),
  ],
}));
const featureGroupIds = new Set(featureGroups.map((group) => group.id));
function showcaseSection(id: DemoId) {
  if (
    id === 'pivot-charts' ||
    id === 'pivot-financial' ||
    id === 'pivot-operations' ||
    id === 'reliability-index'
  )
    return 'pivot';
  if (ganttShowcaseIds.has(id)) return 'gantt';
  if (id === 'property-booking' || id === 'event-scheduler') return 'scheduler';
  return 'data-grid';
}
const queryValue = computed(() => query.value.trim().toLowerCase());
const filteredFeaturedItems = computed(() =>
  featuredGroup.items.filter((item) =>
    matchesSearch(featuredGroup, item, queryValue.value),
  ),
);
const filteredTechnicalItems = computed(() =>
  technicalGroup.items.filter((item) =>
    matchesSearch(technicalGroup, item, queryValue.value),
  ),
);
const filteredFeatureGroups = computed(() =>
  featureGroups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) =>
        matchesSearch(group, item, queryValue.value),
      ),
    }))
    .filter((group) => group.items.length),
);
const hasSearchMatches = computed(
  () =>
    filteredFeaturedItems.value.length > 0 ||
    filteredTechnicalItems.value.length > 0 ||
    filteredFeatureGroups.value.length > 0,
);

function matchesSearch(
  group:
    | (typeof featureGroups)[number]
    | typeof featuredGroup
    | typeof technicalGroup,
  item: ReturnType<typeof createItem>,
  value: string,
) {
  return (
    !value ||
    group.label.toLowerCase().includes(value) ||
    (showcaseIds.has(item.id) && 'showcases'.includes(value)) ||
    item.searchTerms.some((term) => term.includes(value))
  );
}

function groupHasActive(group: (typeof featureGroups)[number]) {
  return group.items.some((item) => active(item.href));
}

function isGroupExpanded(group: (typeof featureGroups)[number]) {
  return (
    Boolean(queryValue.value) ||
    (groupHasActive(group) && !manuallyCollapsedGroups.value.has(group.id)) ||
    expandedGroups.value.has(group.id)
  );
}

function toggleGroup(group: (typeof featureGroups)[number]) {
  if (queryValue.value) return;
  const next = new Set(expandedGroups.value);
  const manuallyCollapsed = new Set(manuallyCollapsedGroups.value);
  if (isGroupExpanded(group)) {
    next.delete(group.id);
    if (groupHasActive(group)) manuallyCollapsed.add(group.id);
  } else {
    next.add(group.id);
    manuallyCollapsed.delete(group.id);
  }
  expandedGroups.value = next;
  manuallyCollapsedGroups.value = manuallyCollapsed;
  try {
    localStorage.setItem(expandedGroupsStorageKey, JSON.stringify([...next]));
  } catch {
    // Disclosure state remains usable when browser storage is unavailable.
  }
}

function keepActiveDemoVisible() {
  featureList.value?.querySelector<HTMLElement>('a.active')?.scrollIntoView({
    block: 'nearest',
    inline: 'nearest',
  });
}

watch(
  () => route.path,
  () => {
    manuallyCollapsedGroups.value = new Set();
    closeDrawer(false);
    void nextTick(() => {
      syncMenuControl();
      keepActiveDemoVisible();
    });
  },
  { flush: 'post' },
);
function normalize(path: string) {
  const normalized = path.replace(/\/$/, '');
  return normalized === '/demo' ? '/demo/' : normalized;
}
function active(href: string) {
  const path = normalize(route.path);
  if (href === '/demo/') return path === '/demo/' || path === '/demo/planning';
  if (href === '/demo/grid-at-scale')
    return path === href || path === '/demo/hr';
  return path === href;
}
</script>
<style scoped>
.demo-nav {
  position: fixed;
  z-index: calc(var(--vp-z-index-nav) - 1);
  top: 0;
  bottom: 0;
  left: 0;
  width: var(--demo-sidebar-width, 276px);
  display: flex;
  flex-direction: column;
  padding: calc(var(--vp-nav-height) + 16px) 0 0 10px;
  color: var(--vp-c-neutral);
  font-size: 13px;
  line-height: 21px;
}
.demo-nav header {
  display: none;
  height: 32px;
  margin-right: 10px;
  padding: 0;
  font-size: 14px;
  font-weight: 650;
  letter-spacing: -0.01em;
}
.demo-nav header button {
  display: none;
}
.demo-nav__search {
  --rv-control-font-size: 1em;

  position: sticky;
  z-index: 2;
  top: 0;
  padding: 4px 3px 9px;
  background: var(--vp-c-bg);
}
.demo-nav nav {
  flex: 1;
  min-height: 0;
  width: 100%;
  overflow: auto;
  padding: 0 10px 16px 0;
  scroll-padding-block-start: 48px;
  scrollbar-gutter: stable;
  scrollbar-width: thin;
}
.demo-nav__subheading {
  margin: 26px 8px 4px;
  color: var(--vp-c-text-2);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.06em;
  line-height: 16px;
  text-transform: uppercase;
}
.demo-nav__subheading:first-child {
  margin-top: 14px;
}
.demo-nav__pinned {
  flex: none;
  margin-top: 12px;
  padding: 0 10px 13px 0;
}
.demo-nav nav::-webkit-scrollbar {
  width: 10px;
}
.demo-nav nav::-webkit-scrollbar-track {
  background: transparent;
}
.demo-nav nav::-webkit-scrollbar-thumb {
  border: 3px solid transparent;
  border-radius: 10px;
  background: color-mix(in srgb, currentColor 50%, transparent);
  background-clip: padding-box;
}
.demo-nav section {
  margin: 0 0 2px;
}
.demo-nav__pinned section {
  margin: 0;
}
.demo-nav h2 {
  margin: 0;
  color: var(--vp-c-text-1);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.075em;
  text-transform: uppercase;
}
.demo-nav__pinned h2,
.demo-nav__technical h2 {
  margin: 0 8px 6px;
}
.demo-nav__technical {
  margin: 14px 0 0;
}
.demo-nav__eyebrow {
  margin: 0 9px 5px;
  color: var(--vp-c-text-1);
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.075em;
  line-height: 24px;
  text-transform: uppercase;
}
.demo-nav__group-toggle {
  display: grid;
  grid-template-columns: 16px minmax(0, 1fr) auto;
  width: 100%;
  min-height: 42px;
  align-items: center;
  gap: 8px;
  padding: 7px 10px 7px 9px;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  cursor: pointer;
  font: inherit;
  font-size: 13px;
  letter-spacing: -0.01em;
  text-align: left;
  text-transform: none;
}
.demo-nav__group-toggle:hover {
  background: var(--vp-c-default-soft);
}
.demo-nav__group-toggle:disabled {
  cursor: default;
}
.demo-nav__group-toggle:focus-visible {
  outline: 2px solid var(--demo-focus-color);
  outline-offset: -2px;
}
.demo-nav__group-toggle :deep(.fa-svg-icon) {
  width: 22px;
  height: 22px;
  justify-self: center;
  color: var(--vp-c-text-2);
  opacity: 0.82;
}
.demo-nav__group-toggle :deep(.showcase-view-icon) {
  width: 16px;
  height: 16px;
}
.demo-nav__chevron {
  width: 7px;
  height: 7px;
  flex: none;
  transform: rotate(-45deg);
  border-right: 1.5px solid currentColor;
  border-bottom: 1.5px solid currentColor;
  opacity: 0.72;
  transition: transform 0.16s ease;
}
.demo-nav__group-toggle[aria-expanded='true'] .demo-nav__chevron {
  transform: rotate(45deg);
}
.demo-nav a {
  display: grid;
  grid-template-columns: 16px minmax(0, 1fr) auto;
  min-height: 38px;
  align-items: center;
  gap: 7px;
  padding: 6px 9px;
  border: 0;
  border-radius: 6px;
  color: inherit;
  line-height: 18px;
  text-decoration: none;
}
.demo-nav a span {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.demo-nav a:hover {
  background: var(--vp-c-default-soft);
}
.demo-nav a.active {
  background: var(--vp-c-brand-soft);
  font-weight: 500;
}
.demo-nav a :deep(.fa-svg-icon) {
  width: 13px;
  height: 13px;
  color: var(--vp-c-text-1);
  opacity: 0.82;
}
.demo-nav__pinned a :deep(.showcase-view-icon) {
  width: 16px;
  height: 16px;
}
.demo-nav a :deep(.demo-nav__performance-icon) {
  width: 15px;
  height: 15px;
  justify-self: center;
}
.demo-nav small {
  padding: 1px 4px;
  border-radius: 4px;
  background: var(--vp-c-default-soft);
  font-size: 8px;
  font-weight: 600;
  line-height: 14px;
  white-space: nowrap;
  opacity: 0.7;
}
.demo-nav a.active small {
  background: var(--vp-c-brand-soft);
}
.demo-nav__children {
  margin: 0 0 5px 17px;
  padding-left: 8px;
  border-left: 1px solid var(--vp-c-divider);
}
.demo-nav__children a {
  grid-template-columns: minmax(0, 1fr) auto;
  min-height: 34px;
  padding: 5px 8px;
  font-size: 12px;
  line-height: 17px;
}
.demo-nav__children a :deep(.fa-svg-icon) {
  display: none;
}
.demo-nav nav > p:not(.demo-nav__eyebrow) {
  margin: 8px 9px;
  color: var(--vp-c-text-2);
}
.demo-nav-scrim {
  display: none;
}
@media (max-width: 1099px) {
  /* VitePress hides its sidebar Menu at 60rem (960px), before this drawer
     becomes a permanent desktop sidebar. Keep the actual trigger available. */
  :global(.demo-page-class:has(.demo-nav) .VPLocalNav) {
    display: block;
  }
  :global(.demo-page-class:has(.demo-nav) .VPLocalNav .menu) {
    display: flex;
  }
  .demo-nav {
    z-index: 101;
    top: 0;
    width: 100vw;
    transform: translateX(-100%);
    visibility: hidden;
    transition:
      transform 0.16s ease,
      visibility 0s linear 0.16s;
    background: var(--vp-c-bg);
  }
  .demo-nav.open {
    visibility: visible;
    transform: none;
    transition-delay: 0s;
  }
  .demo-nav header {
    display: flex;
    justify-content: flex-end;
  }
  .demo-nav header button {
    display: grid;
    width: 30px;
    height: 30px;
    place-items: center;
    border: 0;
    background: transparent;
    color: inherit;
    font-size: 20px;
  }
  .demo-nav-scrim {
    display: block;
    position: fixed;
    z-index: 100;
    inset: 0;
    border: 0;
    background: rgb(15 23 42/35%);
  }
}
@media (prefers-reduced-motion: reduce) {
  .demo-nav,
  .demo-nav__chevron {
    transition: none;
  }
}
</style>
