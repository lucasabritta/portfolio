import { readFile } from "node:fs/promises";
import path from "node:path";

import { ImageResponse } from "next/og";

import { resumeData } from "@portfolio/resume-content";

import { getSiteOrigin } from "@/lib/agent-surfaces/site-url";

/** Open Graph / Twitter card size recommended by both platforms. */
export const OG_IMAGE_SIZE = { width: 1200, height: 630 } as const;
export const OG_IMAGE_CONTENT_TYPE = "image/png";

/** Mirrors the site's dark theme tokens (`--color-neutral-950`, `--color-neutral-50`, `--color-blue-400`). */
const COLORS = {
  background: "#0a0a0a",
  foreground: "#fafafa",
  muted: "#a3a3a3",
  accent: "#60a5fa",
} as const;

const publicDir = path.join(process.cwd(), "public");

async function readPublicFile(relativePath: string): Promise<Buffer> {
  return readFile(path.join(publicDir, relativePath));
}

async function readPngDataUrl(relativePath: string): Promise<string> {
  const bytes = await readPublicFile(relativePath);
  return `data:image/png;base64,${bytes.toString("base64")}`;
}

type OgImageVisual =
  { kind: "portrait"; src: string } | { kind: "screenshot"; src: string; aspectRatio: number };

export type OgImageInput = {
  eyebrow: string;
  title: string;
  subtitle: string;
  /** PNG under `public/` (satori does not decode WebP/AVIF). */
  visual?:
    { kind: "portrait"; file: string } | { kind: "screenshot"; file: string; aspectRatio: number };
};

async function loadVisual(visual: OgImageInput["visual"]): Promise<OgImageVisual | undefined> {
  if (!visual) {
    return undefined;
  }
  const src = await readPngDataUrl(visual.file);
  return visual.kind === "portrait"
    ? { kind: "portrait", src }
    : { kind: "screenshot", src, aspectRatio: visual.aspectRatio };
}

function VisualBlock({ visual }: { visual: OgImageVisual }) {
  if (visual.kind === "portrait") {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- satori renders plain <img>
      <img
        src={visual.src}
        alt=""
        width={300}
        height={300}
        style={{
          borderRadius: 9999,
          objectFit: "cover",
          border: `6px solid ${COLORS.accent}`,
        }}
      />
    );
  }

  const width = 460;
  return (
    // eslint-disable-next-line @next/next/no-img-element -- satori renders plain <img>
    <img
      src={visual.src}
      alt=""
      width={width}
      height={Math.round(width / visual.aspectRatio)}
      style={{ borderRadius: 24, objectFit: "cover" }}
    />
  );
}

/** Renders a branded 1200×630 social card. Used by the `opengraph-image` route files. */
export async function renderOgImage({
  eyebrow,
  title,
  subtitle,
  visual,
}: OgImageInput): Promise<ImageResponse> {
  const [ralewayBold, ralewayRegular, loadedVisual] = await Promise.all([
    readPublicFile("cv-fonts/Raleway-Bold.ttf"),
    readPublicFile("cv-fonts/Raleway-Regular.ttf"),
    loadVisual(visual),
  ]);

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 56,
        padding: "72px 80px",
        background: COLORS.background,
        color: COLORS.foreground,
        fontFamily: "Raleway",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: 20 }}>
        <div
          style={{
            display: "flex",
            fontSize: 28,
            color: COLORS.accent,
            textTransform: "uppercase",
            letterSpacing: 2,
          }}
        >
          {eyebrow}
        </div>
        <div
          style={{
            display: "flex",
            fontFamily: "Raleway",
            fontSize: 72,
            lineHeight: 1.05,
          }}
        >
          {title}
        </div>
        <div style={{ display: "flex", fontSize: 32, color: COLORS.muted, lineHeight: 1.3 }}>
          {subtitle}
        </div>
        <div style={{ display: "flex", marginTop: 24, fontSize: 26, color: COLORS.muted }}>
          {`${resumeData.name} · ${new URL(getSiteOrigin()).host}`}
        </div>
      </div>
      {loadedVisual ? <VisualBlock visual={loadedVisual} /> : null}
    </div>,
    {
      ...OG_IMAGE_SIZE,
      fonts: [
        { name: "Raleway Bold", data: ralewayBold, weight: 700, style: "normal" },
        { name: "Raleway", data: ralewayRegular, weight: 400, style: "normal" },
      ],
    },
  );
}
