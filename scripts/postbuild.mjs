// Moves the Markdown of each page from /llms.mdx/<page>.md to /<page>.md, next to the page's HTML
// (/quickstart/ → /quickstart.md), and the llms-full.txt of each section to its folder
// (/self-hosting/llms-full.txt). A static export has no rewrites, so the build writes these files
// under /llms.mdx/ first. The dev server serves the same URLs through a rewrite (next.config.mjs).
import { cp, readdir, rm, stat } from "node:fs/promises";
import { join, relative } from "node:path";

const OUT = join(import.meta.dirname, "..", "out");
const SOURCE = join(OUT, "llms.mdx");

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const path = join(directory, entry.name);

      return entry.isDirectory() ? walk(path) : [path];
    }),
  );

  return nested.flat();
}

try {
  await stat(SOURCE);
} catch {
  console.error("postbuild: out/llms.mdx is missing; run `next build` first");
  process.exit(1);
}

const files = await walk(SOURCE);

for (const file of files) {
  await cp(file, join(OUT, relative(SOURCE, file)));
}

await rm(SOURCE, { recursive: true });

console.log(`postbuild: published ${files.length} Markdown and llms-full.txt files`);
