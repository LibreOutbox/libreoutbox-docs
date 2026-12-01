// Copies the LibreOutbox OpenAPI document into openapi/libreoutbox.json.
//
// The server's document has no `servers` entry, because every installation has its own origin. When
// the source has none, the copy gets placeholder servers so the generated request examples show a
// recognisable LibreOutbox URL instead of the plugin's generic default. The source is never modified.
//
//   npm run sync:openapi                         # ../libreoutbox-web/openapi/libreoutbox-api.json
//   npm run sync:openapi -- ../path/to/spec.json # a local file
//   npm run sync:openapi -- https://host/spec    # a URL (for example a server's /internal/openapi)
//   OPENAPI_SOURCE=<path-or-url> npm run sync:openapi
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const DEFAULT_SOURCE = "../libreoutbox-web/openapi/libreoutbox-api.json";
const TARGET = resolve(import.meta.dirname, "..", "openapi", "libreoutbox.json");
const MAX_BYTES = 20 * 1024 * 1024;

const source = process.argv[2] || process.env.OPENAPI_SOURCE || DEFAULT_SOURCE;

async function load(location) {
  if (/^https?:\/\//i.test(location)) {
    const response = await fetch(location, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(30_000),
    });

    if (!response.ok) {
      throw new Error(`GET ${location} answered ${response.status}`);
    }

    return response.text();
  }

  return readFile(resolve(process.cwd(), location), "utf8");
}

const text = await load(source);

if (text.length > MAX_BYTES) {
  throw new Error(`The document is larger than ${MAX_BYTES} bytes`);
}

const document = JSON.parse(text);

if (typeof document.openapi !== "string" || typeof document.paths !== "object") {
  throw new Error("The source is not an OpenAPI 3 document (missing openapi or paths)");
}

const PLACEHOLDER_SERVERS = [
  {
    url: "https://api.example.com",
    description: "Your LibreOutbox server: replace with the public URL of your installation",
  },
  {
    url: "http://localhost:8080",
    description: "A local LibreOutbox server started for development",
  },
];

if (!Array.isArray(document.servers) || document.servers.length === 0) {
  document.servers = PLACEHOLDER_SERVERS;
}

await writeFile(TARGET, `${JSON.stringify(document, null, 2)}\n`);

const operations = Object.values(document.paths).reduce(
  (count, item) => count + Object.keys(item).filter((key) => key !== "parameters").length,
  0,
);

console.log(`Synced ${operations} operations from ${source} to openapi/libreoutbox.json`);
