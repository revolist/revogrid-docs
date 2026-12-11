import type { TourCopy } from './hero/copy';
export type PivotLandingAction = {
  label: string;
  href: string;
  variant?: 'primary' | 'secondary';
  target?: string;
  rel?: string;
  arrow?: boolean;
};

export type PivotFeatureMedia = {
  src: string;
  alt: string;
  caption: string;
  width: number;
  height: number;
  position?: string;
};

export type PivotFeatureItem = {
  icon: string;
  title: string;
  description: string;
  tags: string[];
  media?: PivotFeatureMedia;
  href?: string;
  cta?: string;
  featured?: boolean;
};

export type PivotLandingPage = {
  catalogProductId: 'pivot';
  colors: {
    accent: string;
    accentMid: string;
    accentVivid: string;
    soft: string;
    border: string;
    darkAccent: string;
    darkAccentMid: string;
    darkAccentVivid: string;
    darkSoft: string;
    darkBorder: string;
  };
  hero: {
    eyebrow: string;
    titleHighlightParts: string[];
    titleSuffix: string;
    titlePrefix?: string;
    tagline?: string;
    tour?: TourCopy;
    description: string;
    actions: PivotLandingAction[];
  };
  statsAriaLabel: string;
  stats: { value: string; label: string }[];
  features: {
    id: string;
    kicker: string;
    title: string;
    description: string;
    items: PivotFeatureItem[];
  };
  integrations: {
    id: string;
    kicker: string;
    title: string;
    description: string;
    items: { icon: string; name: string; badge?: string; href?: string }[];
  };
  useCases: {
    enabled: boolean;
  };
  advancedCallout?: {
    title: string;
    sectionId?: string;
  };
  cta?: {
    title: string;
    description: string;
    primaryHref: string;
    primaryLabel: string;
    primaryTarget?: string;
    primaryRel?: string;
    secondaryHref: string;
    secondaryLabel: string;
    secondaryTarget?: string;
    secondaryRel?: string;
  };
};

export type PivotLandingPageConfig = Partial<
  Omit<PivotLandingPage, 'advancedCallout' | 'cta'>
> & {
  advancedCallout?: PivotLandingPage['advancedCallout'] | null;
  cta?: PivotLandingPage['cta'] | null;
};
