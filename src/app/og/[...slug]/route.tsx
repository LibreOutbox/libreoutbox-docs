import { readFileSync } from "node:fs";
import { join } from "node:path";

import { generateOGImage } from "fumadocs-ui/og";
import { notFound } from "next/navigation";

import { appName, appTagline, getPageImage, homeImageUrl, siteName } from "@/lib/shared";
import { source } from "@/lib/source";

export const revalidate = false;

const mascot = `data:image/png;base64,${readFileSync(
  join(process.cwd(), "public/icons/icon-192.png"),
  "base64",
)}`;

interface RouteProps {
  params: Promise<{ slug: string[] }>;
}

/** The documentation home's image, `/og/image.png`: the only one without a page path in front. */
const homeSlug = homeImageUrl.split("/").slice(2);

function ogImage(title: string, description: string | undefined) {
  return generateOGImage({
    title,
    description,
    site: siteName,
    icon: (
      // eslint-disable-next-line @next/next/no-img-element -- The image is rendered by next/og.
      <img src={mascot} width={64} height={64} alt="" />
    ),
    primaryColor: "rgba(59, 91, 219, 0.35)",
    primaryTextColor: "rgb(129, 153, 255)",
  });
}

/**
 * The Open Graph image of a page (`/og/<page>/image.png`), or of the documentation home (`/og/image.png`),
 * rendered at build time.
 */
export async function GET(_request: Request, { params }: RouteProps) {
  const { slug } = await params;

  if (slug.join("/") === homeSlug.join("/")) {
    return ogImage(appName, appTagline);
  }

  const page = source.getPage(slug.slice(0, -1));

  if (!page) {
    notFound();
  }

  return ogImage(page.data.title ?? appName, page.data.description);
}

export function generateStaticParams() {
  return [
    { slug: homeSlug },
    ...source.getPages().map((page) => ({ slug: getPageImage(page).segments })),
  ];
}
