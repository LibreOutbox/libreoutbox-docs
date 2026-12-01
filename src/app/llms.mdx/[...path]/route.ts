import { docsLlms } from "@/lib/llms";

export const revalidate = false;
// Other paths are 404s, never cached responses.
export const dynamicParams = false;

interface RouteProps {
  params: Promise<{ path: string[] }>;
}

/**
 * The Markdown of each page (`/llms.mdx/quickstart.md`) and the llms-full.txt of each section. The
 * build moves these files to their public paths (`/quickstart.md`), see scripts/postbuild.mjs.
 */
export async function GET(_request: Request, { params }: RouteProps) {
  const { path } = await params;

  return (await docsLlms.serve(`/${path.join("/")}`)) ?? new Response(null, { status: 404 });
}

export async function generateStaticParams() {
  const params: { path: string[] }[] = [];

  for (const file of await docsLlms.files()) {
    // `/llms.txt` and `/llms-full.txt` have their own routes.
    if (!/^\/llms(-full)?\.txt$/.test(file)) {
      params.push({ path: decodeURI(file).slice(1).split("/") });
    }
  }

  return params;
}
