import { OG_IMAGE_CONTENT_TYPE, OG_IMAGE_SIZE, renderOgImage } from "@/lib/seo/og-image";

export const alt = "How this portfolio is built: Next.js, Storybook, CI, Vercel, and Cloudflare";
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

export default function OpenGraphImage() {
  return renderOgImage({
    eyebrow: "Site architecture",
    title: "How this portfolio is built",
    subtitle:
      "Next.js App Router, a Storybook component library, GitHub Actions CI, Vercel, and Cloudflare.",
  });
}
