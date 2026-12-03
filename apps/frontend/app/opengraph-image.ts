import { resumeData } from "@portfolio/resume-content";

import { OG_IMAGE_CONTENT_TYPE, OG_IMAGE_SIZE, renderOgImage } from "@/lib/seo/og-image";

export const alt = `${resumeData.name}, ${resumeData.role}`;
export const size = OG_IMAGE_SIZE;
export const contentType = OG_IMAGE_CONTENT_TYPE;

export default function OpenGraphImage() {
  return renderOgImage({
    eyebrow: resumeData.role,
    title: resumeData.name,
    subtitle:
      "Startup engineering, platform reliability, and hands-on delivery from seed to scale.",
    visual: { kind: "portrait", file: "headshot-lucas.png" },
  });
}
