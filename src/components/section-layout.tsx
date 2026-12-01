import { DocsLayout } from "fumadocs-ui/layouts/notebook";
import type { ReactNode } from "react";

import { SidebarFooter } from "@/components/sidebar-footer";
import { baseOptions } from "@/lib/layout.shared";
import { getSection, getSectionTabs, getSectionTree, type SectionId } from "@/lib/sections";

/**
 * The notebook layout of one section: the sections are tabs in the navigation bar, and the sidebar
 * holds only the open section's page tree.
 */
export function SectionLayout({ id, children }: { id: SectionId; children: ReactNode }) {
  const { nav, ...base } = baseOptions();
  const section = getSection(id);

  return (
    <DocsLayout
      {...base}
      nav={{ ...nav, mode: "top" }}
      tabMode="navbar"
      tabs={getSectionTabs(section)}
      tree={getSectionTree(section)}
      sidebar={{ footer: <SidebarFooter /> }}
    >
      {children}
    </DocsLayout>
  );
}
