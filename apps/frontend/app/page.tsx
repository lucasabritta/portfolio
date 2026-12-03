import type { Metadata } from "next";

import { resumeData } from "@portfolio/resume-content";

import { HomePageView } from "@/app/home-page-view";
import {
  buildPageMetadata,
  SITE_DEFAULT_DESCRIPTION,
  SITE_DEFAULT_TITLE,
} from "@/lib/seo/site-seo";
import { buildHomePageModel } from "@/lib/site/home-page-model";

export const metadata: Metadata = buildPageMetadata({
  path: "/",
  title: SITE_DEFAULT_TITLE,
  description: SITE_DEFAULT_DESCRIPTION,
  absoluteTitle: true,
});

export default function Home() {
  return <HomePageView model={buildHomePageModel(resumeData)} />;
}
