import {
  rows,
  type FilmProject,
} from '../../../../../scripts/product-film/data.mjs';

type Workstream = 'Platform' | 'Experience' | 'Operations' | 'Security';
type ShowcaseProject = FilmProject & { stream: Workstream; spent: number };

const originalStreams: Workstream[] = [
  'Platform',
  'Experience',
  'Platform',
  'Experience',
  'Experience',
  'Operations',
];
const originalSpend = [118, 68, 226, 52, 61, 92];
const originalColors = [
  '#7a61f5',
  '#ff852e',
  '#0099ee',
  '#ef2ad6',
  '#00adae',
  '#f2b600',
];

const additions: ShowcaseProject[] = [
  {
    id: 'BIL',
    name: 'Billing automation',
    owner: 'Alex Morgan',
    portrait: 'noah',
    stream: 'Operations',
    status: 'Review',
    progress: 82,
    budget: 132,
    spent: 97,
    color: '#b67b50',
    start: 17,
    duration: 9,
    day: 0,
    hour: 11,
    hours: 1.5,
  },
  {
    id: 'ACL',
    name: 'Access controls',
    owner: 'Sam Rivera',
    portrait: 'sophia',
    stream: 'Security',
    status: 'Review',
    progress: 90,
    budget: 110,
    spent: 88,
    color: '#8972c7',
    start: 8,
    duration: 17,
    day: 2,
    hour: 12.5,
    hours: 2,
  },
  {
    id: 'SRH',
    name: 'Search indexing',
    owner: 'Jordan Lee',
    portrait: 'leo',
    stream: 'Platform',
    status: 'Complete',
    progress: 100,
    budget: 96,
    spent: 87,
    color: '#46879f',
    start: 2,
    duration: 14,
    day: 3,
    hour: 9.5,
    hours: 1.5,
  },
  {
    id: 'RPT',
    name: 'Usage reporting',
    owner: 'Nina Patel',
    portrait: 'nina',
    stream: 'Operations',
    status: 'Planned',
    progress: 0,
    budget: 164,
    spent: 0,
    color: '#758ca5',
    start: 26,
    duration: 13,
    day: 3,
    hour: 12,
    hours: 2,
  },
  {
    id: 'PAR',
    name: 'Partner API',
    owner: 'Maya Chen',
    portrait: 'maya',
    stream: 'Platform',
    status: 'Planned',
    progress: 0,
    budget: 118,
    spent: 0,
    color: '#599287',
    start: 30,
    duration: 12,
    day: 4,
    hour: 11.5,
    hours: 2,
  },
  {
    id: 'AUD',
    name: 'Audit exports',
    owner: 'Elias Novak',
    portrait: 'liam',
    stream: 'Security',
    status: 'Planned',
    progress: 0,
    budget: 72,
    spent: 0,
    color: '#927da2',
    start: 25,
    duration: 12,
    day: 1,
    hour: 13,
    hours: 2,
  },
];

export const portfolio: ShowcaseProject[] = [
  ...rows.map((row, i) => ({
    ...row,
    stream: originalStreams[i],
    spent: originalSpend[i],
    color: originalColors[i],
  })),
  ...additions,
];

export function aggregate(members: ShowcaseProject[]) {
  return {
    members,
    budget: members.reduce((sum, project) => sum + project.budget, 0),
    spent: members.reduce((sum, project) => sum + project.spent, 0),
    progress: Math.round(
      members.reduce((sum, project) => sum + project.progress, 0) /
        members.length,
    ),
  };
}

export const workstreams: Workstream[] = [
  'Platform',
  'Experience',
  'Operations',
  'Security',
];

export const groups = [
  ['Planned', '#79869b', 'planned'],
  ['In progress', '#5888c5', 'started'],
  ['Review', '#9c78c2', 'review'],
  ['Complete', '#519984', 'complete'],
].map(([status, color, marker]) => ({
  status,
  color,
  marker,
  ...aggregate(portfolio.filter((project) => project.status === status)),
  workstreams: workstreams.flatMap((stream) => {
    const members = portfolio.filter(
      (project) => project.status === status && project.stream === stream,
    );
    return members.length ? [{ stream, ...aggregate(members) }] : [];
  }),
}));

export const portfolioTotals = aggregate(portfolio);
export const portfolioSpendPercent =
  (portfolioTotals.spent / portfolioTotals.budget) * 100;

export const portalStartAdjustment = -0.5;
