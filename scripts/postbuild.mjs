// Moves the Markdown of each page from /llms.mdx/<page>.md to /<page>.md, next to the page's HTML
// (/quickstart/ → /quickstart.md), and the llms-full.txt of each section to its folder
// (/self-hosting/llms-full.txt). A static export has no rewrites, so the build writes these files
// under /llms.mdx/ first. The dev server serves the same URLs through a rewrite (next.config.mjs).
// When analytics is configured, also adds its origin to script-src in out/_headers, so the browser
// may load the tracker (connect-src already allows HTTPS origins).
import { cp, readdir, readFile, rm, stat, writeFile } from "node:fs/promises";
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

// The analytics tracker (src/components/analytics.tsx) is in the root layout, so the home page has it
// when analytics is configured. Its origin is read from the built page, so _headers always matches it.
const home = await readFile(join(OUT, "index.html"), "utf8");
const tracker = /<script[^>]*\ssrc="(https?:[^"]+)"[^>]*\sdata-host-url="[^"]+"/.exec(home)?.[1];

if (tracker) {
  const origin = new URL(tracker).origin;
  const file = join(OUT, "_headers");
  const headers = await readFile(file, "utf8");
  const policy = /^(\s*Content-Security-Policy:)(.*)$/m;
  const directives = policy.exec(headers)?.[2]?.split(";") ?? [];
  const index = directives.findIndex(
    (directive) => directive.trim().split(/\s+/)[0] === "script-src",
  );

  if (index === -1) {
    console.error("postbuild: no script-src in the Content-Security-Policy of out/_headers");
    process.exit(1);
  }

  directives[index] = `${directives[index]} ${origin}`;
  await writeFile(
    file,
    headers.replace(policy, (_, header) => `${header}${directives.join(";")}`),
  );
  console.log(`postbuild: allowed the analytics origin ${origin} in script-src`);
}
