import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  transpilePackages: ["@portfolio/resume-content", "@portfolio/storybook"],
  outputFileTracingRoot: path.join(__dirname, "../.."),
  skipTrailingSlashRedirect: true,
  async headers() {
    return [
      {
        // Static Storybook build: reachable via links, but kept out of search indexes.
        source: "/storybook/:path*",
        headers: [{ key: "X-Robots-Tag", value: "noindex" }],
      },
    ];
  },
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/storybook", destination: "/storybook/index.html" },
        { source: "/storybook/", destination: "/storybook/index.html" },
      ],
    };
  },
};

export default nextConfig;
