/** Site-wide constants shared by the layouts, routes and metadata. */
export const appName = "LibreOutbox";

export const siteName = `${appName} Docs`;

export const appDescription =
  "Documentation for LibreOutbox, the free and open-source email delivery platform you can self-host.";

/** The public origin of the site. Set SITE_URL when you build for production. */
export const siteUrl = (process.env.SITE_URL ?? "https://docs.libreoutbox.com").replace(/\/+$/, "");

/** The short pitch on the Open Graph image of the documentation home (`/`). */
export const appTagline =
  "A fully-featured, free and open-source email delivery platform that you can self-host.";

/** The Open Graph image of the documentation home (`/`), rendered by the same route as the pages' images. */
export const homeImageUrl = "/og/image.png";

/** A configured URL, or `undefined` when the variable is set to an empty value (the link is hidden). */
function configuredUrl(value: string | undefined, fallback: string): string | undefined {
  const url = (value ?? fallback).trim().replace(/\/+$/, "");

  return url === "" ? undefined : url;
}

/**
 * The community links shown in the footers (home and sidebar) and on some pages; Discord is in the
 * navigation bar too. Each can be overridden when the site is built; an empty value hides the link
 * everywhere.
 */
export const communityLinks = {
  website: configuredUrl(process.env.NEXT_PUBLIC_WEBSITE_URL, "https://libreoutbox.com"),
  github: configuredUrl(process.env.NEXT_PUBLIC_GITHUB_URL, "https://github.com/LibreOutbox"),
  discord: configuredUrl(process.env.NEXT_PUBLIC_DISCORD_URL, "https://discord.gg/GAKrpYvFgD"),
} as const;

/** The server repository, where readers can star the project (an organisation cannot be starred). */
export const serverRepoUrl = communityLinks.github && `${communityLinks.github}/libreoutbox`;

/** The server repository as GitHub names it, `owner/repository`. */
export const serverRepoName = serverRepoUrl?.split("/").slice(-2).join("/");

export type CommunityLink = keyof typeof communityLinks;

/** The repository that holds these pages, for the "Edit on GitHub" links. */
export const gitConfig = {
  repo: "libreoutbox-docs",
  branch: "main",
  contentDir: "content/docs",
};

/** Where the generated Open Graph image of a page lives. */
export function getPageImage(page: { slugs: string[] }) {
  const segments = [...page.slugs, "image.png"];

  return { segments, url: `/og/${segments.join("/")}` };
}

/** The Markdown copy of a page, written next to it by the build (`/quickstart/` → `/quickstart.md`). */
export function getPageMarkdownUrl(page: { url: string }) {
  return `${page.url.replace(/\/+$/, "")}.md`;
}

/**
 * The source of a page on GitHub, in the docs repository of the configured GitHub organisation.
 * `undefined` when the GitHub link is hidden.
 */
export function getPageEditUrl(path: string) {
  if (!communityLinks.github) {
    return undefined;
  }

  const { repo, branch, contentDir } = gitConfig;

  return `${communityLinks.github}/${repo}/blob/${branch}/${contentDir}/${encodeURI(path)}`;
}
