import { createMDX } from "fumadocs-mdx/next";

const withMDX = createMDX();
const isDev = process.env.NODE_ENV === "development";

/** @type {import('next').NextConfig} */
const config = {
  reactStrictMode: true,
  // A fully static site: `next build` writes plain files to out/ that any static host can serve.
  output: isDev ? undefined : "export",
  // Every page is written as <path>/index.html, so no host needs rewrite rules.
  trailingSlash: true,
  images: { unoptimized: true },
  // The build copies the Markdown of each page next to it (/quickstart.md). The dev server has no
  // build output, so it serves the same URLs from the /llms.mdx route instead.
  ...(isDev && {
    async rewrites() {
      return [{ source: "/:path*.md", destination: "/llms.mdx/:path*.md" }];
    },
  }),
};

export default withMDX(config);
