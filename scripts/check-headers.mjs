// Checks the static build in out/: the files every deploy needs exist, _headers sets the security
// headers on every path, and the CSP allows the analytics script when the pages load one. Run it
// after `npm run build`.
import { access, readFile } from "node:fs/promises";
import { join } from "node:path";

const OUT = join(import.meta.dirname, "..", "out");

const requiredFiles = [
  "index.html",
  "404.html",
  "_headers",
  "robots.txt",
  "sitemap.xml",
  "llms.txt",
  "llms-full.txt",
  "search.json",
  "openapi.json",
  "manifest.webmanifest",
  "favicon.ico",
  "icon.svg",
  "apple-icon.png",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png",
  "og/image.png",
  "licenses/manrope-OFL.txt",
];

const requiredHeaders = [
  "Content-Security-Policy",
  "Strict-Transport-Security",
  "X-Content-Type-Options",
  "X-Frame-Options",
  "Referrer-Policy",
  "Permissions-Policy",
  "Cross-Origin-Opener-Policy",
  "Cross-Origin-Resource-Policy",
];

const requiredDirectives = [
  "default-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'none'",
];

/** Returns the headers of the `/*` rule in a Cloudflare Pages _headers file. */
export function globalHeaders(text) {
  const headers = new Map();
  let inGlobalRule = false;

  for (const line of text.split("\n")) {
    if (line.trim() === "" || line.trimStart().startsWith("#")) {
      continue;
    }

    if (!/^\s/.test(line)) {
      inGlobalRule = line.trim() === "/*";

      continue;
    }

    if (inGlobalRule) {
      const separator = line.indexOf(":");

      if (separator > 0) {
        headers.set(line.slice(0, separator).trim(), line.slice(separator + 1).trim());
      }
    }
  }

  return headers;
}

async function main() {
  const problems = [];

  for (const file of requiredFiles) {
    try {
      await access(join(OUT, file));
    } catch {
      problems.push(`missing out/${file}`);
    }
  }

  const headers = globalHeaders(await readFile(join(OUT, "_headers"), "utf8").catch(() => ""));

  for (const name of requiredHeaders) {
    if (!headers.has(name)) {
      problems.push(`_headers: the /* rule does not set ${name}`);
    }
  }

  const csp = headers.get("Content-Security-Policy") ?? "";

  for (const directive of requiredDirectives) {
    if (!csp.includes(directive)) {
      problems.push(`_headers: the Content-Security-Policy lacks "${directive}"`);
    }
  }

  // The analytics script (src/components/analytics.tsx) is in the root layout, so every page has it.
  const home = await readFile(join(OUT, "index.html"), "utf8").catch(() => "");
  const tracker = /<script[^>]*\ssrc="(https?:[^"]+)"[^>]*\sdata-host-url="([^"]+)"/.exec(home);

  if (tracker?.[1] && tracker[2]) {
    const sources = (directive) =>
      (csp.match(new RegExp(`${directive}([^;]*)`))?.[1] ?? "").trim().split(/\s+/);
    const allows = (directive, url) => {
      const allowed = sources(directive);

      return allowed.includes(new URL(url).origin) || allowed.includes(new URL(url).protocol);
    };

    if (!allows("script-src", tracker[1])) {
      problems.push(`_headers: script-src does not allow ${new URL(tracker[1]).origin}`);
    }

    if (!allows("connect-src", tracker[2])) {
      problems.push(`_headers: connect-src does not allow ${new URL(tracker[2]).origin}`);
    }
  }

  if (problems.length > 0) {
    console.error(problems.join("\n"));
    process.exit(1);
  }

  console.log(
    `Headers: ${requiredFiles.length} required files present; the /* rule sets ${requiredHeaders.length} security headers`,
  );
}

if (import.meta.main) {
  await main();
}
