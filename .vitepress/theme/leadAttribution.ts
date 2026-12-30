export type InquiryOrigin =
  | 'contact-form'
  | 'pricing-team-quote'
  | 'trial-contact-form'
  | 'pricing-tailored-package';

type LeadAttributionStatus =
  'captured' | 'direct_or_unknown' | 'not_consented' | 'unavailable';

export type LeadAttribution = {
  inquiry_origin: InquiryOrigin;
  inquiry_page: string;
  attribution_status: LeadAttributionStatus;
  landing_page_group?: string;
  acquisition_source?: string;
  acquisition_medium?: string;
};

// Only fixed, recognizable channels may become inquiry metadata. Never copy
// arbitrary campaign labels, URL paths, referrer domains, or click identifiers.
const sourceAliases: Record<string, string> = {
  google: 'google',
  bing: 'bing',
  duckduckgo: 'duckduckgo',
  yahoo: 'yahoo',
  github: 'github',
  linkedin: 'linkedin',
  reddit: 'reddit',
  chatgpt: 'chatgpt',
  openai: 'chatgpt',
  claude: 'claude',
  perplexity: 'perplexity',
  gemini: 'gemini',
  copilot: 'copilot',
  comparegrids: 'comparegrids',
  madewithvuejs: 'made-with-vue',
  'made-with-vue': 'made-with-vue',
  jsgrids: 'jsgrids',
  bestofjs: 'bestofjs',
  datahub: 'datahub',
  javascript_weekly: 'javascript-weekly',
  'javascript-weekly': 'javascript-weekly',
  jsweekly: 'javascript-weekly',
  react_status: 'react-status',
  'react-status': 'react-status',
  frontend_focus: 'frontend-focus',
  'frontend-focus': 'frontend-focus',
  nextjs_weekly: 'nextjs-weekly',
  'nextjs-weekly': 'nextjs-weekly',
};
const mediaAliases: Record<string, string> = {
  cpc: 'paid-search',
  ppc: 'paid-search',
  paidsearch: 'paid-search',
  'paid-search': 'paid-search',
  paidsocial: 'paid-social',
  paid_social: 'paid-social',
  'paid-social': 'paid-social',
  social: 'social',
  organic: 'organic',
  referral: 'referral',
  email: 'email',
  newsletter: 'newsletter',
  sponsorship: 'sponsorship',
  display: 'display',
  affiliate: 'affiliate',
};

// Choose a fixed source label; no raw host is sent, including unknown hosts.
const referrerHosts: Record<string, string> = {
  'google.com': 'google',
  'google.co.uk': 'google',
  'google.de': 'google',
  'google.pl': 'google',
  'google.fr': 'google',
  'google.ca': 'google',
  'bing.com': 'bing',
  'duckduckgo.com': 'duckduckgo',
  'search.yahoo.com': 'yahoo',
  'github.com': 'github',
  'linkedin.com': 'linkedin',
  'reddit.com': 'reddit',
  'chatgpt.com': 'chatgpt',
  'chat.openai.com': 'chatgpt',
  'claude.ai': 'claude',
  'perplexity.ai': 'perplexity',
  'gemini.google.com': 'gemini',
  'copilot.microsoft.com': 'copilot',
  'comparegrids.com': 'comparegrids',
  'madewithvuejs.com': 'made-with-vue',
  'jsgrids.com': 'jsgrids',
  'bestofjs.org': 'bestofjs',
  'datahub.io': 'datahub',
};

const normalize = (value: unknown) =>
  typeof value === 'string' ? value.trim().toLowerCase() : '';
const lookup = (dictionary: Record<string, string>, value: string) =>
  Object.hasOwn(dictionary, value) ? dictionary[value] : undefined;

// VitePress supplies a build-time Markdown relativePath, not the browser URL.
// Never fall back to location.href or user-provided query/path segments.
export function inquiryPage(relativePath: string): string {
  if (
    typeof relativePath !== 'string' ||
    relativePath.length > 180 ||
    !/^[a-zA-Z0-9._/-]+\.md$/.test(relativePath) ||
    relativePath.startsWith('/') ||
    relativePath
      .split('/')
      .some((part) => part === '.' || part === '..' || !part)
  )
    return '/other';
  const page = relativePath.replace(/\.md$/, '').replace(/(^|\/)index$/, '');
  return '/' + page.replace(/\/$/, '');
}

function landingPageGroup(value: unknown): string {
  if (typeof value !== 'string') return 'unknown';
  if (value === '/') return 'home';
  if (value === '/pricing') return 'pricing';
  if (value === '/trial') return 'trial';
  if (/^\/(blog|demo|compare)(?:\/|$)/.test(value)) return value.split('/')[1];
  if (/^\/(guide|pro)(?:\/|$)/.test(value)) return 'documentation';
  if (
    /^\/(?:gantt|kanban|jsscheduler|platform|excel-data-grid|financial-reporting|enterprise|enterprise-deployment|(?:react|vue|angular|svelte)-data-grid)$/.test(
      value,
    )
  )
    return 'product';
  return 'other';
}

export function createLeadAttribution(input: {
  origin: InquiryOrigin;
  relativePath: string;
  analyticsConsent: boolean;
  acquisition?: unknown;
}): LeadAttribution {
  const base = {
    inquiry_origin: input.origin,
    inquiry_page: inquiryPage(input.relativePath),
  };
  if (!input.analyticsConsent)
    return { ...base, attribution_status: 'not_consented' };
  if (!input.acquisition || typeof input.acquisition !== 'object')
    return { ...base, attribution_status: 'unavailable' };

  const acquisition = input.acquisition as Record<string, unknown>;
  const source = normalize(acquisition.acquisition_source);
  const medium = normalize(acquisition.acquisition_medium);
  const referrer = normalize(acquisition.referrer_domain).replace(/^www\./, '');
  const landing_page_group = landingPageGroup(acquisition.landing_page);
  if (source || medium) {
    return {
      ...base,
      attribution_status: 'captured',
      landing_page_group,
      acquisition_source: lookup(sourceAliases, source) ?? 'other-tagged',
      acquisition_medium: lookup(mediaAliases, medium) ?? 'unknown',
    };
  }
  const firstPartyReferrer =
    referrer === 'rv-grid.com' ||
    referrer.endsWith('.rv-grid.com') ||
    referrer === 'revolist.eu' ||
    referrer.endsWith('.revolist.eu');
  if (referrer && !firstPartyReferrer) {
    return {
      ...base,
      attribution_status: 'captured',
      landing_page_group,
      acquisition_source: lookup(referrerHosts, referrer) ?? 'other-referral',
      // A referrer alone does not prove organic or paid traffic.
      acquisition_medium: 'referral',
    };
  }
  if (landing_page_group === 'unknown')
    return { ...base, attribution_status: 'unavailable' };
  return {
    ...base,
    attribution_status: 'direct_or_unknown',
    landing_page_group,
  };
}

// The existing email endpoint uses message/applicationInfo. Include context
// in the human-readable envelope as well as a separate structured field.
export function formatLeadAttribution(context: LeadAttribution): string {
  return [
    'Inquiry context (from website):',
    `Form: ${context.inquiry_origin}`,
    `Page: ${context.inquiry_page}`,
    `Acquisition status: ${context.attribution_status}`,
    ...(context.landing_page_group
      ? [`First recorded landing page group: ${context.landing_page_group}`]
      : []),
    ...(context.acquisition_source
      ? [`First recorded source: ${context.acquisition_source}`]
      : []),
    ...(context.acquisition_medium
      ? [`First recorded medium: ${context.acquisition_medium}`]
      : []),
  ].join('\n');
}

export type ContactFormInput = {
  fullName: string;
  companyName: string;
  businessEmail: string;
  applicationInfo: string;
  consent: boolean;
  requestType: 'contact' | 'trial';
  requestLabel: string;
};

export function createContactRequestPayload(
  form: ContactFormInput,
  context: LeadAttribution,
) {
  const applicationInfo = [form.applicationInfo, formatLeadAttribution(context)]
    .filter(Boolean)
    .join('\n\n');
  return {
    ...form,
    applicationInfo,
    // Preserve the original customer message and the shared endpoint's
    // legacy email template aliases (also used by tailored requests).
    requestMessage: form.applicationInfo,
    name: form.fullName,
    company: form.companyName,
    email: form.businessEmail,
    message: applicationInfo,
    leadAttribution: context,
  };
}
