import { createRelativeLink } from "fumadocs-ui/mdx";
import {
  DocsBody,
  DocsDescription,
  DocsPage,
  DocsTitle,
  EditOnGitHub,
  MarkdownCopyButton,
  PageLastUpdate,
  ViewOptionsPopover,
} from "fumadocs-ui/layouts/notebook/page";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { APIPage } from "@/components/api-page";
import { getMDXComponents } from "@/components/mdx";
import { StructuredData } from "@/components/structured-data";
import { findRedirect, getRedirects } from "@/lib/redirects";
import { getSection, sectionOf, type SectionId } from "@/lib/sections";
import { getPageEditUrl, getPageImage, getPageMarkdownUrl, siteName, siteUrl } from "@/lib/shared";
import { type DocsPage as SourcePage, source } from "@/lib/source";

interface RouteProps {
  params: Promise<{ slug?: string[] }>;
}

/** The page actions under the title: copy the Markdown, or open it elsewhere. */
function PageActions({ page }: { page: SourcePage }) {
  const markdownUrl = getPageMarkdownUrl(page);

  return (
    <div className="flex flex-row items-center gap-2 border-b pb-6">
      <MarkdownCopyButton markdownUrl={markdownUrl} />
      <ViewOptionsPopover
        markdownUrl={markdownUrl}
        githubUrl={page.type === "docs" ? getPageEditUrl(page.path) : undefined}
        pageUrl={`${siteUrl}${page.url}`}
      />
    </div>
  );
}

function ContentPage({ page }: { page: SourcePage }) {
  if (page.type === "openapi") {
    return (
      <DocsPage full toc={page.data.toc}>
        <DocsTitle>{page.data.title}</DocsTitle>
        <DocsDescription className="mb-0">{page.data.description}</DocsDescription>
        <PageActions page={page} />
        <DocsBody>
          <APIPage {...page.data.getOpenAPIPageProps()} />
        </DocsBody>
      </DocsPage>
    );
  }

  const MDX = page.data.body;
  const editUrl = getPageEditUrl(page.path);
  const { lastModified } = page.data;

  return (
    <DocsPage toc={page.data.toc} full={page.data.full} tableOfContent={{ style: "clerk" }}>
      <DocsTitle>{page.data.title}</DocsTitle>
      <DocsDescription className="mb-0">{page.data.description}</DocsDescription>
      <PageActions page={page} />
      <DocsBody>
        <MDX components={getMDXComponents({ a: createRelativeLink(source, page) })} />
      </DocsBody>
      {(editUrl ?? lastModified) && (
        <div className="mt-4 flex flex-row flex-wrap items-center justify-between gap-4 text-sm">
          {editUrl && <EditOnGitHub href={editUrl} />}
          {lastModified && <PageLastUpdate date={lastModified} />}
        </div>
      )}
    </DocsPage>
  );
}

/** A page that moved: a static export cannot answer with a redirect, so it uses a meta refresh. */
function MovedPage({ to }: { to: string }) {
  return (
    <DocsPage footer={{ enabled: false }} breadcrumb={{ enabled: false }} toc={[]}>
      <meta httpEquiv="refresh" content={`0; url=${to}`} />
      <DocsTitle>This page has moved</DocsTitle>
      <DocsBody>
        <p>
          Continue to <a href={to}>{to}</a>.
        </p>
      </DocsBody>
    </DocsPage>
  );
}

/**
 * The page route of one section: its pages, its moved pages and their metadata. Each section has its
 * own route and layout (`src/app/<section>/`), so a page only carries its own section's page tree.
 */
export function sectionRoute(id: SectionId) {
  const section = getSection(id);
  const prefix = section.prefix ? [section.prefix] : [];

  function slugsOf(params: { slug?: string[] }): string[] {
    return [...prefix, ...(params.slug ?? [])].map((segment) => decodeURIComponent(segment));
  }

  function toParams(slugs: string[]): { slug: string[] } {
    return { slug: slugs.slice(prefix.length) };
  }

  async function Page({ params }: RouteProps) {
    const slugs = slugsOf(await params);
    const page = source.getPage(slugs);

    if (page) {
      return (
        <>
          <StructuredData page={page} />
          <ContentPage page={page} />
        </>
      );
    }

    const moved = findRedirect(slugs);

    if (moved) {
      return <MovedPage to={moved} />;
    }

    notFound();
  }

  function generateStaticParams() {
    const pages = source
      .getPages()
      .map((page) => page.slugs)
      .filter((slugs) => slugs.length > 0 && sectionOf(slugs).id === id);
    const redirects = getRedirects()
      .map((redirect) => redirect.slugs)
      .filter((slugs) => sectionOf(slugs).id === id);

    return [...pages, ...redirects].map(toParams);
  }

  async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
    const slugs = slugsOf(await params);
    const page = source.getPage(slugs);

    if (!page) {
      const moved = findRedirect(slugs);

      if (moved) {
        return {
          title: "This page has moved",
          robots: { index: false, follow: true },
          alternates: { canonical: moved.split("#")[0] },
        };
      }

      notFound();
    }

    const image = { url: getPageImage(page).url, width: 1200, height: 630, alt: page.data.title };
    const lastModified = page.type === "docs" ? page.data.lastModified : undefined;

    return {
      title: page.data.title,
      description: page.data.description,
      alternates: {
        canonical: page.url,
        types: { "text/markdown": getPageMarkdownUrl(page) },
      },
      openGraph: {
        type: "article",
        title: page.data.title,
        description: page.data.description,
        url: page.url,
        siteName,
        locale: "en",
        images: image,
        ...(lastModified && { modifiedTime: lastModified.toISOString() }),
      },
      twitter: {
        card: "summary_large_image",
        title: page.data.title,
        description: page.data.description,
        images: image,
      },
    };
  }

  return { Page, generateStaticParams, generateMetadata };
}
