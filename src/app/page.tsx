import { HomeLayout } from "fumadocs-ui/layouts/home";
import type { LinkItemType } from "fumadocs-ui/layouts/shared";
import type { Metadata } from "next";

import { DocsHome } from "@/components/docs-home";
import { HomeStructuredData } from "@/components/structured-data";
import { baseOptions } from "@/lib/layout.shared";
import { getSectionInfo, sections } from "@/lib/sections";
import { appDescription, homeImageUrl, siteName } from "@/lib/shared";

const image = { url: homeImageUrl, width: 1200, height: 630, alt: siteName };

export const metadata: Metadata = {
  title: { absolute: siteName },
  description: appDescription,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    title: siteName,
    description: appDescription,
    images: image,
  },
  twitter: {
    card: "summary_large_image",
    title: siteName,
    description: appDescription,
    images: image,
  },
};

/** The sections as navigation bar links, as the section pages show them as tabs. */
function sectionLinks(): LinkItemType[] {
  return sections.map((section) => {
    const { title, icon, url } = getSectionInfo(section);

    return { text: title, icon, url, active: "none" };
  });
}

/** The documentation home: search, the four sections and the pages to start with. */
export default function Home() {
  const base = baseOptions();

  return (
    <HomeLayout
      {...base}
      links={[...sectionLinks(), ...(base.links ?? [])]}
      // As wide as the section pages (--fd-layout-width in global.css, which this layout overrides),
      // with their navigation bar's padding. docs-home.tsx uses the same width and padding.
      className="[--fd-layout-width:1440px] md:[&_#nd-nav_.h-14]:px-6"
    >
      <HomeStructuredData />
      <DocsHome />
    </HomeLayout>
  );
}
