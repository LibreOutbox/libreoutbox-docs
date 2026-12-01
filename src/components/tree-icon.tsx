"use client";

import { type TreeIconName, treeIcons } from "@/lib/icons";

/**
 * A page tree icon, rendered from its name. The page tree is sent to the browser with every page;
 * passing a name instead of a rendered SVG keeps that payload small.
 */
export function TreeIcon({ name }: { name: TreeIconName }) {
  const Icon = treeIcons[name];

  return <Icon aria-hidden="true" />;
}
