import { existsSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import manifest from "../../app/manifest";
import { buildRootMetadata } from "./site-seo";

describe("web app manifest", () => {
  const result = manifest();

  it("names the site and starts at the home page", () => {
    expect(result).toMatchObject({ name: "Lucas Abritta", short_name: "Lucas", start_url: "/" });
  });

  it("ships 192 and 512 PNG icons plus a maskable variant", () => {
    const sizes = (result.icons ?? []).map((icon) => icon.sizes);
    expect(sizes).toEqual(expect.arrayContaining(["192x192", "512x512"]));
    expect(result.icons?.some((icon) => icon.purpose === "maskable")).toBe(true);
  });

  it("points every icon at a file in public/", () => {
    for (const icon of result.icons ?? []) {
      expect(existsSync(path.join(process.cwd(), "public", icon.src)), icon.src).toBe(true);
    }
  });

  it("has an apple-touch-icon in app/", () => {
    expect(existsSync(path.join(process.cwd(), "app", "apple-icon.png"))).toBe(true);
  });

  it("links the apple-touch-icon from the root layout", () => {
    expect(buildRootMetadata().icons).toMatchObject({ apple: [{ url: "/apple-icon.png" }] });
  });
});
