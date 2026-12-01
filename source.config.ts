import { remarkMdxMermaid } from "fumadocs-core/mdx-plugins";
import { defineConfig } from "fumadocs-mdx/config";

// Global options of Fumadocs MDX. The docs collection itself is defined in src/lib/source.ts.
export default defineConfig({
  mdxOptions: {
    // ```mermaid code blocks render as diagrams (src/components/mermaid.tsx).
    remarkPlugins: [remarkMdxMermaid],
    rehypeCodeOptions: {
      themes: { light: "github-light", dark: "github-dark" },
    },
  },
});
