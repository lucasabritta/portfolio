import type { QuickFact } from "@portfolio/storybook/home";

import type { ResumeData } from "@portfolio/resume-content";

/** "Senior Software Engineer · Tech Lead" → "Senior Software Engineer and Tech Lead". */
function roleAsProse(role: string): string {
  return role.split(/\s*·\s*/).join(" and ");
}

/**
 * Answer-first lead for the home hero and llms.txt: one factual sentence an answer engine can
 * quote directly ("Who is …?").
 */
export function buildAnswerLead(resume: ResumeData): string {
  return `${resume.name} is a ${roleAsProse(resume.role)} based in ${resume.location}.`;
}

const FOCUS = "Startup engineering, platform reliability, and hands-on delivery from seed to scale";

/** Key facts shown on `/` and mirrored in `/llms.txt`. Derived from résumé data. */
export function buildQuickFacts(resume: ResumeData): QuickFact[] {
  const current = resume.workHistory.find((entry) => /present/i.test(entry.period));

  return [
    ...(current ? [{ label: "Current role", value: `${current.role} at ${current.company}` }] : []),
    { label: "Based in", value: resume.location },
    { label: "Focus", value: FOCUS },
    { label: "Core stack", value: resume.techStack.slice(0, 8).join(", ") },
    { label: "Email", value: resume.email, href: `mailto:${resume.email}` },
    {
      label: "LinkedIn",
      value: resume.linkedin.replace(/^https?:\/\/(www\.)?/, ""),
      href: resume.linkedin,
    },
  ];
}
