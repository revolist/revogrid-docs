import type { DefaultTheme } from 'vitepress';
import {
  getDemoBadge,
  getPlan,
  PRODUCT_CATALOG,
  type DemoId,
  type PlanId,
} from '../../../commercial/productCatalog.ts';

const demoSidebarText = (demoId: DemoId, label?: string) => {
  const demo = getDemoBadge(demoId);
  return label ?? demo.label;
};

const demoSidebarGroupText = (label: string, planId: PlanId) => {
  const plan = getPlan(planId);
  return `<span class="demo-sidebar-group-label"><span>${label}</span><span class="demo-sidebar-badge demo-sidebar-badge--${plan.badgeClass}" title="${plan.name}" aria-hidden="true">${plan.badge}</span></span>`;
};

export const sidebarReactEn: DefaultTheme.SidebarItem[] = [
  {
    text: 'Getting Started',
    link: '/guide/demos/react/react-datagrid',
  },
  {
    text: 'Cell component',
    link: '/guide/demos/react/react.cell',
  },
  {
    text: 'Editor component',
    link: '/guide/demos/react/react.editor',
  },
  {
    text: 'Grouping',
    link: '/guide/demos/react/react-grouping',
  },
  {
    text: 'Multi selection',
    link: '/guide/demos/react/react-multiselect',
  },
  {
    text: 'Tree view',
    link: '/guide/demos/react/react-tree',
  },
];

export const sidebarAngularEn: DefaultTheme.SidebarItem[] = [
  {
    text: 'Getting Started Standalone',
    link: '/guide/demos/angular/angular-datagrid',
  },
  {
    text: 'Cell component',
    link: '/guide/demos/angular/angular.cell',
  },
  {
    text: 'Column resize',
    link: '/guide/demos/angular/angular.column-resize',
  },
  {
    text: 'Header component & Tooltip',
    link: '/guide/demos/angular/angular.header',
  },
  {
    text: 'Editor component',
    link: '/guide/demos/angular/angular.editor',
  },
  {
    text: 'Editor custom date format',
    link: '/guide/demos/angular/angular.editor-custom',
  },
  {
    text: 'Focus Catch',
    link: '/guide/demos/angular/angular.focus',
  },
  {
    text: 'Demo: Inventory List',
    link: '/guide/demos/angular/angular.full-demo',
  },
  {
    text: 'Demo: Sample module',
    link: '/guide/demos/angular/angular.sample.module',
  },
  {
    text: 'Tree view',
    link: '/guide/demos/angular/angular-tree',
  },
];
export const sidebarVue3En: DefaultTheme.SidebarItem[] = [
  {
    text: 'Getting Started Composition API',
    link: '/guide/demos/vue/vue3-datagrid',
  },
  {
    text: 'Getting Started Options API',
    link: '/guide/demos/vue/vue.sample.options',
  },
  {
    text: 'Cell component',
    link: '/guide/demos/vue/vue.cell.composition',
  },
  {
    text: 'Editor component',
    link: '/guide/demos/vue/vue.editor.composition',
  },
  {
    text: 'Checkbox list with Select All',
    link: '/guide/demos/vue/vue.select',
  },
  {
    text: 'Grouping',
    link: '/guide/demos/vue/vue.grouping',
  },
  {
    text: 'Tree view',
    link: '/guide/demos/vue/vue-tree',
  },
];

export const sidebarVue2En: DefaultTheme.SidebarItem[] = [
  {
    text: 'Getting Started Options API',
    link: '/guide/demos/vue/vue2-datagrid',
  },
  {
    text: 'Cell component',
    link: '/guide/demos/vue/vue2.cell',
  },
  {
    text: 'Editor component',
    link: '/guide/demos/vue/vue2.editor',
  },
  {
    text: 'Editor date component',
    link: '/guide/demos/vue/vue2.date',
  },
  {
    text: 'Grouping',
    link: '/guide/demos/vue/vue2.grouping',
  },
  {
    text: 'List',
    link: '/guide/demos/vue/vue2.list',
  },
  {
    text: 'Checkbox list with Select All',
    link: '/guide/demos/vue/vue2.select',
  },
];

export const sidebarJavaScriptDemosEn: DefaultTheme.SidebarItem[] = [
  {
    text: 'Getting Started',
    link: '/guide/demos/js/js.overview',
  },
  {
    text: 'Grouping rows',
    link: '/guide/demos/js/js.grouping',
  },
  {
    text: 'Individual row sizes',
    link: '/guide/demos/js/js.custom.rows',
  },
  {
    text: 'Date column',
    link: '/guide/demos/js/js.date',
  },
  {
    text: 'Clear Filtering',
    link: '/guide/demos/js/js.filtering',
  },
  {
    text: 'JSX Template',
    link: '/guide/demos/jsx/jsx.template',
  },
  {
    text: 'Hierarchical Tree',
    link: '/guide/demos/jsx/jsx-tree',
  },
];

export const sidebarGuideDemosEn: DefaultTheme.SidebarItem[] = [
  {
    text: '<img src="/js.svg" alt="JS logo" width="15" height="15"/> JS,JSX',
    collapsed: true,
    items: sidebarJavaScriptDemosEn,
  },
  {
    text: '<img src="/vuejs.svg" alt="Vue 3 logo" width="15" height="15"/> Vue 3',
    collapsed: true,
    items: sidebarVue3En,
  },
  {
    text: '<img src="/vuejs.svg" alt="Vue 2 logo" width="15" height="15"/> Vue 2',
    collapsed: true,
    items: sidebarVue2En,
  },
  {
    text: '<img src="/react.svg" alt="React logo" width="15" height="15"/> React',
    collapsed: true,
    items: sidebarReactEn,
  },
  {
    text: '<img src="/angular.svg" alt="Angular logo" width="15" height="15"/> Angular',
    collapsed: true,
    items: sidebarAngularEn,
  },
  {
    text: '<img src="/svelte.svg" alt="Svelte logo" width="15" height="15"/> Svelte',
    collapsed: true,
    items: [
      {
        text: 'Getting Started',
        link: '/guide/demos/svelte/svelte-datagrid',
      },
    ],
  },
  {
    text: '<img src="/stenciljs.svg" alt="StencilJs logo" width="15" height="15"/> StencilJs',
    collapsed: true,
    items: [
      {
        text: 'Getting Started',
        link: '/guide/demos/stencil/stencil.sample',
      },
    ],
  },
];

export const sidebarDemonEn: DefaultTheme.SidebarItem[] = [
  {
    text: demoSidebarGroupText('Core', 'open-source'),
    collapsed: false,
    items: [
      {
        text: demoSidebarText('grid-at-scale'),
        link: '/demo/grid-at-scale',
      },
      {
        text: demoSidebarText('project-portfolio'),
        link: '/demo/project-portfolio',
      },
    ],
  },
  {
    text: demoSidebarGroupText('Pro', 'pro-lite'),
    collapsed: false,
    items: [
      {
        text: demoSidebarText('ai-agent'),
        link: '/demo/ai-agent',
      },
      {
        text: demoSidebarText('tree-data'),
        link: '/demo/tree-data',
      },
      {
        text: demoSidebarText('filtering'),
        link: '/demo/filtering',
      },
      {
        text: demoSidebarText('infinity-scroll', 'Server-side scrolling'),
        link: '/demo/infinity-scroll',
      },
      {
        text: demoSidebarText('column-collapse'),
        link: '/demo/column-collapse',
      },
      {
        text: demoSidebarText('context-menu'),
        link: '/demo/context-menu',
      },
      {
        text: demoSidebarText('row-master'),
        link: '/demo/row-master',
      },
      {
        text: demoSidebarText('audit-history'),
        link: '/demo/audit-history',
      },
      {
        text: demoSidebarText('project-tracker'),
        link: '/demo/task-board',
      },
      {
        text: demoSidebarText('excel'),
        link: PRODUCT_CATALOG.demos.excel.pageUrl,
      },
      {
        text: demoSidebarText('excel-workbook'),
        link: PRODUCT_CATALOG.demos['excel-workbook'].pageUrl,
      },
    ],
  },
  {
    text: demoSidebarGroupText('Pro Advanced', 'pro-advanced'),
    collapsed: false,
    items: [
      {
        text: demoSidebarText('planning', 'All-in-One Planning'),
        link: '/demo/',
      },
      {
        text: demoSidebarText('financial-reporting'),
        link: PRODUCT_CATALOG.demos['financial-reporting'].pageUrl,
      },
      {
        text: 'Pivot table',
        collapsed: false,
        items: [
          {
            text: demoSidebarText('pivot', 'Pivot table'),
            link: '/demo/pivot',
          },
          {
            text: demoSidebarText('pivot-charts', 'Charts dashboard'),
            link: '/demo/pivot-charts',
          },
          {
            text: demoSidebarText('pivot-financial', 'Financial analysis'),
            link: '/demo/pivot-financial',
          },
          {
            text: demoSidebarText('pivot-operations', 'Ticket investigation'),
            link: '/demo/pivot-operations',
          },
          {
            text: demoSidebarText('pivot-import', 'Pivot your data'),
            link: '/demo/pivot-import',
          },
          {
            text: demoSidebarText('pivot-scale', 'Pivot at scale'),
            link: '/demo/pivot-scale',
          },
        ],
      },
      {
        text: 'Gantt Chart',
        collapsed: false,
        items: [
          {
            text: demoSidebarText('gantt', 'Gantt chart'),
            link: '/demo/gantt',
          },
          {
            text: demoSidebarText('gantt-big-data', '10K tasks'),
            link: '/demo/gantt-big-data',
          },
          {
            text: demoSidebarText(
              'gantt-horizontal-big-data',
              '20-year timeline',
            ),
            link: '/demo/gantt-horizontal-big-data',
          },
        ],
      },
      {
        text: 'Scheduler',
        collapsed: false,
        items: [
          {
            text: demoSidebarText('scheduler-basic', 'Basic scheduler'),
            link: '/demo/scheduler-basic',
          },
          {
            text: demoSidebarText('calendar', 'Calendar'),
            link: '/demo/calendar',
          },
          {
            text: demoSidebarText('studio-launch-planner', 'Studio launch planner'),
            link: PRODUCT_CATALOG.demos['studio-launch-planner'].pageUrl,
          },
          {
            text: demoSidebarText('property-booking', 'Property booking'),
            link: '/demo/property-booking',
          },
          {
            text: demoSidebarText('event-scheduler', 'Shift scheduling'),
            link: '/demo/event-scheduler',
          },
        ],
      },
      {
        text: 'Kanban',
        collapsed: false,
        items: [
          {
            text: demoSidebarText('kanban', 'Task board'),
            link: '/demo/kanban',
          },
          {
            text: demoSidebarText('kanban-performance', '50K cards'),
            link: '/demo/kanban-performance',
          },
          {
            text: demoSidebarText('kanban-server-loading', 'Server loading'),
            link: '/demo/kanban-server-loading',
          },
        ],
      },
    ],
  },
];
