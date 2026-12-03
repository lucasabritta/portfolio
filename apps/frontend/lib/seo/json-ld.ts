import { PROJECT_URLS, resumeData, type ResumeData } from "@portfolio/resume-content";
import type { BuildPageViewProps } from "@portfolio/storybook/build-page";
import type { ProjectsPageViewProps } from "@portfolio/storybook/projects-page";

import { siteProfile } from "@/lib/site/site-profile";

/**
 * schema.org JSON-LD builders. Everything is derived from résumé data and page content so
 * structured data can never drift from what the page shows. Nodes reference each other by
 * stable `@id`s (`{origin}/#person`, `{origin}/#website`).
 */
export type JsonLdNode = { "@type": string | readonly string[]; [key: string]: unknown };

export type JsonLdGraph = {
  "@context": "https://schema.org";
  "@graph": readonly JsonLdNode[];
};

const abs = (pathOrUrl: string, origin: string) => new URL(pathOrUrl, origin).toString();

export const personId = (origin: string) => abs("/#person", origin);
export const websiteId = (origin: string) => abs("/#website", origin);

/**
 * Reference to the Person node. Google's Rich Results Test does not resolve `@id`s across the
 * graph for author/publisher, so the reference also carries `@type`, `name`, and `url`.
 */
const personRef = (origin: string) => ({
  "@type": "Person",
  "@id": personId(origin),
  name: resumeData.name,
  url: abs("/", origin),
});

function mediumProfileUrl(): string | undefined {
  const match = /^https:\/\/medium\.com\/@[^/]+/.exec(PROJECT_URLS.echoesMissingCatMediumArticle);
  return match?.[0];
}

export function buildGraph(nodes: readonly JsonLdNode[]): JsonLdGraph {
  return { "@context": "https://schema.org", "@graph": nodes };
}

export function buildPersonJsonLd(resume: ResumeData, origin: string): JsonLdNode {
  const current = resume.workHistory.find((entry) => /present/i.test(entry.period));
  const sameAs = [resume.linkedin, siteProfile.githubProfileUrl, mediumProfileUrl()].filter(
    (url): url is string => Boolean(url),
  );

  return {
    "@type": "Person",
    "@id": personId(origin),
    name: resume.name,
    url: abs("/", origin),
    image: abs("/headshot-lucas.png", origin),
    jobTitle: resume.role,
    description: resume.summary,
    email: `mailto:${resume.email}`,
    homeLocation: { "@type": "Place", name: resume.location },
    sameAs,
    knowsAbout: [...resume.techStack],
    ...(current ? { worksFor: { "@type": "Organization", name: current.company } } : {}),
    alumniOf: resume.education.map((entry) => ({
      "@type": "EducationalOrganization",
      name: entry.institution,
      address: entry.location,
    })),
    hasCredential: resume.certifications.map((name) => ({
      "@type": "EducationalOccupationalCredential",
      name,
      credentialCategory: "certification",
    })),
  };
}

export function buildWebSiteJsonLd(resume: ResumeData, origin: string): JsonLdNode {
  return {
    "@type": "WebSite",
    "@id": websiteId(origin),
    name: resume.name,
    url: abs("/", origin),
    inLanguage: "en",
    publisher: personRef(origin),
    about: personRef(origin),
  };
}

export function buildProfilePageJsonLd(resume: ResumeData, origin: string): JsonLdNode {
  return {
    "@type": "ProfilePage",
    "@id": abs("/#profilepage", origin),
    url: abs("/", origin),
    name: `${resume.name} | ${resume.role}`,
    inLanguage: "en",
    isPartOf: { "@id": websiteId(origin) },
    mainEntity: personRef(origin),
  };
}

export function buildProjectsJsonLd(projects: ProjectsPageViewProps, origin: string): JsonLdNode {
  const { flagship } = projects;
  const storeLink = flagship.links.find(
    (link) => link.href === PROJECT_URLS.echoesMissingCatPlayStore,
  );

  const app: JsonLdNode = {
    "@type": "MobileApplication",
    name: flagship.title,
    description: flagship.pitch,
    operatingSystem: "Android",
    applicationCategory: "GameApplication",
    url: abs("/projects", origin),
    ...(flagship.imageSrc ? { image: abs(flagship.imageSrc, origin) } : {}),
    author: personRef(origin),
    keywords: flagship.stack.join(", "),
    ...(storeLink
      ? {
          installUrl: storeLink.href,
          sameAs: [storeLink.href],
          // The game is free on Google Play.
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD", url: storeLink.href },
        }
      : {}),
    subjectOf: flagship.links
      .filter((link) => link !== storeLink)
      .map((link) => ({
        "@type": "Article",
        name: link.label,
        headline: link.label,
        url: link.href,
        author: personRef(origin),
      })),
  };

  const repos: JsonLdNode[] = projects.pinnedRepos.map((repo) => ({
    "@type": "SoftwareSourceCode",
    name: repo.name,
    description: repo.summary,
    codeRepository: repo.href,
    url: repo.href,
    programmingLanguage: [...repo.tags],
    author: personRef(origin),
  }));

  return {
    "@type": "CollectionPage",
    "@id": abs("/projects#page", origin),
    url: abs("/projects", origin),
    name: projects.introTitle,
    description: projects.introLead,
    inLanguage: "en",
    isPartOf: { "@id": websiteId(origin) },
    author: personRef(origin),
    hasPart: [app, ...repos],
  };
}

export function buildArchitectureJsonLd(build: BuildPageViewProps, origin: string): JsonLdNode {
  return {
    "@type": "TechArticle",
    "@id": abs("/site-architecture#article", origin),
    url: abs("/site-architecture", origin),
    headline: build.title,
    description: build.lead,
    inLanguage: "en",
    image: abs("/site-architecture/opengraph-image", origin),
    author: personRef(origin),
    publisher: personRef(origin),
    isPartOf: { "@id": websiteId(origin) },
    about: ["Next.js", "Storybook", "GitHub Actions", "Vercel", "Cloudflare"],
  };
}

export function buildBreadcrumbJsonLd(
  items: ReadonlyArray<{ name: string; path: string }>,
  origin: string,
): JsonLdNode {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: abs(item.path, origin),
    })),
  };
}

/** Serializes for a `<script type="application/ld+json">`; escapes `<` so content can't close the tag. */
export function serializeJsonLd(graph: JsonLdGraph): string {
  return JSON.stringify(graph).replace(/</g, "\\u003c");
}
