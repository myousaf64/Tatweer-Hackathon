import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Static export for GitHub Pages. PAGES_BASE_PATH is set only in CI, so local dev stays on "/".
  output: "export",
  basePath: process.env.PAGES_BASE_PATH,
  images: { unoptimized: true },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
