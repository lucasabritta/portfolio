import type { ResumeData } from "@portfolio/resume-content";
import type { BuildPageViewProps } from "@portfolio/storybook/build-page";
import type { ProjectsPageViewProps } from "@portfolio/storybook/projects-page";

import { buildAnswerLead, buildQuickFacts } from "@/lib/site/quick-facts";
import { siteProfile } from "@/lib/site/site-profile";

type Link = {
  label: string;
  href: string;
  description?: string;
};

function absolutize(pathOrUrl: string, origin: string): string {
  return new URL(pathOrUrl, origin).toString();
}

function linkLine({ label, href, description }: Link, origin: string): string {
  const suffix = description ? ` - ${description}` : "";
  return `- ${label}: ${absolutize(href, origin)}${suffix}`;
}

function bulletList(items: ReadonlyArray<string>): string[] {
  return items.map((item) => `- ${item}`);
}

export function buildResumeText(resume: ResumeData): string {
  const lines = [
    `# ${resume.name}`,
    "",
    resume.role,
    resume.location,
    resume.email,
    resume.linkedin,
    "",
    "## Summary",
    resume.summary,
    "",
    "## Tech Stack",
    resume.techStack.join(", "),
    "",
    "## Work History",
    ...resume.workHistory.flatMap((entry) => [
      "",
      `### ${entry.role} - ${entry.company}`,
      `${entry.period} | ${entry.location}`,
      entry.summary,
      ...bulletList(entry.achievements),
    ]),
    "",
    "## Education",
    ...resume.education.flatMap((entry) => [
      `- ${entry.degree}, ${entry.institution} (${entry.location}, ${entry.date})`,
    ]),
    "",
    "## Certifications",
    ...bulletList(resume.certifications),
    "",
    "## Personal Projects",
    ...resume.personalProjects.flatMap((project) => [
      `- ${project.title}: ${project.description}`,
      `  ${project.href}`,
    ]),
    "",
    "## Contact Links",
    ...resume.contactLinks.map((link) => `- ${link.label}: ${link.href}`),
  ];

  return lines.join("\n");
}

export function buildProjectsText(projects: ProjectsPageViewProps): string {
  const { flagship } = projects;
  const lines = [
    `# ${projects.introTitle}`,
    "",
    projects.introLead,
    "",
    `## ${flagship.title}`,
    flagship.eyebrow,
    flagship.role,
    "",
    "### Stack",
    flagship.stack.join(", "),
    "",
    "### Pitch",
    flagship.pitch,
    "",
    "### Hardest Problem",
    flagship.hardestProblem,
    "",
    "### Outcomes",
    ...bulletList(flagship.outcomes),
    "",
    "### AI Pipeline Note",
    flagship.aiPipelineNote,
    "",
    "### Links",
    ...flagship.links.map((link) => `- ${link.label}: ${link.href}`),
    "",
    `## ${projects.pinnedReposHeading}`,
    ...projects.pinnedRepos.flatMap((repo) => [
      `- ${repo.name}: ${repo.summary}`,
      `  ${repo.href}`,
      `  Tags: ${repo.tags.join(", ")}`,
    ]),
  ];

  return lines.join("\n");
}

export function buildArchitectureText(build: BuildPageViewProps): string {
  const lines = [
    `# ${build.title}`,
    "",
    build.lead,
    ...build.sections.flatMap((section) => ["", `## ${section.heading}`, section.body]),
  ];

  return lines.join("\n");
}

type LlmsInput = {
  origin: string;
  resume: ResumeData;
  projects: ProjectsPageViewProps;
  build: BuildPageViewProps;
};

function dedupeByHref(links: ReadonlyArray<Link>): Link[] {
  const seen = new Set<string>();
  return links.filter((link) => {
    if (seen.has(link.href)) {
      return false;
    }
    seen.add(link.href);
    return true;
  });
}

/**
 * `/llms.txt` index following https://llmstxt.org: H1, blockquote summary, short context,
 * then H2 link lists. The `## Optional` section holds links agents can skip for brevity.
 */
export function buildLlmsText({ origin, resume, projects, build }: LlmsInput): string {
  const primaryPages: Link[] = [
    { label: "Home", href: "/", description: "Portfolio home and résumé overview." },
    { label: "Projects", href: "/projects", description: projects.introLead },
  ];

  const textPages: Link[] = [
    { label: "Resume text", href: "/resume.txt", description: "Full résumé/CV as Markdown." },
    { label: "Projects text", href: "/projects.txt", description: "Project summaries and links." },
    {
      label: "Full context",
      href: "/llms-full.txt",
      description: "This index plus the full résumé, projects, and site architecture in one file.",
    },
  ];

  const contactLinks = dedupeByHref([
    { label: "Email", href: `mailto:${resume.email}` },
    { label: "LinkedIn", href: resume.linkedin },
    ...resume.contactLinks,
  ]);

  const optionalLinks: Link[] = [
    { label: "Site architecture", href: "/site-architecture", description: build.lead },
    { label: "GitHub", href: siteProfile.githubProfileUrl, description: "Source code and repos." },
  ];

  const lines = [
    `# ${resume.name}`,
    "",
    `> ${resume.summary}`,
    "",
    buildAnswerLead(resume),
    "",
    "Prefer the Markdown text endpoints below for structured content; the pages are the visual website.",
    "",
    "## Quick facts",
    ...buildQuickFacts(resume).map((fact) => `- ${fact.label}: ${fact.value}`),
    "",
    "## Pages",
    ...primaryPages.map((link) => linkLine(link, origin)),
    "",
    "## Text endpoints",
    ...textPages.map((link) => linkLine(link, origin)),
    "",
    "## Contact",
    ...contactLinks.map((link) => linkLine(link, origin)),
    "",
    "## Optional",
    ...optionalLinks.map((link) => linkLine(link, origin)),
  ];

  return lines.join("\n");
}

/** `/llms-full.txt`: the index followed by every text surface, so one fetch has full context. */
export function buildLlmsFullText(input: LlmsInput): string {
  return [
    buildLlmsText(input),
    buildResumeText(input.resume),
    buildProjectsText(input.projects),
    buildArchitectureText(input.build),
  ].join("\n\n---\n\n");
}
