"use client";

import type { Document } from "fumadocs-openapi";
import { createOpenAPIPage } from "fumadocs-openapi/ui";

/**
 * Renders a generated API page. The OpenAPI document is fetched once per browser session from the
 * static /openapi.json instead of being embedded in every page. The playground sends requests
 * straight from the browser to the server selected on the page.
 */
export const APIPage = createOpenAPIPage({
  async loadDocument() {
    if (typeof window === "undefined") {
      const { openapi } = await import("@/lib/openapi");

      return (await openapi.getSchema("libreoutbox")).bundled;
    }

    const response = await fetch("/openapi.json");

    return (await response.json()) as Document;
  },
});
