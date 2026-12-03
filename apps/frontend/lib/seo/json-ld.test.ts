/**
 * @vitest-environment node
 */
import { describe, expect, it } from "vitest";

import { PROJECT_URLS, resumeData } from "@portfolio/resume-content";

import { projectsPageContent } from "@/lib/site/projects-site";
import { siteProfile } from "@/lib/site/site-profile";

import { personId, serializeJsonLd, type JsonLdNode } from "./json-ld";
import {
  buildArchitecturePageJsonLd,
  buildHomeJsonLd,
  buildProjectsPageJsonLd,
} from "./page-json-ld";

const ORIGIN = "https://portfolio.example";

const byType = (nodes: readonly JsonLdNode[], type: string) =>
  nodes.find((node) => node["@type"] === type);

describe("home JSON-LD", () => {
  const graph = buildHomeJsonLd(ORIGIN)["@graph"];

  it("contains Person, WebSite, ProfilePage, and BreadcrumbList", () => {
    expect(graph.map((node) => node["@type"])).toEqual([
      "Person",
      "WebSite",
      "ProfilePage",
      "BreadcrumbList",
    ]);
  });

  it("builds the Person from résumé data", () => {
    const person = byType(graph, "Person");

    expect(person).toMatchObject({
      "@id": `${ORIGIN}/#person`,
      name: resumeData.name,
      jobTitle: resumeData.role,
      description: resumeData.summary,
      image: `${ORIGIN}/headshot-lucas.png`,
      knowsAbout: [...resumeData.techStack],
      worksFor: { "@type": "Organization", name: resumeData.workHistory[0].company },
    });
    expect(person?.alumniOf).toHaveLength(resumeData.education.length);
    expect(person?.hasCredential).toHaveLength(resumeData.certifications.length);
  });

  it("only links sameAs to profiles the site already publishes", () => {
    const person = byType(graph, "Person");
    const published = [
      resumeData.linkedin,
      siteProfile.githubProfileUrl,
      ...resumeData.contactLinks.map((link) => link.href),
    ];

    for (const url of person?.sameAs as string[]) {
      const isMediumAuthorOfPublishedArticle =
        PROJECT_URLS.echoesMissingCatMediumArticle.startsWith(url);
      expect(published.includes(url) || isMediumAuthorOfPublishedArticle, url).toBe(true);
    }
  });

  it("never publishes a phone number", () => {
    expect(JSON.stringify(graph)).not.toMatch(/telephone/i);
  });

  it("points the ProfilePage at the Person", () => {
    expect(byType(graph, "ProfilePage")).toMatchObject({ mainEntity: { "@id": personId(ORIGIN) } });
  });
});

describe("projects JSON-LD", () => {
  const graph = buildProjectsPageJsonLd(ORIGIN)["@graph"];
  const page = byType(graph, "CollectionPage");
  const parts = page?.hasPart as JsonLdNode[];

  it("describes the flagship game as a MobileApplication with its store link", () => {
    expect(byType(parts, "MobileApplication")).toMatchObject({
      name: projectsPageContent.flagship.title,
      operatingSystem: "Android",
      applicationCategory: "GameApplication",
      installUrl: PROJECT_URLS.echoesMissingCatPlayStore,
      offers: { "@type": "Offer", price: "0" },
      author: { "@type": "Person", "@id": personId(ORIGIN), name: "Lucas Abritta" },
    });
  });

  it("lists each pinned repository as SoftwareSourceCode", () => {
    const repos = parts.filter((node) => node["@type"] === "SoftwareSourceCode");
    expect(repos.map((repo) => repo.codeRepository)).toEqual(
      projectsPageContent.pinnedRepos.map((repo) => repo.href),
    );
  });

  it("adds a two-level breadcrumb", () => {
    expect(byType(graph, "BreadcrumbList")?.itemListElement).toEqual([
      { "@type": "ListItem", position: 1, name: "Home", item: `${ORIGIN}/` },
      { "@type": "ListItem", position: 2, name: "Projects", item: `${ORIGIN}/projects` },
    ]);
  });
});

describe("site architecture JSON-LD", () => {
  it("is a TechArticle authored by the Person", () => {
    const graph = buildArchitecturePageJsonLd(ORIGIN)["@graph"];
    expect(byType(graph, "TechArticle")).toMatchObject({
      headline: "Site architecture",
      url: `${ORIGIN}/site-architecture`,
      author: { "@type": "Person", "@id": personId(ORIGIN), name: "Lucas Abritta" },
      publisher: { "@type": "Person", name: "Lucas Abritta" },
    });
  });
});

describe("serializeJsonLd", () => {
  it("escapes < so data cannot close the script element", () => {
    const out = serializeJsonLd({
      "@context": "https://schema.org",
      "@graph": [{ "@type": "Thing", name: "</script><script>alert(1)</script>" }],
    });
    expect(out).not.toContain("</script>");
    expect(JSON.parse(out)["@graph"][0].name).toBe("</script><script>alert(1)</script>");
  });
});
