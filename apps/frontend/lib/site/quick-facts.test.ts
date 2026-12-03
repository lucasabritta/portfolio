import { describe, expect, it } from "vitest";

import { resumeData } from "@portfolio/resume-content";

import { buildAnswerLead, buildQuickFacts } from "./quick-facts";

describe("answer-first lead", () => {
  it("states who, what, and where in one sentence", () => {
    expect(buildAnswerLead(resumeData)).toBe(
      "Lucas Abritta is a Senior Software Engineer and Tech Lead based in Spain.",
    );
  });
});

describe("quick facts", () => {
  const facts = buildQuickFacts(resumeData);

  it("lists current role, location, focus, stack, and contact", () => {
    expect(facts.map((fact) => fact.label)).toEqual([
      "Current role",
      "Based in",
      "Focus",
      "Core stack",
      "Email",
      "LinkedIn",
    ]);
  });

  it("derives the current role from the work entry marked present", () => {
    const current = resumeData.workHistory.find((entry) => /present/i.test(entry.period));
    expect(facts[0].value).toBe(`${current?.role} at ${current?.company}`);
  });

  it("links contact facts and never includes a phone number", () => {
    expect(facts.find((fact) => fact.label === "Email")?.href).toBe(`mailto:${resumeData.email}`);
    expect(facts.find((fact) => fact.label === "LinkedIn")?.href).toBe(resumeData.linkedin);
    expect(JSON.stringify(facts)).not.toMatch(/tel:|phone/i);
  });
});
