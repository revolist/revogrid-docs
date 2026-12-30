import {
  PRODUCT_CATALOG,
  featureTableSupplementalGroups,
  getCatalogProFeatures,
  getPlan,
  getPlanChain,
  getProduct,
  resolvePlanPrice,
  type PlanId,
} from '../commercial/productCatalog.ts';
import {
  additionalCoreFeatures,
  catalogFeatureDetails,
  chartFeatureDetails,
  proFeatureFamilies,
} from './featureTableDetails.ts';

const lightPrice = resolvePlanPrice('pro-lite');
const advancedPrice = resolvePlanPrice('pro-advanced');
const publishedPlanIds: PlanId[] = ['open-source', 'pro-lite', 'pro-advanced'];

export interface FeatureTablePlan {
  id: PlanId;
  name: string;
  price?: number;
  priceYear?: number;
  compareAtPriceYear?: number;
  pricePeriod?: string;
  billingSummary?: string;
  buttonText?: string;
  link?: string;
  buttonTheme?: 'alt';
  ai?: boolean;
}

export interface FeatureTableItem {
  id?: string;
  name: string;
  supported: string[];
  accessNote?: string;
  nesting: number;
  parent?: string;
  collapsible?: boolean;
  expanded?: boolean;
  link?: string;
  demoUrl?: string;
  video?: string;
  status?: 'stable' | 'beta' | 'preview';
}

export interface FeatureTableGroup {
  name: string;
  expanded: boolean;
  features: FeatureTableItem[];
}

export const featureTablePlans: FeatureTablePlan[] = [
  {
    id: 'open-source',
    name: getPlan('open-source').name,
  },
  {
    id: 'pro-lite',
    name: getPlan('pro-lite').name,
    price: lightPrice.month.USD,
    priceYear: lightPrice.year.USD,
    compareAtPriceYear: lightPrice.compareAtYear?.USD,
    pricePeriod: 'month',
    billingSummary: getPlan('pro-lite').billingSummary,
    buttonText: 'Buy Now',
    link: lightPrice.link,
  },
  {
    id: 'pro-advanced',
    name: getPlan('pro-advanced').name,
    link: advancedPrice.link,
    price: advancedPrice.month.USD,
    priceYear: advancedPrice.year.USD,
    compareAtPriceYear: advancedPrice.compareAtYear?.USD,
    pricePeriod: 'month',
    billingSummary: getPlan('pro-advanced').billingSummary,
    buttonText: 'Buy Now',
    buttonTheme: 'alt',
    ai: true,
  },
];

const planNamesForMinimumPlan = (minimumPlan: PlanId) =>
  publishedPlanIds
    .filter((planId) => getPlanChain(planId).includes(minimumPlan))
    .map((planId) => getPlan(planId).name);

const groups = new Map<string, FeatureTableGroup>();

function getGroup(name: string) {
  let group = groups.get(name);
  if (!group) {
    group = { name, expanded: true, features: [] };
    groups.set(name, group);
  }
  return group;
}

function appendFeature(
  group: FeatureTableGroup,
  feature: FeatureTableItem,
  details: ReadonlyArray<{ title: string; link?: string }>,
) {
  group.features.push({
    ...feature,
    collapsible: details.length > 0,
    expanded: false,
  });

  for (const { title, link } of details) {
    group.features.push({
      id: `${feature.id ?? feature.name}:${title}`,
      name: title,
      supported: feature.supported,
      status: feature.status,
      accessNote: feature.accessNote,
      nesting: feature.nesting + 1,
      parent: feature.name,
      link: link?.startsWith('/demo/') ? undefined : link,
      demoUrl: link?.startsWith('/demo/') ? link : undefined,
    });
  }
}

for (const feature of getCatalogProFeatures()) {
  const details = [
    ...(feature.subFeatures ?? []),
    ...(catalogFeatureDetails[feature.id] ?? []).map(([title, link]) => ({
      title,
      link,
    })),
  ];

  appendFeature(
    getGroup(feature.group),
    {
      id: feature.id,
      name:
        feature.id === 'charts' ? 'In-cell charts and visuals' : feature.title,
      supported: planNamesForMinimumPlan(feature.minimumPlan),
      nesting: 1,
      link: feature.link,
      demoUrl: feature.demoUrl,
      video: feature.videoUrl,
      status: feature.status,
    },
    details,
  );
}

const proGridPlans = planNamesForMinimumPlan('pro-lite');
for (const { group, name, link, details } of proFeatureFamilies) {
  appendFeature(
    getGroup(group),
    { name, supported: proGridPlans, nesting: 1, link },
    details.map(([title, link]) => ({ title, link })),
  );
}

const dataVisualization = getGroup('Data Visualization');
appendFeature(
  dataVisualization,
  {
    id: 'standalone-charts',
    name: 'Standalone RevoGrid Charts',
    supported: [],
    accessNote: 'Requires licensed package access',
    nesting: 1,
    link: 'https://pro.rv-grid.com/guides/charts/installation/',
    demoUrl: '/charts/',
  },
  chartFeatureDetails.standalone,
);
appendFeature(
  dataVisualization,
  {
    id: 'grid-chart-sync',
    name: 'Grid-to-chart synchronization',
    supported: [],
    accessNote: 'Works with Core RevoGrid and requires licensed Charts access',
    nesting: 1,
    link: 'https://pro.rv-grid.com/guides/charts/grid-integration/',
  },
  chartFeatureDetails.grid,
);
appendFeature(
  getGroup('Pro Advanced Modules'),
  {
    id: 'pivot-charts',
    name: 'Pivot Charts',
    supported: planNamesForMinimumPlan(getProduct('pivot').minimumPlan),
    nesting: 1,
    link: 'https://pro.rv-grid.com/guides/pivot-charts/',
    demoUrl: '/demo/pivot-charts',
  },
  chartFeatureDetails.pivot,
);

for (const group of featureTableSupplementalGroups) {
  const target = getGroup(group.name);
  target.expanded = group.expanded;
  for (const feature of group.features) {
    const definition = PRODUCT_CATALOG.features.find(
      ({ id }) => id === feature.featureId,
    );
    target.features.push({
      id: feature.featureId,
      name: feature.name,
      supported: feature.planIds.map((planId) => getPlan(planId).name),
      nesting: feature.nesting,
      parent: feature.parent,
      collapsible: feature.collapsible,
      expanded: feature.expanded,
      link: feature.link ?? definition?.docsUrl,
      status: definition?.status,
    });
  }
}

const corePlans = planNamesForMinimumPlan('open-source');
getGroup('Core Features').features.push(
  ...additionalCoreFeatures.map(([name, link]) => ({
    name,
    supported: corePlans,
    nesting: 2,
    link,
  })),
);

const advancedModules = getGroup('Pro Advanced Modules');
groups.delete(advancedModules.name);
export const featureTableGroups = [...groups.values(), advancedModules];
