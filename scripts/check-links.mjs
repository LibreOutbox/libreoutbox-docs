// Checks every internal link of the static build in out/: each <a href> of every HTML page and each
// link in llms.txt must point to a file that exists, and a #fragment must match an id on the target
// page. Run it after `npm run build`. External links are not fetched.
import { readdir, readFile, stat } from "node:fs/promises";
import { join, relative, sep } from "node:path";

const OUT = join(import.meta.dirname, "..", "out");
const SITE_URL = (process.env.SITE_URL ?? "https://docs.libreoutbox.com").replace(/\/+$/, "");

async function walk(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const path = join(directory, entry.name);

      if (entry.isDirectory()) {
        return entry.name === "_next" ? [] : walk(path);
      }

      return [path];
    }),
  );

  return nested.flat();
}

/** The URL path of an output file (`out/quickstart/index.html` → `/quickstart/`). */
function urlOf(file) {
  const path = `/${relative(OUT, file).split(sep).join("/")}`;

  return path.endsWith("/index.html") ? path.slice(0, -"index.html".length) : path;
}

async function exists(path) {
  try {
    return (await stat(path)).isFile();
  } catch {
    return false;
  }
}

/** The output file a URL path resolves to, as a static host would serve it. */
async function fileFor(pathname) {
  const decoded = decodeURIComponent(pathname);
  const candidates = decoded.endsWith("/")
    ? [join(OUT, decoded, "index.html")]
    : [join(OUT, decoded), join(OUT, decoded, "index.html")];

  for (const candidate of candidates) {
    if (await exists(candidate)) {
      return candidate;
    }
  }

  return undefined;
}

function decodeEntities(value) {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&#x27;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
}

const files = await walk(OUT);
const htmlFiles = files.filter((file) => file.endsWith(".html"));
const idsByFile = new Map();
const problems = new Set();
let checked = 0;

for (const file of htmlFiles) {
  const html = await readFile(file, "utf8");
  idsByFile.set(
    file,
    new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((match) => decodeEntities(match[1]))),
  );
}

async function check(source, href) {
  if (!href || /^(mailto:|tel:|javascript:|data:)/i.test(href)) {
    return;
  }

  let target = href;

  if (target.startsWith(SITE_URL)) {
    target = target.slice(SITE_URL.length) || "/";
  }

  if (/^[a-z][a-z0-9+.-]*:/i.test(target) || target.startsWith("//")) {
    return;
  }

  const base = new URL(urlOf(source), "http://site");
  const url = new URL(target, base);

  if (url.pathname.startsWith("/_next/")) {
    return;
  }

  checked += 1;

  const file = await fileFor(url.pathname);

  if (!file) {
    problems.add(`${urlOf(source)}: broken link ${href}`);

    return;
  }

  const fragment = decodeURIComponent(url.hash.slice(1));

  if (fragment && file.endsWith(".html") && !idsByFile.get(file)?.has(fragment)) {
    problems.add(`${urlOf(source)}: missing anchor ${href}`);
  }
}

for (const file of htmlFiles) {
  if (file === join(OUT, "404.html") || file.includes(`${sep}_not-found${sep}`)) {
    continue;
  }

  const html = await readFile(file, "utf8");

  for (const match of html.matchAll(/<a\s[^>]*?href="([^"]*)"/g)) {
    await check(file, decodeEntities(match[1]));
  }
}

for (const name of ["llms.txt"]) {
  const file = join(OUT, name);
  const text = await readFile(file, "utf8");

  for (const match of text.matchAll(/\]\(([^)\s]+)\)/g)) {
    await check(file, match[1].replace(/\\([()])/g, "$1"));
  }
}

if (problems.size > 0) {
  console.error([...problems].sort().join("\n"));
  console.error(`\n${problems.size} broken links or anchors`);
  process.exit(1);
}

console.log(`Links: ${checked} internal links in ${htmlFiles.length} pages and llms.txt are valid`);
