import { createOpenAPI } from "fumadocs-openapi/server";

/**
 * The LibreOutbox OpenAPI document (`npm run sync:openapi` refreshes it). Pages leave the document
 * out of their props and load it once per browser session from `/openapi.json` instead.
 */
export const openapi = createOpenAPI({
  input: { libreoutbox: "./openapi/libreoutbox.json" },
  includeDocument: false,
});
