/**
 * @vitest-environment node
 */
import { readdirSync, statSync } from "node:fs";
import path from "node:path";

import { afterEach, describe, expect, it, vi } from "vitest";

import { metadata as homeMetadata } from "../../app/page";
import { metadata as projectsMetadata } from "../../app/projects/page";
import { metadata as architectureMetadata } from "../../app/site-architecture/page";
import { metadata as notFoundMetadata } from "../../app/not-found";
import { SITEMAP_PATHS } from "../../app/sitemap";

import {
  buildPageMetadata,
  buildRootMetadata,
  SITE_DEFAULT_DESCRIPTION,
  SITE_DEFAULT_TITLE,
} from "./site-seo";

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("buildRootMetadata", () => {
  it("sets metadataBase from the site origin", () => {
    vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://portfolio.example/");

    expect(buildRootMetadata().metadataBase?.toString()).toBe("https://portfolio.example/");
  });

  it("is indexable only on the Vercel production deploy", () => {
    vi.stubEnv("VERCEL_ENV", "production");
    expect(buildRootMetadata().robots).toEqual({ index: true, follow: true });

    vi.stubEnv("VERCEL_ENV", "preview");
    expect(buildRootMetadata().robots).toMatchObject({ index: false, follow: false });
  });

  it("declares a large-image Twitter card and an Open Graph profile", () => {
    const meta = buildRootMetadata();

    expect(meta.twitter).toMatchObject({ card: "summary_large_image" });
    expect(meta.openGraph).toMatchObject({
      type: "profile",
      firstName: "Lucas",
      lastName: "Abritta",
    });
  });
});

describe("page metadata", () => {
  it("uses an absolute title on the home page (the root template does not apply there)", () => {
    expect(homeMetadata.title).toEqual({ absolute: SITE_DEFAULT_TITLE });
    expect(homeMetadata.description).toBe(SITE_DEFAULT_DESCRIPTION);
  });

  it.each([
    ["/", homeMetadata],
    ["/projects", projectsMetadata],
    ["/site-architecture", architectureMetadata],
  ] as const)("%s has a canonical, og:url, and a 70-170 char description", (route, meta) => {
    expect(meta.alternates?.canonical).toBe(route);
    expect(meta.openGraph).toMatchObject({ url: route, type: "profile" });
    expect(meta.twitter).toMatchObject({ card: "summary_large_image" });
    const description = meta.description ?? "";
    expect(description.length).toBeGreaterThanOrEqual(70);
    expect(description.length).toBeLessThanOrEqual(170);
  });

  it("gives every page a unique description", () => {
    const descriptions = [homeMetadata, projectsMetadata, architectureMetadata].map(
      (meta) => meta.description,
    );
    expect(new Set(descriptions).size).toBe(descriptions.length);
  });

  it.each([
    ["/", homeMetadata],
    ["/projects", projectsMetadata],
    ["/site-architecture", architectureMetadata],
  ] as const)("%s has a matching social description of at most 125 chars", (_route, meta) => {
    const og = meta.openGraph?.description ?? "";
    expect(og.length).toBeGreaterThanOrEqual(50);
    expect(og.length).toBeLessThanOrEqual(125);
    expect(meta.twitter?.description).toBe(og);
  });

  it("keeps the 404 page out of the index", () => {
    expect(notFoundMetadata.robots).toMatchObject({ index: false });
  });

  it("restates shared Open Graph fields that Next merges shallowly", () => {
    const meta = buildPageMetadata({ path: "/x", title: "X", description: "d" });

    expect(meta.openGraph).toMatchObject({ siteName: "Lucas Abritta", title: "X | Lucas Abritta" });
    expect(meta.alternates?.types).toEqual({ "text/plain": "/llms.txt" });
  });
});

describe("sitemap coverage", () => {
  it("lists every static HTML route under app/", () => {
    const appDir = path.resolve(__dirname, "../../app");
    const routes: string[] = [];
    const walk = (dir: string, route: string) => {
      for (const entry of readdirSync(dir)) {
        const full = path.join(dir, entry);
        if (!statSync(full).isDirectory()) {
          if (entry === "page.tsx") routes.push(route || "/");
          continue;
        }
        // Skip private (_shell), route groups, and dynamic segments.
        if (entry.startsWith("_") || entry.startsWith("(") || entry.startsWith("[")) continue;
        walk(full, `${route}/${entry}`);
      }
    };
    walk(appDir, "");

    expect([...SITEMAP_PATHS].sort()).toEqual(routes.sort());
  });
});
