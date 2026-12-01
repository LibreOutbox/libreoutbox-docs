import { openapi } from "@/lib/openapi";

export const revalidate = false;

/** The OpenAPI document, for the API pages and for anyone who wants to generate a client. */
export async function GET() {
  const { bundled } = await openapi.getSchema("libreoutbox");

  return Response.json(bundled);
}
