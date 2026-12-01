import type { MetadataRoute } from "next";

import { siteUrl } from "@/lib/shared";
import { source } from "@/lib/source";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = source.getPages().map((page) => {
    const lastModified = page.type === "docs" ? page.data.lastModified : undefined;

    // The canonical URLs end with a slash (`trailingSlash` in next.config.mjs).
    const path = page.url.endsWith("/") ? page.url : `${page.url}/`;

    return { url: `${siteUrl}${path}`, lastModified };
  });

  // The documentation home comes first; it is not a content page, so it has no Git date of its own.
  return [{ url: `${siteUrl}/` }, ...pages];
}
