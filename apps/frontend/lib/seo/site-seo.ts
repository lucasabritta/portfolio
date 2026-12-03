import type { Metadata } from "next";

import { resumeData } from "@portfolio/resume-content";

import { getSiteOrigin } from "@/lib/agent-surfaces/site-url";
import { siteProfile } from "@/lib/site/site-profile";

export const SITE_NAME = resumeData.name;

export const SITE_DEFAULT_TITLE = `${resumeData.name} | ${resumeData.role}`;

export const SITE_SOCIAL_DESCRIPTION =
  "Senior Software Engineer and Tech Lead in Spain: startup engineering, reliability, and delivery from seed to scale.";

export const SITE_DEFAULT_DESCRIPTION =
  "Lucas Abritta is a Senior Software Engineer and Tech Lead in Spain: startup engineering, platform reliability, and hands-on delivery from seed to scale.";

/** Plain-text agent surfaces advertised from every HTML page via `<link rel="alternate">`. */
const TEXT_ALTERNATES = { "text/plain": "/llms.txt" } as const;

const [firstName = resumeData.name, ...lastNameParts] = resumeData.name.split(" ");

/** Shared `og:type=profile` fields; restated per page because Next merges `openGraph` shallowly. */
const PROFILE_OPEN_GRAPH = {
  type: "profile",
  siteName: resumeData.name,
  locale: "en_US",
  firstName,
  lastName: lastNameParts.join(" "),
  username: siteProfile.githubProfileUrl.split("/").pop(),
} as const;

/**
 * True only for the Vercel production deployment. Preview deploys, local dev, and CI builds
 * are treated as non-production so they never get indexed alongside the canonical site.
 */
export function isProductionDeploy(): boolean {
  return process.env.VERCEL_ENV === "production";
}

/**
 * Favicons and the apple-touch-icon. Setting `icons` explicitly disables Next's
 * `app/apple-icon.png` file convention, so the Apple icon is listed here too.
 */
export const SITE_ICONS = {
  icon: [
    { url: "/icon.svg", type: "image/svg+xml" },
    { url: "/favicon.ico", sizes: "32x32" },
  ],
  apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
} satisfies Metadata["icons"];

export function buildRootMetadata(): Metadata {
  const indexable = isProductionDeploy();

  return {
    metadataBase: new URL(getSiteOrigin()),
    title: {
      default: SITE_DEFAULT_TITLE,
      template: `%s | ${SITE_NAME}`,
    },
    description: SITE_DEFAULT_DESCRIPTION,
    applicationName: SITE_NAME,
    authors: [{ name: resumeData.name, url: "/" }],
    creator: resumeData.name,
    keywords: [resumeData.name, "Senior Software Engineer", "Tech Lead", ...resumeData.techStack],
    formatDetection: { telephone: false },
    icons: SITE_ICONS,
    alternates: { types: TEXT_ALTERNATES },
    openGraph: {
      ...PROFILE_OPEN_GRAPH,
      title: SITE_DEFAULT_TITLE,
      description: SITE_SOCIAL_DESCRIPTION,
      url: "/",
    },
    twitter: {
      card: "summary_large_image",
      title: SITE_DEFAULT_TITLE,
      description: SITE_SOCIAL_DESCRIPTION,
    },
    robots: indexable
      ? { index: true, follow: true }
      : { index: false, follow: false, googleBot: { index: false, follow: false } },
  };
}

type PageMetadataInput = {
  /** Route path, used for the canonical and `og:url` (e.g. `/projects`). */
  path: string;
  /** Short page title; the root template appends the site name. */
  title: string;
  description: string;
  /** Shorter (≤125 chars) text for Open Graph / X cards, which truncate long descriptions. */
  socialDescription?: string;
  /** Use the title verbatim (skip the root template), e.g. for the home page. */
  absoluteTitle?: boolean;
};

/**
 * Per-page metadata. Next.js merges `openGraph`, `twitter`, and `alternates` shallowly, so each
 * page restates the shared fields it would otherwise lose from the root layout.
 */
export function buildPageMetadata({
  path,
  title,
  description,
  socialDescription = description,
  absoluteTitle = false,
}: PageMetadataInput): Metadata {
  const resolvedTitle = absoluteTitle ? title : `${title} | ${SITE_NAME}`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path, types: TEXT_ALTERNATES },
    openGraph: {
      ...PROFILE_OPEN_GRAPH,
      title: resolvedTitle,
      description: socialDescription,
      url: path,
    },
    twitter: {
      card: "summary_large_image",
      title: resolvedTitle,
      description: socialDescription,
    },
  };
}
