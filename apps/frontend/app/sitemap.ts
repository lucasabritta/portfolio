import type { MetadataRoute } from "next";

import { buildAbsoluteSiteUrl } from "@/lib/agent-surfaces/site-url";

/** HTML pages only; agent text endpoints are advertised via `<link rel="alternate">` and llms.txt. */
export const SITEMAP_PATHS = ["/", "/projects", "/site-architecture"] as const;

/** The sitemap is prerendered, so this is the build (deploy) time. */
const BUILD_TIME = new Date();

export default function sitemap(): MetadataRoute.Sitemap {
  return SITEMAP_PATHS.map((pathname) => ({
    url: buildAbsoluteSiteUrl(pathname),
    lastModified: BUILD_TIME,
  }));
}
