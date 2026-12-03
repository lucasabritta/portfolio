import type { QuickFact } from "@portfolio/storybook/home";

import { type ResumeData } from "@portfolio/resume-content";

import { buildQuickFacts } from "./quick-facts";
import { buildHomeMarketing, HOME_RESUME_ANCHOR_ID, type HomeMarketingBlocks } from "./home-site";

export type HomeResumeSectionData = {
  anchorId: string;
  quickFacts: QuickFact[];
  education: ResumeData["education"];
  certifications: ResumeData["certifications"];
  projects: ResumeData["personalProjects"];
  contact: {
    location: ResumeData["location"];
    email: ResumeData["email"];
    linkedin: ResumeData["linkedin"];
  };
};

export type HomePageModel = {
  marketing: HomeMarketingBlocks;
  resume: HomeResumeSectionData;
};

/**
 * Build all data the `/` App Router page needs so the JSX stays a dumb
 * composition of `@portfolio/storybook` sections. Keeps side effects (data
 * reads, href derivation) out of the server component body and gives tests
 * and storybook previews a single seam to swap inputs.
 */
export function buildHomePageModel(resume: ResumeData): HomePageModel {
  return {
    marketing: buildHomeMarketing(resume),
    resume: {
      anchorId: HOME_RESUME_ANCHOR_ID,
      quickFacts: buildQuickFacts(resume),
      education: resume.education,
      certifications: resume.certifications,
      projects: resume.personalProjects,
      contact: {
        location: resume.location,
        email: resume.email,
        linkedin: resume.linkedin,
      },
    },
  };
}
