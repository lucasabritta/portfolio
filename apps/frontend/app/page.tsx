import type { Metadata } from "next";

import { resumeData } from "@portfolio/resume-content";

import { JsonLd } from "@/app/_shell/json-ld";
import { HomePageView } from "@/app/home-page-view";
import { buildHomeJsonLd } from "@/lib/seo/page-json-ld";
import {
  buildPageMetadata,
  SITE_DEFAULT_DESCRIPTION,
  SITE_DEFAULT_TITLE,
  SITE_SOCIAL_DESCRIPTION,
} from "@/lib/seo/site-seo";
import { buildHomePageModel } from "@/lib/site/home-page-model";

export const metadata: Metadata = buildPageMetadata({
  path: "/",
  title: SITE_DEFAULT_TITLE,
  description: SITE_DEFAULT_DESCRIPTION,
  socialDescription: SITE_SOCIAL_DESCRIPTION,
  absoluteTitle: true,
});

export default function Home() {
  return (
    <>
      <JsonLd graph={buildHomeJsonLd()} />
      <HomePageView model={buildHomePageModel(resumeData)} />
    </>
  );
}
