import type { Metadata } from "next";

import { BuildPageView } from "@portfolio/storybook/build-page";

import { JsonLd } from "@/app/_shell/json-ld";
import { buildArchitecturePageJsonLd } from "@/lib/seo/page-json-ld";
import { buildPageMetadata } from "@/lib/seo/site-seo";
import { buildPageContent } from "@/lib/site/build-site";

export const metadata: Metadata = buildPageMetadata({
  path: "/site-architecture",
  title: "Site architecture",
  description:
    "How Lucas Abritta builds this portfolio: Next.js App Router, a Storybook component library, a multi-package repo, GitHub Actions CI, Vercel, and Cloudflare.",
  socialDescription:
    "How this portfolio is built: Next.js, a Storybook component library, GitHub Actions CI, Vercel, and Cloudflare.",
});

export default function SiteArchitecturePage() {
  return (
    <>
      <JsonLd graph={buildArchitecturePageJsonLd()} />
      <BuildPageView {...buildPageContent} />
    </>
  );
}
