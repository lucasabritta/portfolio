import { resumeData } from "@portfolio/resume-content";

import { getSiteOrigin } from "@/lib/agent-surfaces/site-url";
import { buildPageContent } from "@/lib/site/build-site";
import { projectsPageContent } from "@/lib/site/projects-site";

import {
  buildArchitectureJsonLd,
  buildBreadcrumbJsonLd,
  buildGraph,
  buildPersonJsonLd,
  buildProfilePageJsonLd,
  buildProjectsJsonLd,
  buildWebSiteJsonLd,
  type JsonLdGraph,
} from "./json-ld";

const HOME_CRUMB = { name: "Home", path: "/" } as const;

/** `/`: who Lucas is (Person), the site, and the profile page that has him as its main entity. */
export function buildHomeJsonLd(origin = getSiteOrigin()): JsonLdGraph {
  return buildGraph([
    buildPersonJsonLd(resumeData, origin),
    buildWebSiteJsonLd(resumeData, origin),
    buildProfilePageJsonLd(resumeData, origin),
    buildBreadcrumbJsonLd([HOME_CRUMB], origin),
  ]);
}

export function buildProjectsPageJsonLd(origin = getSiteOrigin()): JsonLdGraph {
  return buildGraph([
    buildProjectsJsonLd(projectsPageContent, origin),
    buildBreadcrumbJsonLd([HOME_CRUMB, { name: "Projects", path: "/projects" }], origin),
  ]);
}

export function buildArchitecturePageJsonLd(origin = getSiteOrigin()): JsonLdGraph {
  return buildGraph([
    buildArchitectureJsonLd(buildPageContent, origin),
    buildBreadcrumbJsonLd(
      [HOME_CRUMB, { name: "Site architecture", path: "/site-architecture" }],
      origin,
    ),
  ]);
}
