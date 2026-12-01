import { source } from "@/lib/source";

/**
 * Published pages that moved, by their old path (without slashes), to their new URL. Add an entry
 * whenever a released page moves: the build writes a small page at each old URL that sends readers
 * on, so links from the dashboard and elsewhere keep working. A redirect is skipped while a real
 * page exists at its old path or its target is missing, so stale entries never break the build.
 */
const moved: Record<string, string> = {};

function pageExists(url: string): boolean {
  const path = url.split("#")[0] ?? url;
  const slugs = path.split("/").filter(Boolean);

  return source.getPage(slugs) !== undefined;
}

/** The active redirects, as slugs and target URL. */
export function getRedirects(): { slugs: string[]; to: string }[] {
  return Object.entries(moved)
    .map(([from, to]) => ({ slugs: from.split("/"), to }))
    .filter(({ slugs, to }) => source.getPage(slugs) === undefined && pageExists(to));
}

/** The new URL of a moved page, if `slugs` is the old path of one. */
export function findRedirect(slugs: readonly string[]): string | undefined {
  const key = slugs.join("/");

  return getRedirects().find((redirect) => redirect.slugs.join("/") === key)?.to;
}
