import type { ActionButtonVariant } from "../primitives/actions/button";
import type { BrandIconName } from "../primitives/icons";

/** Home Phase 3 “above the fold” and teaser blocks — presentation-only (no `@portfolio/resume-content`). */

export type CredibilityItem = {
  title: string;
  body: string;
  metric?: string;
};

export type HomeLeadHeroProps = {
  name: string;
  roleEyebrow: string;
  /** One-sentence factual answer ("X is a … based in …") rendered right under the `<h1>`. */
  answerLead?: string;
  positioningLead: string;
  proofPoints: readonly [string, string, string];
  /** In-page anchor for the contact section (e.g. `#contact-heading`). */
  contactHref: string;
  projectsHref: string;
  githubHref: string;
  /** Optional public URL for the hero portrait (e.g. `/headshot-lucas.png`). */
  headshotSrc?: string;
  headshotAvifSrcSet?: string;
  headshotWebpSrcSet?: string;
  headshotSizes?: string;
  headshotAlt?: string;
};

export type CredibilityStripProps = {
  id?: string;
  items: readonly [CredibilityItem, CredibilityItem, CredibilityItem];
};

export type FeaturedWorkCard = {
  title: string;
  description: string;
  href: string;
  ctaLabel: string;
  /** When true, link opens in a new tab with noopener. */
  external?: boolean;
  actions?: readonly FeaturedWorkAction[];
};

export type FeaturedWorkAction = {
  label: string;
  href: string;
  variant?: ActionButtonVariant;
  /** When true, link opens in a new tab with noopener. */
  external?: boolean;
  /** Optional brand icon; defaults to detection from `href` / `label`. */
  icon?: BrandIconName;
};

export type FeaturedWorkPreviewProps = {
  id?: string;
  heading: string;
  flagship: FeaturedWorkCard;
  supporting: readonly [FeaturedWorkCard, FeaturedWorkCard];
};

export type BuildStorybookTeaserProps = {
  id?: string;
  heading: string;
  lead: string;
  buildHref: string;
  storybookHref: string;
};

export type CondensedTimelineEntry = {
  company: string;
  role: string;
  period: string;
};

export type CondensedCvPreviewProps = {
  id?: string;
  heading: string;
  entries: readonly CondensedTimelineEntry[];
  resumeAnchorId: string;
  continueLabel?: string;
};
