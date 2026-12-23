import { computed, onMounted, ref, watch } from 'vue';
import type { ReportOptions } from './finance';

export const REPORTS = [
  ['profit-loss', 'Profit & Loss'],
  ['balance-sheet', 'Balance Sheet'],
  ['cash-flow', 'Cash Flow'],
  ['budget-forecast', 'Budget & Forecast'],
  ['pivot-analysis', 'Pivot Analysis'],
  ['general-ledger', 'General Ledger'],
] as const;

export type ReportId = (typeof REPORTS)[number][0];
export type StatementId = Extract<
  ReportId,
  'profit-loss' | 'balance-sheet' | 'cash-flow'
>;
export type Mode = 'monthly' | 'quarterly' | 'annual' | 'ytd' | 'rolling';
export type Scale = 'units' | 'thousands' | 'millions';
export type Measure = 'actual' | 'comparison' | 'variance' | 'variancePercent';
export const MEASURES: Measure[] = [
  'actual',
  'comparison',
  'variance',
  'variancePercent',
];

export interface Preferences {
  mode: Mode;
  year: number;
  currency: NonNullable<ReportOptions['currency']>;
  comparison: NonNullable<ReportOptions['comparison']>;
  entities: string[];
  departments: string[];
  region: string;
  query: string;
  scale: Scale;
  decimals: number;
  zeroAsDash: boolean;
  heat: boolean;
  pinSummary: boolean;
  threshold: number;
  hidden: Measure[];
  collapsed: string[];
  widths: Record<string, number>;
}

export const DEFAULT_COLLAPSED = [
  'product-revenue',
  'research',
  'sales',
  'admin',
];
const defaults: Preferences = {
  mode: 'quarterly',
  year: 2026,
  currency: 'USD',
  comparison: 'budget',
  entities: [],
  departments: [],
  region: '',
  query: '',
  scale: 'millions',
  decimals: 2,
  zeroAsDash: true,
  heat: true,
  pinSummary: false,
  threshold: 1,
  hidden: [],
  collapsed: DEFAULT_COLLAPSED,
  widths: {},
};

const STORAGE = 'meridian-financial-reporting:v1';
export function readLocal<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(`${STORAGE}:${key}`);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeLocal(key: string, value: unknown) {
  try {
    localStorage.setItem(`${STORAGE}:${key}`, JSON.stringify(value));
  } catch {
    // The active report remains usable when storage is disabled or full.
  }
}

function recover(value: unknown): Preferences {
  if (!value || typeof value !== 'object') return { ...defaults };
  const saved = value as Partial<Preferences>;
  return {
    ...defaults,
    ...saved,
    mode: ['monthly', 'quarterly', 'annual', 'ytd', 'rolling'].includes(
      saved.mode ?? '',
    )
      ? saved.mode!
      : defaults.mode,
    currency: ['USD', 'EUR', 'GBP', 'local'].includes(saved.currency ?? '')
      ? saved.currency!
      : defaults.currency,
    comparison: [
      'budget',
      'previous-year',
      'previous-period',
      'forecast',
    ].includes(saved.comparison ?? '')
      ? saved.comparison!
      : defaults.comparison,
    scale: ['units', 'thousands', 'millions'].includes(saved.scale ?? '')
      ? saved.scale!
      : defaults.scale,
    year: [2024, 2025, 2026].includes(saved.year ?? 0)
      ? saved.year!
      : defaults.year,
    decimals: [0, 1, 2, 3].includes(saved.decimals ?? -1)
      ? saved.decimals!
      : defaults.decimals,
    entities: stringList(saved.entities),
    departments: stringList(saved.departments),
    region: typeof saved.region === 'string' ? saved.region : '',
    query: typeof saved.query === 'string' ? saved.query : '',
    threshold:
      typeof saved.threshold === 'number' && Number.isFinite(saved.threshold)
        ? Math.min(100, Math.max(0, saved.threshold))
        : defaults.threshold,
    zeroAsDash:
      typeof saved.zeroAsDash === 'boolean'
        ? saved.zeroAsDash
        : defaults.zeroAsDash,
    heat: typeof saved.heat === 'boolean' ? saved.heat : defaults.heat,
    pinSummary: saved.pinSummary === true,
    hidden: stringList(saved.hidden).filter((entry): entry is Measure =>
      MEASURES.includes(entry as Measure),
    ),
    collapsed: Array.isArray(saved.collapsed)
      ? stringList(saved.collapsed)
      : defaults.collapsed,
    widths: Object.fromEntries(
      Object.entries(saved.widths ?? {}).filter(
        ([, width]) => Number.isFinite(width) && width >= 55 && width <= 800,
      ),
    ),
  };
}

function stringList(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : [];
}

function reportFromUrl(): ReportId {
  const name = new URLSearchParams(location.search).get('report');
  return REPORTS.find(([id]) => id === name)?.[0] ?? 'profit-loss';
}

const presets: Record<string, Partial<Preferences>> = {
  'Executive Summary': {
    collapsed: DEFAULT_COLLAPSED,
    mode: 'quarterly',
    scale: 'millions',
  },
  'CFO Monthly Review': { mode: 'monthly', scale: 'thousands' },
  'Department Performance': {
    mode: 'quarterly',
    collapsed: [],
    scale: 'thousands',
  },
  'European Operations': {
    region: 'Europe',
    currency: 'EUR',
    scale: 'thousands',
  },
  'Budget Variance Analysis': {
    comparison: 'budget',
    hidden: ['comparison'],
    threshold: 5,
  },
};

export function useReportState() {
  const report = ref<ReportId>('profit-loss');
  const preferences = ref<Preferences>({ ...defaults });
  const saved = ref<Record<string, Preferences>>({});
  const viewNames = computed(() => [
    ...Object.keys(presets),
    ...Object.keys(saved.value),
  ]);
  function syncReport() {
    report.value = reportFromUrl();
  }

  onMounted(() => {
    syncReport();
    preferences.value = recover(readLocal('preferences', {}));
    const data = readLocal<unknown>('views', {});
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      saved.value = Object.fromEntries(
        Object.entries(data).map(([name, value]) => [name, recover(value)]),
      );
    }
  });

  watch(preferences, (value) => writeLocal('preferences', value), {
    deep: true,
  });
  watch(saved, (value) => writeLocal('views', value), { deep: true });

  function selectReport(id: ReportId) {
    if (report.value === id) return;
    report.value = id;
    const url = new URL(location.href);
    url.searchParams.set('report', id);
    history.pushState(history.state, '', url);
  }

  function saveView(name: string) {
    const trimmed = name.trim().slice(0, 48);
    if (!trimmed || Object.hasOwn(presets, trimmed)) return false;
    saved.value = { ...saved.value, [trimmed]: recover(preferences.value) };
    return true;
  }

  function applyView(name: string) {
    if (Object.hasOwn(saved.value, name))
      preferences.value = recover(saved.value[name]);
    else if (Object.hasOwn(presets, name))
      preferences.value = recover({ ...defaults, ...presets[name] });
  }

  return {
    report,
    preferences,
    viewNames,
    syncReport,
    selectReport,
    saveView,
    applyView,
    reset: () => {
      preferences.value = { ...defaults };
    },
  };
}
