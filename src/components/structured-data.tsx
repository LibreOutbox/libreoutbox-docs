import { getBreadcrumbItems } from "fumadocs-core/breadcrumb";

import { getSectionTitle, getSectionTree, sectionOf } from "@/lib/sections";
import {
  appDescription,
  appName,
  getPageImage,
  homeImageUrl,
  siteName,
  siteUrl,
} from "@/lib/shared";
import type { DocsPage } from "@/lib/source";

/** An absolute URL with a trailing slash, as the static export serves pages. */
function absolute(url: string): string {
  return `${siteUrl}${url.endsWith("/") ? url : `${url}/`}`;
}

/** The breadcrumb trail of a page: its section, the folders with an index page, then the page. */
function breadcrumbs(page: DocsPage): { name: string; url: string }[] {
  const section = sectionOf(page.slugs);
  const items = getBreadcrumbItems(page.url, getSectionTree(section), { includePage: true });
  const trail: { name: string; url: string }[] = [
    { name: getSectionTitle(section), url: section.url },
  ];

  for (const item of items) {
    if (typeof item.name === "string" && item.url && item.url !== section.url) {
      trail.push({ name: item.name, url: item.url });
    }
  }

  return trail;
}

/**
 * Schema.org data for search engines: the page as a TechArticle, and its breadcrumb trail. The values
 * come from frontmatter and the page tree, never from user input.
 */
export function StructuredData({ page }: { page: DocsPage }) {
  const url = absolute(page.url);
  const lastModified = page.type === "docs" ? page.data.lastModified : undefined;
  const data = [
    {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: page.data.title,
      description: page.data.description,
      url,
      image: `${siteUrl}${getPageImage(page).url}`,
      inLanguage: "en",
      ...(lastModified && { dateModified: lastModified.toISOString() }),
      isPartOf: { "@type": "WebSite", name: siteName, url: siteUrl },
      about: { "@type": "SoftwareApplication", name: appName, applicationCategory: "Email" },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbs(page).map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        item: absolute(item.url),
      })),
    },
  ];

  return <JsonLd data={data} />;
}

/**
 * Schema.org data for the documentation home: the site and the software it documents. Search runs in
 * a dialog that cannot be opened from a URL, so there is no SearchAction.
 */
export function HomeStructuredData() {
  const data = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: siteName,
    description: appDescription,
    url: absolute("/"),
    image: `${siteUrl}${homeImageUrl}`,
    inLanguage: "en",
    about: { "@type": "SoftwareApplication", name: appName, applicationCategory: "Email" },
  };

  return <JsonLd data={data} />;
}

function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify escapes quotes; "<" is escaped so the JSON can never close the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
