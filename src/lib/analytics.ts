// Optional, cookieless page-view analytics with a self-hosted Umami server. Off unless both variables
// are set when the site is built, so a fork or a local build sends nothing:
//
//   UMAMI_URL         the base URL of the Umami proxy: it serves the tracker script, and the
//                     tracker posts page views to `<UMAMI_URL>/api/send`
//   UMAMI_WEBSITE_ID  the website's ID in Umami (a UUID)
//
// Set them for production builds in .env.production, which git ignores and `next build` reads, or in
// the environment, which wins over the file.
//
// Read by src/components/analytics.tsx. scripts/postbuild.mjs then allows the tracker's origin in
// out/_headers, reading it from the built page.

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

export interface Analytics {
  /** The base URL of the Umami proxy, without a trailing slash: the tracker script's URL and the
   * tracker's host URL. */
  url: string;
  /** The website's ID in Umami. */
  websiteId: string;
}

function configured(): Analytics | undefined {
  const baseUrl = (process.env.UMAMI_URL ?? "").trim().replace(/\/+$/, "");
  const websiteId = (process.env.UMAMI_WEBSITE_ID ?? "").trim();

  if (baseUrl === "" && websiteId === "") {
    return undefined;
  }

  if (baseUrl === "" || websiteId === "") {
    throw new Error("Analytics: set both UMAMI_URL and UMAMI_WEBSITE_ID, or neither.");
  }

  const url = new URL(baseUrl);

  if (url.protocol !== "https:" && !LOCAL_HOSTS.has(url.hostname)) {
    throw new Error("Analytics: UMAMI_URL must use https.");
  }

  if (url.username !== "" || url.password !== "" || url.search !== "" || url.hash !== "") {
    throw new Error("Analytics: UMAMI_URL must have no credentials, query or fragment.");
  }

  if (!UUID.test(websiteId)) {
    throw new Error("Analytics: UMAMI_WEBSITE_ID must be a UUID.");
  }

  return { url: baseUrl, websiteId };
}

export const analytics = configured();
