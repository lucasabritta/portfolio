import { OG_IMAGE_CONTENT_TYPE, OG_IMAGE_SIZE, renderOgImage } from "@/lib/seo/og-image";

export const alt =
  "Projects by Lucas Abritta, featuring the Android game Echoes of the missing cat";
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

export default function OpenGraphImage() {
  return renderOgImage({
    eyebrow: "Projects",
    title: "Echoes of the missing cat",
    subtitle: "An Android game built solo with AI agents, plus curated GitHub repositories.",
    visual: { kind: "screenshot", file: "projects/echoes-phone-1.png", aspectRatio: 2400 / 1080 },
  });
}
