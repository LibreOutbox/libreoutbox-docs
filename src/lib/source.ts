import { loader } from "fumadocs-core/source";
import { metaSchema, pageSchema } from "fumadocs-core/source/schema";
import { defineDocs } from "fumadocs-mdx/macro";
import { createElement } from "react";

import { TreeIcon } from "@/components/tree-icon";
import { isTreeIconName } from "@/lib/icons";
import { openapi } from "@/lib/openapi";

const docs = defineDocs({
  dir: "content/docs",
  docs: {
    schema: pageSchema,
    // The date of the last Git commit of each page, shown as "Last updated" and in the sitemap.
    lastModified: true,
    postprocess: {
      // The Markdown of each page, for llms.txt, the .md copies and the page actions.
      includeProcessedMarkdown: true,
    },
  },
  meta: {
    schema: metaSchema,
  },
});

/**
 * One generated page per OpenAPI tag (`/api-reference/contacts/`) with every operation of the tag.
 * A page per operation would multiply the number of pages, and the HTML each of them carries.
 */
const generatedApiReference = await openapi.staticSource({
  baseDir: "api-reference",
  per: "tag",
});

// content/docs/api-reference/meta.json orders the tag pages, so drop any generated meta file.
const apiReference = {
  ...generatedApiReference,
  files: generatedApiReference.files.filter((file) => !file.path.endsWith("meta.json")),
};

export const source = loader(
  {
    docs: docs.toFumadocsSource(),
    openapi: apiReference,
  },
  {
    baseUrl: "/",
    // Every page is served as <path>/index.html (`trailingSlash` in next.config.mjs).
    url: (slugs) => (slugs.length === 0 ? "/" : `/${slugs.join("/")}/`),
    plugins: [openapi.loaderPlugin()],
    // Lucide icons by name. An unknown name fails the build instead of rendering nothing.
    icon(name) {
      if (name === undefined) {
        return undefined;
      }

      if (!isTreeIconName(name)) {
        throw new Error(`Unknown page tree icon "${name}": add it to src/lib/icons.ts`);
      }

      return createElement(TreeIcon, { name });
    },
  },
);

export type DocsPage = (typeof source)["$inferPage"];
