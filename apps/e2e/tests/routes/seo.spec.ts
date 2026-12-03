import { expect, test } from "@playwright/test";

const SEO_ROUTES = [
  { path: "/", title: /^Lucas Abritta \| /, jsonLdTypes: ["Person", "WebSite", "ProfilePage"] },
  { path: "/projects", title: /^Projects: .+ \| Lucas Abritta$/, jsonLdTypes: ["CollectionPage"] },
  {
    path: "/site-architecture",
    title: /^Site architecture \| Lucas Abritta$/,
    jsonLdTypes: ["TechArticle"],
  },
] as const;

test.describe("SEO head and structured data", () => {
  for (const { path, title, jsonLdTypes } of SEO_ROUTES) {
    test(`${path} has title, description, canonical, OG image, one h1, and JSON-LD`, async ({
      page,
      request,
    }) => {
      await page.goto(path);

      await expect(page).toHaveTitle(title);

      const description =
        (await page.locator('meta[name="description"]').getAttribute("content")) ?? "";
      expect(description.length).toBeGreaterThanOrEqual(70);
      expect(description.length).toBeLessThanOrEqual(170);

      const canonical = page.locator('link[rel="canonical"]');
      await expect(canonical).toHaveCount(1);
      expect(new URL((await canonical.getAttribute("href")) ?? "").pathname).toBe(path);

      await expect(page.locator("h1")).toHaveCount(1);

      const ogImage =
        (await page.locator('meta[property="og:image"]').getAttribute("content")) ?? "";
      const imageUrl = new URL(ogImage);
      const imageResponse = await request.get(`${imageUrl.pathname}${imageUrl.search}`);
      expect(imageResponse.status()).toBe(200);
      expect(imageResponse.headers()["content-type"]).toMatch(/image\/png/);

      const scripts = page.locator('script[type="application/ld+json"]');
      await expect(scripts).toHaveCount(1);
      const graph = JSON.parse((await scripts.first().textContent()) ?? "{}") as {
        "@graph": Array<{ "@type": string }>;
      };
      const types = graph["@graph"].map((node) => node["@type"]);
      expect(types).toEqual(expect.arrayContaining([...jsonLdTypes, "BreadcrumbList"]));
    });
  }
});
