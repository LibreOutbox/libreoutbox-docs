import type { LayoutTab } from "fumadocs-ui/layouts/shared";
import type * as PageTree from "fumadocs-core/page-tree";
import { createElement } from "react";

import { TreeIcon } from "@/components/tree-icon";
import { apiTagIcons } from "@/lib/icons";
import { source } from "@/lib/source";

/**
 * The four sections of the site. Each is a root folder in content/docs and a tab in the navigation
 * bar. `prefix` is the first URL segment of its pages; Documentation pages have none.
 */
export const sections = [
  { id: "docs", folder: "(documentation)", prefix: undefined, url: "/introduction/" },
  { id: "guides", folder: "guides", prefix: "guides", url: "/guides/" },
  { id: "self-hosting", folder: "self-hosting", prefix: "self-hosting", url: "/self-hosting/" },
  { id: "api-reference", folder: "api-reference", prefix: "api-reference", url: "/api-reference/" },
] as const;

export type Section = (typeof sections)[number];
export type SectionId = Section["id"];

export function getSection(id: SectionId): Section {
  return sections.find((section) => section.id === id) ?? sections[0];
}

/** The section of a page, from the first segment of its URL. */
export function sectionOf(slugs: readonly string[]): Section {
  return sections.find((section) => section.prefix && section.prefix === slugs[0]) ?? sections[0];
}

function rootFolder(section: Section): PageTree.Folder {
  const folder = source
    .getPageTree()
    .children.find(
      (node): node is PageTree.Folder =>
        node.type === "folder" && node.root === true && node.$ref?.folder === section.folder,
    );

  if (!folder) {
    throw new Error(`content/docs has no root folder "${section.folder}"`);
  }

  return folder;
}

/**
 * The page tree without what the sidebar does not show: descriptions and internal references. Every
 * page sends its layout's tree to the browser, so each byte here counts once per page.
 */
function slim(node: PageTree.Node, section: Section): PageTree.Node {
  if (node.type === "separator") {
    return { $id: node.$id, type: "separator", name: node.name, icon: node.icon };
  }

  if (node.type === "page") {
    // Generated API pages have no frontmatter, so their icon comes from their OpenAPI tag.
    const icon =
      node.icon ??
      (section.id === "api-reference" && typeof node.name === "string"
        ? createElement(TreeIcon, { name: apiTagIcons[node.name] ?? "Braces" })
        : undefined);

    return { $id: node.$id, type: "page", name: node.name, url: node.url, icon };
  }

  return {
    $id: node.$id,
    type: "folder",
    name: node.name,
    icon: node.icon,
    defaultOpen: node.defaultOpen,
    collapsible: node.collapsible,
    index: node.index && (slim(node.index, section) as PageTree.Item),
    children: node.children.map((child) => slim(child, section)),
  };
}

/** The display name of a section, from its root folder's meta.json. */
export function getSectionTitle(section: Section): string {
  const { name } = rootFolder(section);

  return typeof name === "string" ? name : section.id;
}

/** The sidebar of a section: its root folder's content only. */
export function getSectionTree(section: Section): PageTree.Root {
  const folder = rootFolder(section);
  const children = folder.index ? [folder.index, ...folder.children] : folder.children;

  return {
    $id: `section:${section.id}`,
    name: folder.name,
    children: children.map((child) => slim(child, section)),
  };
}

/** The URLs of a section's pages, so its tab is highlighted on each of them. */
function sectionUrls(section: Section): Set<string> {
  return new Set(
    source
      .getPages()
      .filter((page) => sectionOf(page.slugs).id === section.id)
      .map((page) => page.url),
  );
}

/** The title, description and icon of a section, from its root folder's meta.json, and its URL. */
export function getSectionInfo(section: Section) {
  const folder = rootFolder(section);

  return {
    title: folder.name,
    description: folder.description,
    icon: folder.icon,
    url: section.url,
  };
}

/** The navigation bar tabs. Only the open section's tab needs the URLs of its pages. */
export function getSectionTabs(active: Section): LayoutTab[] {
  return sections.map((section) => {
    return {
      ...getSectionInfo(section),
      urls: section.id === active.id ? sectionUrls(section) : undefined,
    };
  });
}
