/**
 * @vitest-environment node
 */
import { afterEach, describe, expect, it, vi } from "vitest";

import { resumeData } from "@portfolio/resume-content";

import robots from "../../app/robots";
import sitemap from "../../app/sitemap";
import { GET as llmsFullGET } from "../../app/llms-full.txt/route";
import { GET as llmsGET } from "../../app/llms.txt/route";
import { GET as projectsGET } from "../../app/projects.txt/route";
import { GET as resumeGET } from "../../app/resume.txt/route";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("agent text routes", () => {
  it("returns llms.txt with text endpoints and absolute urls", async () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://portfolio.example/");

    const response = llmsGET();
    const text = await response.text();

    expect(response.headers.get("content-type")).toBe("text/plain; charset=utf-8");
    expect(text).toContain(`# ${resumeData.name}`);
    expect(text).toContain("https://portfolio.example/resume.txt");
    expect(text).toContain("https://portfolio.example/projects.txt");
  });

  it("returns llms-full.txt with the full résumé and projects", async () => {
    const response = llmsFullGET();
    const text = await response.text();

    expect(response.headers.get("content-type")).toBe("text/plain; charset=utf-8");
    expect(text).toContain("## Work History");
    expect(text).toContain("Echoes of the missing cat");
  });

  it.each([
    ["/llms.txt", llmsGET],
    ["/llms-full.txt", llmsFullGET],
    ["/resume.txt", resumeGET],
    ["/projects.txt", projectsGET],
  ] as const)("keeps %s out of search indexes", (_path, get) => {
    expect(get().headers.get("x-robots-tag")).toBe("noindex");
  });

  it("returns a plain text resume", async () => {
    const response = resumeGET();
    const text = await response.text();

    expect(response.headers.get("content-type")).toBe("text/plain; charset=utf-8");
    expect(text).toContain("## Work History");
    expect(text).toContain(resumeData.workHistory[0].role);
  });

  it("returns plain text project content", async () => {
    const response = projectsGET();
    const text = await response.text();

    expect(response.headers.get("content-type")).toBe("text/plain; charset=utf-8");
    expect(text).toContain("# Projects");
    expect(text).toContain("Echoes of the missing cat");
  });
});

describe("crawler discovery routes", () => {
  it("allows crawlers (AI included) in production, except Storybook and the analytics proxy", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://portfolio.example");
    vi.stubEnv("VERCEL_ENV", "production");

    expect(robots()).toEqual({
      rules: { userAgent: "*", allow: "/", disallow: ["/storybook/", "/ingest/"] },
      sitemap: "https://portfolio.example/sitemap.xml",
      host: "https://portfolio.example",
    });
  });

  it.each(["preview", "development", ""])("disallows everything when VERCEL_ENV=%j", (env) => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://portfolio.example");
    vi.stubEnv("VERCEL_ENV", env);

    expect(robots().rules).toEqual({ userAgent: "*", disallow: "/" });
  });

  it("lists only HTML pages in the sitemap, each with lastModified", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://portfolio.example");

    const entries = sitemap();

    expect(entries.map((entry) => entry.url)).toEqual([
      "https://portfolio.example/",
      "https://portfolio.example/projects",
      "https://portfolio.example/site-architecture",
    ]);
    for (const entry of entries) {
      expect(entry.lastModified).toBeInstanceOf(Date);
    }
  });
});
