import type { ReactNode } from "react";

import {
  BuildStorybookTeaser,
  CondensedCvPreview,
  CredibilityStrip,
  FeaturedWorkPreview,
  HomeLeadHero,
} from "@portfolio/storybook/home-marketing";
import {
  CertificationsSection,
  ContactSection,
  EducationSection,
  HomePageShell,
  HomeResumeAnchor,
  ProjectsSection,
  QuickFacts,
} from "@portfolio/storybook/home";

import type { HomePageModel } from "@/lib/site/home-page-model";

/**
 * Server-rendered home composition. Internal links keep the visitor's `utm_*` params through the
 * global click handler in the root layout (`buildQueryParamsInlineScript`), so this view needs no
 * client boundary.
 */
export function HomePageView({ model }: { model: HomePageModel }): ReactNode {
  const { marketing, resume } = model;

  return (
    <HomePageShell hero={<HomeLeadHero {...marketing.homeLeadHero} />}>
      <CredibilityStrip {...marketing.credibilityStrip} />
      <FeaturedWorkPreview {...marketing.featuredWork} />
      <BuildStorybookTeaser {...marketing.buildTeaser} />
      <CondensedCvPreview {...marketing.condensedCv} />
      <HomeResumeAnchor id={resume.anchorId}>
        <QuickFacts facts={resume.quickFacts} />
        <EducationSection education={resume.education} />
        <CertificationsSection certifications={resume.certifications} />
        <ProjectsSection projects={resume.projects} />
        <ContactSection {...resume.contact} />
      </HomeResumeAnchor>
    </HomePageShell>
  );
}
