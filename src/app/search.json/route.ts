import { createFromSource } from "fumadocs-core/search/server";

import { sectionOf } from "@/lib/sections";
import { source } from "@/lib/source";

export const revalidate = false;

/** The search index, exported as a static file and searched in the browser. */
export const { staticGET: GET } = createFromSource(source, {
  language: "english",
  buildIndex(page) {
    return {
      id: page.url,
      url: page.url,
      title: page.data.title ?? "",
      description: page.data.description,
      structuredData: page.data.structuredData,
      tag: sectionOf(page.slugs).id,
    };
  },
});
