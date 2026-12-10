// Serves the static build in out/ on http://localhost:3000, like a plain static host would:
// directories answer with their index.html, missing files with 404.html. Every response carries the
// headers of the /* rule in out/_headers, so the preview enforces the production Content Security
// Policy. No dependencies.
import { createReadStream } from "node:fs";
import { readFile, stat } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize, sep } from "node:path";
import { globalHeaders } from "./check-headers.mjs";

const ROOT = join(import.meta.dirname, "..", "out");
const PORT = Number(process.env.PORT ?? 3000);
const HOST = process.env.HOST ?? "127.0.0.1";
const HEADERS = Object.fromEntries(
  globalHeaders(await readFile(join(ROOT, "_headers"), "utf8").catch(() => "")),
);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".webmanifest": "application/manifest+json; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

async function resolveFile(pathname) {
  const path = normalize(join(ROOT, decodeURIComponent(pathname)));

  if (path !== ROOT && !path.startsWith(ROOT + sep)) {
    return undefined;
  }

  try {
    const info = await stat(path);

    if (info.isFile()) {
      return path;
    }

    if (info.isDirectory()) {
      const index = join(path, "index.html");
      await stat(index);

      return index;
    }
  } catch {
    return undefined;
  }

  return undefined;
}

createServer(async (request, response) => {
  const { pathname } = new URL(request.url ?? "/", "http://localhost");

  // Like most static hosts, /page answers with a redirect to /page/ when that is a directory.
  if (!pathname.endsWith("/") && !extname(pathname)) {
    const directory = await resolveFile(`${pathname}/`);

    if (directory) {
      response.writeHead(308, { ...HEADERS, Location: `${pathname}/` }).end();

      return;
    }
  }

  const file = (await resolveFile(pathname)) ?? join(ROOT, "404.html");
  const status = file.endsWith(`${sep}404.html`) && pathname !== "/404.html" ? 404 : 200;

  response.writeHead(status, {
    ...HEADERS,
    "Content-Type": TYPES[extname(file)] ?? "application/octet-stream",
  });
  createReadStream(file).pipe(response);
}).listen(PORT, HOST, () => {
  console.log(`Serving out/ on http://${HOST}:${PORT}`);
});
