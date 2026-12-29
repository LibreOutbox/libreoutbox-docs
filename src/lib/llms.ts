import { llms } from "fumadocs-core/source";

import {
  appDescription,
  appName,
  communityLinks,
  type CommunityLink,
  serverRepoName,
  serverRepoUrl,
  siteUrl,
} from "@/lib/shared";
import { source, type DocsPage } from "@/lib/source";

const METHODS = ["get", "put", "post", "delete", "patch", "head", "options", "trace"] as const;

/** A short Markdown summary of the operations of a generated API page. */
function renderOperations(page: Extract<DocsPage, { type: "openapi" }>): string {
  const { bundled } = page.data.getSchema();
  const props = page.data.getOpenAPIPageProps();
  const lines: string[] = [];

  for (const { path, method } of props.operations ?? []) {
    const verb = METHODS.find((candidate) => candidate === method);
    const operation = verb ? bundled.paths?.[path]?.[verb] : undefined;

    lines.push(`\`${method.toUpperCase()} ${path}\``, "");

    if (operation?.description) {
      lines.push(operation.description, "");
    }

    // Inline parameters only; the document defines none through `$ref`.
    const parameters = (operation?.parameters ?? []).flatMap((item) =>
      "$ref" in item ? [] : [item],
    );

    if (parameters.length > 0) {
      lines.push("Parameters:", "");

      for (const parameter of parameters) {
        const required = parameter.required ? ", required" : "";
        const description = parameter.description ? `: ${parameter.description}` : "";

        lines.push(`- \`${parameter.name}\` (${parameter.in}${required})${description}`);
      }

      lines.push("");
    }

    const responses = Object.entries(operation?.responses ?? {});

    if (responses.length > 0) {
      lines.push("Responses:", "");

      for (const [status, response] of responses) {
        const description =
          typeof response === "object" && "description" in response ? response.description : "";

        lines.push(`- \`${status}\`: ${description ?? ""}`);
      }

      lines.push("");
    }
  }

  lines.push(`Request and response schemas: ${siteUrl}/openapi.json`);

  return lines.join("\n");
}

const communityTitles: Record<CommunityLink, string> = {
  website: "Website",
  github: "GitHub",
  discord: "Discord",
};

function isCommunityLink(name: string): name is CommunityLink {
  return Object.hasOwn(communityTitles, name);
}

/**
 * Replaces the community link components, which read the build's configuration, with plain Markdown
 * links (or plain text when a link is not configured).
 */
function renderCommunityLinks(markdown: string): string {
  const list = (Object.keys(communityTitles) as CommunityLink[])
    .flatMap((key) => {
      const url = communityLinks[key];

      return url ? [`- [${communityTitles[key]}](${url})`] : [];
    })
    .join("\n");

  const star = serverRepoUrl ? `[Star ${serverRepoName} on GitHub](${serverRepoUrl})` : "";

  return (
    markdown
      .replace(/<CommunityLinks\s*\/>/g, list)
      .replace(/<StarButton\s*\/>/g, star)
      // The Markdown serializer puts inline JSX on lines of its own: join the link back into its
      // sentence, keeping any punctuation that follows it.
      .replace(
        /\s*<CommunityLink\s+to="(\w+)"(?:\s+path="([^"]*)")?\s*>\s*([\s\S]*?)\s*<\/CommunityLink>(\s*)([.,;:!?)]?)/g,
        (
          _match,
          to: string,
          path: string | undefined,
          text: string,
          space: string,
          mark: string,
        ) => {
          const url = isCommunityLink(to) ? communityLinks[to] : undefined;
          const link = url ? `[${text}](${url}${path ?? ""})` : text;

          return ` ${link}${mark || (space ? " " : "")}`;
        },
      )
  );
}

async function renderPage(page: DocsPage): Promise<string> {
  const header = `# ${page.data.title} (${siteUrl}${page.url})`;

  if (page.type === "openapi") {
    return `${header}\n\n${renderOperations(page)}`;
  }

  return `${header}\n\n${renderCommunityLinks(await page.data.getText("processed"))}`;
}

/** llms.txt, llms-full.txt, the Markdown of each page and the llms-full.txt of each section. */
/** A node of the page tree, or its root (whose `type` is "root" or absent). */
type TreeItem = Parameters<NonNullable<Parameters<typeof llms>[1]>["renderName"] & {}>[0];

/**
 * The project's name at the top of llms.txt (the root would otherwise be called "Docs"); every other
 * name is the page's or folder's title, as Fumadocs does by default.
 */
function renderName(item: TreeItem): string {
  if (isRoot(item)) {
    return appName;
  }

  if (item.type === "page") {
    return source.getNodePage(item)?.data.title ?? nodeText(item.name);
  }

  if (item.type === "folder") {
    return source.getNodeMeta(item)?.data.title ?? nodeText(item.name);
  }

  return nodeText(item.name);
}

/** The project's summary for llms.txt; every other description is the page's or folder's. */
function renderDescription(item: TreeItem): string {
  if (isRoot(item)) {
    return appDescription;
  }

  if (item.type === "page") {
    return source.getNodePage(item)?.data.description ?? nodeText(item.description);
  }

  if (item.type === "folder") {
    return source.getNodeMeta(item)?.data.description ?? nodeText(item.description);
  }

  return "";
}

function isRoot(item: TreeItem): boolean {
  return !("type" in item) || item.type === undefined || item.type === "root";
}

function nodeText(value: unknown): string {
  return typeof value === "string" ? value : "";
}

export const docsLlms = llms(source, {
  renderPage,
  renderName,
  renderDescription,
  // Guides, Self-hosting and API Reference get their own llms-full.txt. The product docs live at
  // the root of the site, so their pages are only in the global llms-full.txt.
  section: (folder) => folder.root === true && folder.$ref?.folder !== "(documentation)",
  // Absolute links, so the file works when it is copied into an assistant.
  renderUrl: (item) => (item.url.startsWith("/") ? `${siteUrl}${item.url}` : item.url),
});
