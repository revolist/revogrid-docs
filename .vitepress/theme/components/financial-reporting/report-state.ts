import { computed, onMounted, ref, watch } from 'vue';
import type { Comparison, ReportOptions } from './finance';
import { STATEMENTS } from './finance/statements';

export const REPORTS = [
  ['profit-loss', 'Profit & Loss'],
  ['balance-sheet', 'Balance Sheet'],
  ['cash-flow', 'Cash Flow'],
  ['budget-forecast', 'Budget & Forecast'],
  ['pivot-analysis', 'Pivot Analysis'],
  ['general-ledger', 'General Ledger'],
  ['period-close', 'Period close'],
] as const;

export type ReportId = (typeof REPORTS)[number][0];
export type StatementId = Extract<
  ReportId,
  'profit-loss' | 'balance-sheet' | 'cash-flow'
>;
export type Mode = 'monthly' | 'quarterly' | 'annual' | 'ytd' | 'rolling';
export type Scale = 'units' | 'thousands' | 'millions';
export const VARIANCE_MODES = [
  { value: 'highlight', label: 'Highlight' },
  { value: 'bars', label: 'Bars' },
  { value: 'heatmap', label: 'Heatmap' },
  { value: 'off', label: 'Off' },
] as const;
export type VarianceMode = (typeof VARIANCE_MODES)[number]['value'];
export type PeriodComparison = Extract<
  Comparison,
  'previous-year' | 'previous-period'
>;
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
  balanceComparison: PeriodComparison;
  cashComparison: PeriodComparison;
  entities: string[];
  departments: string[];
  region: string;
  query: string;
  scale: Scale;
  decimals: number;
  zeroAsDash: boolean;
  varianceMode: VarianceMode;
  pinLastPeriod: boolean;
  threshold: number;
  hidden: Measure[];
  showCompactComparison?: boolean;
  collapsed: string[];
  widths: Record<string, number>;
}

export const DEFAULT_VARIANCE_THRESHOLD = 5;
export const DEFAULT_COLLAPSED = ['cost-of-revenue', 'research', 'admin'];
const defaults: Preferences = {
  mode: 'quarterly',
  year: 2026,
  currency: 'USD',
  comparison: 'budget',
  balanceComparison: 'previous-period',
  cashComparison: 'previous-year',
  entities: [],
  departments: [],
  region: '',
  query: '',
  scale: 'thousands',
  decimals: 0,
  zeroAsDash: true,
  varianceMode: 'highlight',
  pinLastPeriod: false,
  threshold: DEFAULT_VARIANCE_THRESHOLD,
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
  const { heat, varianceBars, pinSummary, ...saved } = value as Partial<
    Preferences & { heat: boolean; varianceBars: boolean; pinSummary: boolean }
  >;
  const varianceMode = VARIANCE_MODES.find(
    (mode) => mode.value === saved.varianceMode,
  )?.value;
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
    balanceComparison:
      saved.balanceComparison === 'previous-year'
        ? saved.balanceComparison
        : defaults.balanceComparison,
    cashComparison:
      saved.cashComparison === 'previous-period'
        ? saved.cashComparison
        : defaults.cashComparison,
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
    varianceMode:
      varianceMode ??
      (heat === false
        ? 'off'
        : varianceBars === true
          ? 'bars'
          : defaults.varianceMode),
    pinLastPeriod:
      typeof saved.pinLastPeriod === 'boolean'
        ? saved.pinLastPeriod
        : pinSummary === true,
    hidden: stringList(saved.hidden).filter((entry): entry is Measure =>
      MEASURES.includes(entry as Measure),
    ),
    showCompactComparison:
      typeof saved.showCompactComparison === 'boolean'
        ? saved.showCompactComparison
        : undefined,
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

export function reportComparison(prefs: Preferences, view?: StatementId) {
  if (view === 'balance-sheet') return prefs.balanceComparison;
  if (view === 'cash-flow') return prefs.cashComparison;
  return prefs.comparison;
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

const profitLossGroups = STATEMENTS['profit-loss']
  .filter((row) => row.kind === 'group')
  .map((row) => row.id);
const presets: Record<
  string,
  { description: string; preferences: Partial<Preferences> }
> = {
  'Executive Summary': {
    description: 'Three years, in millions',
    preferences: {
      collapsed: profitLossGroups,
      comparison: 'previous-year',
      mode: 'annual',
      scale: 'millions',
    },
  },
  'CFO Monthly Review': {
    description: 'Quarters against budget',
    preferences: {},
  },
  'Department Performance': {
    description: 'Operating expense detail',
    preferences: {
      collapsed: ['revenue', 'product-revenue', 'cost-of-revenue'],
    },
  },
  'European Operations': {
    description: 'UK, Germany, France, in euros',
    preferences: {
      comparison: 'previous-year',
      region: 'Europe',
      currency: 'EUR',
    },
  },
  'Budget Variance Analysis': {
    description: 'Every month, with a heatmap',
    preferences: {
      mode: 'monthly',
      collapsed: ['research', 'admin'],
      varianceMode: 'heatmap',
    },
  },
};

export interface ViewOption {
  name: string;
  description: string;
}

interface SavedView {
  preferences: Preferences;
  report?: ReportId;
}

function recoverView(value: unknown): SavedView {
  // The original storage format wrote preferences directly.
  if (!value || typeof value !== 'object' || !('preferences' in value)) {
    return { preferences: recover(value) };
  }
  const { preferences, report } = value as Partial<SavedView>;
  return {
    preferences: recover(preferences),
    report: REPORTS.find(([id]) => id === report)?.[0],
  };
}

export function useReportState(syncUrl = true) {
  const report = ref<ReportId>('profit-loss');
  const preferences = ref<Preferences>({ ...defaults });
  const saved = ref<Record<string, SavedView>>({});
  const activeView = ref<string | null>(null);
  const views = computed<ViewOption[]>(() => [
    ...Object.entries(presets).map(([name, { description }]) => ({
      name,
      description,
    })),
    ...Object.keys(saved.value).map((name) => ({ name, description: 'Yours' })),
  ]);
  function syncReport() {
    const next = reportFromUrl();
    if (report.value !== next) activeView.value = null;
    report.value = next;
  }

  onMounted(() => {
    if (syncUrl) syncReport();
    const savedPreferences = readLocal<unknown>('preferences', null);
    preferences.value = recover(savedPreferences);
    const data = readLocal<unknown>('views', {});
    if (data && typeof data === 'object' && !Array.isArray(data)) {
      saved.value = Object.fromEntries(
        Object.entries(data).map(([name, value]) => [name, recoverView(value)]),
      );
    }
    const restored = readLocal<{ name: string; report: ReportId } | null>(
      'active-view',
      savedPreferences === null
        ? { name: 'CFO Monthly Review', report: 'profit-loss' }
        : null,
    );
    if (
      restored?.report === report.value &&
      views.value.some((view) => view.name === restored.name)
    ) {
      activeView.value = restored.name;
    }
  });

  watch(preferences, (value) => writeLocal('preferences', value), {
    deep: true,
  });
  watch(saved, (value) => writeLocal('views', value), { deep: true });
  watch([activeView, report], ([name, report]) =>
    writeLocal('active-view', name ? { name, report } : null),
  );

  function selectReport(id: ReportId) {
    if (report.value === id) return;
    report.value = id;
    activeView.value = null;
    if (!syncUrl) return;
    const url = new URL(location.href);
    url.searchParams.set('report', id);
    url.searchParams.delete('workflow');
    history.pushState(history.state, '', url);
  }

  function saveView(name: string) {
    const trimmed = name.trim().slice(0, 48);
    if (!trimmed || Object.hasOwn(presets, trimmed)) return false;
    saved.value = {
      ...saved.value,
      [trimmed]: {
        preferences: recover(preferences.value),
        report: report.value,
      },
    };
    activeView.value = trimmed;
    return true;
  }

  function applyView(name: string) {
    if (Object.hasOwn(saved.value, name)) {
      const { preferences: settings, report: target } = saved.value[name];
      if (target) selectReport(target);
      preferences.value = recover(settings);
    } else if (Object.hasOwn(presets, name)) {
      selectReport('profit-loss');
      preferences.value = recover(presets[name].preferences);
    } else return;
    activeView.value = name;
  }

  return {
    report,
    preferences,
    views,
    activeView,
    syncReport,
    selectReport,
    saveView,
    applyView,
    reset: () => {
      preferences.value = { ...defaults };
      activeView.value = null;
    },
  };
}
