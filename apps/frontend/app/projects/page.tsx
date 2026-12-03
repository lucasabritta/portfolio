import type { Metadata } from "next";

import { ProjectsPageView } from "@portfolio/storybook/projects-page-view";

import { buildPageMetadata } from "@/lib/seo/site-seo";
import { projectsPageContent } from "@/lib/site/projects-site";

export const metadata: Metadata = buildPageMetadata({
  path: "/projects",
  title: "Projects",
  description:
    "Projects by Lucas Abritta: Echoes of the missing cat, an Android game built solo with AI agents, plus curated GitHub repositories and what each one shows.",
});

export default function ProjectsPage() {
  return (
    <main id="main" tabIndex={-1}>
      <ProjectsPageView {...projectsPageContent} />
    </main>
  );
}
