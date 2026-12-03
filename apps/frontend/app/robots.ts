import type { MetadataRoute } from "next";

import { buildAbsoluteSiteUrl, getSiteOrigin } from "@/lib/agent-surfaces/site-url";
import { isProductionDeploy } from "@/lib/seo/site-seo";

/**
 * AI crawlers (GPTBot, ClaudeBot, PerplexityBot, …) are intentionally allowed: answer engines
 * citing this portfolio is a goal. Only the Storybook build (thin, duplicate component pages)
 * and the PostHog proxy are excluded. Non-production deploys disallow everything.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: isProductionDeploy()
      ? { userAgent: "*", allow: "/", disallow: ["/storybook/", "/ingest/"] }
      : { userAgent: "*", disallow: "/" },
    sitemap: buildAbsoluteSiteUrl("/sitemap.xml"),
    host: getSiteOrigin(),
  };
}
