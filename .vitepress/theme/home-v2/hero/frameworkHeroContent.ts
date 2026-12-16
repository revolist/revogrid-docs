export type FrameworkHeroId = 'react' | 'vue' | 'angular' | 'svelte';

type StatusTone = 'green' | 'blue' | 'amber' | 'red' | 'neutral';
type TrendDirection = 'up' | 'down' | 'flat';
type CodeTone = 'keyword' | 'component' | 'string' | 'property' | 'muted';

interface PreviewRow {
  name: string;
  status: string;
  tone: StatusTone;
  detail: string;
  metric: string;
  trend: TrendDirection;
}

interface GroupSummary {
  name: string;
  summary: string;
}

interface CodeToken {
  text: string;
  tone?: CodeTone;
}

export interface FrameworkHeroContent {
  name: string;
  icon: string;
  accent: string;
  accentText: string;
  title: string;
  groupBy: string;
  filter: string;
  search: string;
  columns: [string, string, string, string, string];
  groups: (GroupSummary & { rows: PreviewRow[] })[];
  collapsedGroup: GroupSummary;
  editor: { options: { label: string; tone: StatusTone }[] };
  filename: string;
  code: CodeToken[][];
}

function row(
  name: string,
  [status, tone]: [string, StatusTone],
  detail: string,
  metric: string,
  trend: TrendDirection,
): PreviewRow {
  return { name, status, tone, detail, metric, trend };
}

export const frameworkHeroContent: Record<
  FrameworkHeroId,
  FrameworkHeroContent
> = {
  react: {
    name: 'React',
    icon: '/react.svg',
    accent: '#61dafb',
    accentText: '#087a9a',
    title: 'Accounts',
    groupBy: 'Plan',
    filter: 'Status is Active, Trial, Past due',
    search: 'Search accounts',
    columns: ['Customer', 'Status', 'Owner', 'MRR', '30-day trend'],
    groups: [
      {
        name: 'Scale',
        summary: '3 accounts',
        rows: [
          row(
            'Arcadia Health',
            ['Active', 'green'],
            'Alex Nguyen',
            '$6,750',
            'up',
          ),
          row(
            'Orbital Foods',
            ['Active', 'green'],
            'Maya Patel',
            '$5,400',
            'up',
          ),
          row(
            'Northwind Labs',
            ['Active', 'green'],
            'Sofia Garcia',
            '$4,200',
            'flat',
          ),
        ],
      },
      {
        name: 'Team',
        summary: '3 accounts',
        rows: [
          row(
            'Vantage Retail',
            ['Active', 'green'],
            'Nina Patel',
            '$2,310',
            'up',
          ),
          row('Lumen Freight', ['Trial', 'blue'], 'Jordan Kim', '$1,980', 'up'),
          row(
            'Helio Systems',
            ['Past due', 'amber'],
            'Elias Novak',
            '$890',
            'down',
          ),
        ],
      },
    ],
    collapsedGroup: { name: 'Starter', summary: '128 accounts' },
    editor: {
      options: [
        { label: 'Active', tone: 'green' },
        { label: 'Trial', tone: 'blue' },
        { label: 'Past due', tone: 'amber' },
      ],
    },
    filename: 'Accounts.tsx',
    code: [
      [{ text: 'import', tone: 'keyword' }, { text: ' { RevoGrid }' }],
      [
        { text: '  from ', tone: 'keyword' },
        { text: "'@revolist/react-datagrid'", tone: 'string' },
      ],
      [{ text: '<RevoGrid', tone: 'component' }],
      [{ text: '  source', tone: 'property' }, { text: '={accounts}' }],
      [{ text: '  columns', tone: 'property' }, { text: '={columns}' }],
      [{ text: '/>', tone: 'component' }],
    ],
  },
  vue: {
    name: 'Vue',
    icon: '/vuejs.svg',
    accent: '#42b883',
    accentText: '#087c53',
    title: 'Inventory',
    groupBy: 'Warehouse',
    filter: 'Category is Home, Kitchen',
    search: 'Search products',
    columns: ['Product', 'Status', 'SKU', 'Units', '14-day sales'],
    groups: [
      {
        name: 'Lisbon',
        summary: '3 products',
        rows: [
          row('Oak desk lamp', ['In stock', 'green'], 'LMP-01', '1,240', 'up'),
          row('Ceramic mug set', ['In stock', 'green'], 'MUG-04', '960', 'up'),
          row('Glass carafe', ['Low', 'amber'], 'CRF-02', '620', 'flat'),
        ],
      },
      {
        name: 'Porto',
        summary: '3 products',
        rows: [
          row('Linen throw', ['In stock', 'green'], 'THR-07', '980', 'up'),
          row('Wool rug 160', ['Low', 'amber'], 'RUG-16', '412', 'up'),
          row('Brass hooks', ['Reorder', 'blue'], 'HK-12', '38', 'down'),
        ],
      },
    ],
    collapsedGroup: { name: 'Madrid', summary: '214 products' },
    editor: {
      options: [
        { label: 'Low', tone: 'amber' },
        { label: 'In stock', tone: 'green' },
        { label: 'Reorder', tone: 'blue' },
      ],
    },
    filename: 'Inventory.vue',
    code: [
      [{ text: '<script setup>', tone: 'muted' }],
      [
        { text: 'import ', tone: 'keyword' },
        { text: 'RevoGrid' },
        { text: ' from ', tone: 'keyword' },
        { text: "'@revolist/vue3-datagrid'", tone: 'string' },
      ],
      [{ text: '</script>', tone: 'muted' }],
      [{ text: '<template>', tone: 'muted' }],
      [
        { text: '  <RevoGrid', tone: 'component' },
        { text: ' :source', tone: 'property' },
        { text: '="items"', tone: 'string' },
        { text: ' :columns', tone: 'property' },
        { text: '="cols"', tone: 'string' },
        { text: ' />', tone: 'component' },
      ],
      [{ text: '</template>', tone: 'muted' }],
    ],
  },
  angular: {
    name: 'Angular',
    icon: '/angular.svg',
    accent: '#f94674',
    accentText: '#c32857',
    title: 'Watchlist',
    groupBy: 'Sector',
    filter: 'Region is US, EU',
    search: 'Search tickers',
    columns: ['Company', 'Signal', 'Weight', 'Price', 'Intraday'],
    groups: [
      {
        name: 'Technology',
        summary: '3 instruments',
        rows: [
          row('Acme Robotics', ['Buy', 'green'], '18%', '182.40', 'up'),
          row('Kite Payments', ['Buy', 'green'], '14%', '214.70', 'up'),
          row('Orbit Space', ['Hold', 'neutral'], '9%', '58.32', 'up'),
        ],
      },
      {
        name: 'Healthcare',
        summary: '3 instruments',
        rows: [
          row('Luma Health', ['Hold', 'neutral'], '11%', '121.08', 'down'),
          row('Cura Bio', ['Hold', 'neutral'], '7%', '64.15', 'down'),
          row('Vita Labs', ['Watch', 'amber'], '4%', '38.90', 'up'),
        ],
      },
    ],
    collapsedGroup: { name: 'Energy', summary: '46 instruments' },
    editor: {
      options: [
        { label: 'Hold', tone: 'neutral' },
        { label: 'Watch', tone: 'amber' },
        { label: 'Buy', tone: 'green' },
      ],
    },
    filename: 'watchlist.component.ts',
    code: [
      [{ text: 'import', tone: 'keyword' }, { text: ' { RevoGrid }' }],
      [
        { text: '  from ', tone: 'keyword' },
        { text: "'@revolist/angular-datagrid'", tone: 'string' },
      ],
      [
        { text: '@Component', tone: 'component' },
        { text: '({ imports: [RevoGrid],' },
      ],
      [
        { text: '  template: ', tone: 'property' },
        { text: '`<revo-grid [source]="stocks"', tone: 'string' },
      ],
      [{ text: '    [columns]="columns"></revo-grid>`,', tone: 'string' }],
      [{ text: '})' }],
    ],
  },
  svelte: {
    name: 'Svelte',
    icon: '/svelte.svg',
    accent: '#ff5b36',
    accentText: '#bd3919',
    title: 'Campaigns',
    groupBy: 'Channel',
    filter: 'Status is Live, Paused, Draft',
    search: 'Search campaigns',
    columns: ['Name', 'Status', 'Owner', 'Clicks', '7-day trend'],
    groups: [
      {
        name: 'Search',
        summary: '3 campaigns',
        rows: [
          row(
            'Winter launch',
            ['Live', 'green'],
            'Alex Nguyen',
            '48,210',
            'up',
          ),
          row('Brand terms', ['Live', 'green'], 'Sofia Garcia', '15,604', 'up'),
          row(
            'Competitor terms',
            ['Live', 'green'],
            'Maya Patel',
            '7,426',
            'flat',
          ),
        ],
      },
      {
        name: 'Social',
        summary: '3 campaigns',
        rows: [
          row(
            'Grid webinar',
            ['Paused', 'amber'],
            'Jordan Kim',
            '22,615',
            'up',
          ),
          row('Dev stories', ['Live', 'green'], 'Nina Patel', '6,118', 'up'),
          row('Meetup kit', ['Draft', 'blue'], 'Elias Novak', '2,312', 'down'),
        ],
      },
    ],
    collapsedGroup: { name: 'Email', summary: '42 campaigns' },
    editor: {
      options: [
        { label: 'Live', tone: 'green' },
        { label: 'Draft', tone: 'blue' },
        { label: 'Paused', tone: 'amber' },
      ],
    },
    filename: 'Campaigns.svelte',
    code: [
      [{ text: '<script>', tone: 'muted' }],
      [{ text: '  import', tone: 'keyword' }, { text: ' { RevoGrid }' }],
      [
        { text: '    from ', tone: 'keyword' },
        { text: "'@revolist/svelte-datagrid'", tone: 'string' },
      ],
      [{ text: '</script>', tone: 'muted' }],
      [
        { text: '<RevoGrid', tone: 'component' },
        { text: ' source', tone: 'property' },
        { text: '={campaigns}' },
      ],
      [{ text: '  {columns}' }, { text: ' />', tone: 'component' }],
    ],
  },
};
