import { describe, expect, it } from "vitest";

import { resumeData } from "@portfolio/resume-content";

import { buildPageContent } from "../site/build-site";
import { projectsPageContent } from "../site/projects-site";
import {
  buildArchitectureText,
  buildLlmsFullText,
  buildLlmsText,
  buildProjectsText,
  buildResumeText,
} from "./text";

const LLMS_INPUT = {
  origin: "https://portfolio.example",
  resume: resumeData,
  projects: projectsPageContent,
  build: buildPageContent,
};

describe("agent text formatters", () => {
  it("formats the resume from canonical resume data", () => {
    const text = buildResumeText(resumeData);

    expect(text).toContain(`# ${resumeData.name}`);
    expect(text).toContain("## Work History");
    expect(text).toContain(resumeData.workHistory[0].company);
    expect(text).toContain(resumeData.contactLinks[0].href);
  });

  it("formats project content from the projects page model", () => {
    const text = buildProjectsText(projectsPageContent);

    expect(text).toContain("# Projects");
    expect(text).toContain(projectsPageContent.flagship.title);
    expect(text).toContain(projectsPageContent.pinnedRepos[0].href);
  });

  it("builds an llms.txt index with absolute discovery links", () => {
    const text = buildLlmsText(LLMS_INPUT);

    expect(text).toContain("https://portfolio.example/resume.txt");
    expect(text).toContain("https://portfolio.example/projects.txt");
    expect(text).not.toContain("/api/cv");
  });

  it("follows the llms.txt shape: H1, one blockquote summary, H2 sections, Optional last", () => {
    const text = buildLlmsText(LLMS_INPUT);
    const lines = text.split("\n");

    expect(lines[0]).toBe(`# ${resumeData.name}`);
    expect(lines.filter((line) => line.startsWith("> "))).toEqual([`> ${resumeData.summary}`]);
    const headings = lines.filter((line) => line.startsWith("## "));
    expect(new Set(headings).size).toBe(headings.length);
    expect(headings.at(-1)).toBe("## Optional");
    expect(text).toContain("https://portfolio.example/llms-full.txt");
  });

  it("leads with an answer sentence and mirrors the home Quick facts", () => {
    const text = buildLlmsText(LLMS_INPUT);

    expect(text).toContain(`${resumeData.name} is a `);
    expect(text).toContain("## Quick facts");
    expect(text).toContain(`- Based in: ${resumeData.location}`);
  });

  it("lists each contact link once", () => {
    const text = buildLlmsText(LLMS_INPUT);
    const email = `mailto:${resumeData.email}`;

    expect(text.split(email).length - 1).toBe(1);
    expect(text.split(resumeData.linkedin).length - 1).toBe(1);
  });

  it("formats the site architecture page", () => {
    const text = buildArchitectureText(buildPageContent);

    expect(text).toContain(`# ${buildPageContent.title}`);
    for (const section of buildPageContent.sections) {
      expect(text).toContain(`## ${section.heading}`);
    }
  });

  it("bundles every text surface into llms-full.txt", () => {
    const text = buildLlmsFullText(LLMS_INPUT);

    expect(text).toContain("## Work History");
    expect(text).toContain(projectsPageContent.flagship.title);
    expect(text).toContain(`# ${buildPageContent.title}`);
  });

  it("never publishes a phone number", () => {
    const text = buildLlmsFullText(LLMS_INPUT);

    expect(text).not.toMatch(/tel:/i);
    expect(text).not.toMatch(/\+\d[\d\s().-]{7,}\d/);
  });
});
