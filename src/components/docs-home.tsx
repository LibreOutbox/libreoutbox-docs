import { Bot, HeartHandshake } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";

import { configuredCommunityLinks } from "@/components/community";
import { HomeSearch } from "@/components/home-search";
import { SectionCards } from "@/components/section-cards";
import { StarButton } from "@/components/star-button";
import { TreeIcon } from "@/components/tree-icon";
import { manrope } from "@/lib/fonts";
import { isTreeIconName } from "@/lib/icons";
import { appName, serverRepoUrl } from "@/lib/shared";
import { source } from "@/lib/source";

/** The pages most readers look for first, by slug. The build fails if one of them moves. */
const startHere: string[][] = [
  ["quickstart"],
  ["guides", "send-transactional-email"],
  ["guides", "set-up-a-provider"],
  ["guides", "template-language"],
  ["guides", "onboarding-sequence"],
  ["guides", "connect-ai-assistant"],
  ["self-hosting"],
  ["self-hosting", "production"],
];

function pageAt(slugs: string[]) {
  const page = source.getPage(slugs);

  if (!page) {
    throw new Error(`The documentation home links to a missing page: /${slugs.join("/")}/`);
  }

  return page;
}

const focusRing =
  "outline-none focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:ring-offset-2 focus-visible:ring-offset-fd-background";

const footerLink = `inline-flex items-center gap-1.5 rounded-md hover:text-fd-foreground [&_svg]:size-3.5 [&_svg]:shrink-0 ${focusRing}`;

function SectionHeading({ id, children }: { id: string; children: ReactNode }) {
  return (
    <h2 id={id} className="mb-4 text-sm font-medium text-fd-muted-foreground">
      {children}
    </h2>
  );
}

/**
 * The documentation home at `/`: what LibreOutbox is in one line, a large search field, the four
 * sections and the pages most readers start with. The product pitch lives on the website.
 */
export function DocsHome() {
  const introduction = pageAt(["introduction"]);

  return (
    <div className="mx-auto flex w-full max-w-(--fd-layout-width) flex-1 flex-col px-4 md:px-6">
      <section
        aria-labelledby="home-title"
        className="flex flex-col items-center pt-10 pb-12 text-center sm:pt-14 sm:pb-16"
      >
        <Image src="/icon.svg" alt="" width={56} height={56} preload className="size-14" />
        <h1
          id="home-title"
          className={`${manrope.className} mt-5 text-3xl tracking-tight text-balance sm:text-4xl`}
        >
          {appName} documentation
        </h1>
        <p className="mt-3 max-w-xl text-base text-balance text-fd-muted-foreground sm:text-lg">
          {introduction.data.description}
        </p>
        <div className="mt-8 w-full max-w-xl">
          <HomeSearch />
        </div>
        {serverRepoUrl && (
          <div className="mt-5 flex flex-col items-center gap-2.5">
            <p className="text-xs font-medium text-balance text-fd-muted-foreground">
              Help others find {appName} with a star on GitHub
            </p>
            <StarButton />
          </div>
        )}
      </section>

      <section aria-labelledby="home-sections">
        <SectionHeading id="home-sections">Browse by section</SectionHeading>
        <SectionCards className="sm:grid-cols-2 lg:grid-cols-4" />
      </section>

      <section aria-labelledby="home-start" className="mt-12 pb-12">
        <SectionHeading id="home-start">Start here</SectionHeading>
        <ul className="-mx-3 grid gap-x-6 gap-y-1 md:grid-cols-2">
          {startHere.map((slugs) => {
            const page = pageAt(slugs);

            return (
              <li key={page.url}>
                <Link
                  href={page.url}
                  className={`group flex h-full gap-3 rounded-lg p-3 transition-colors hover:bg-fd-accent/80 ${focusRing}`}
                >
                  <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md border bg-fd-muted text-fd-muted-foreground group-hover:text-fd-primary [&_svg]:size-4">
                    {page.data.icon && isTreeIconName(page.data.icon) && (
                      <TreeIcon name={page.data.icon} />
                    )}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-medium">{page.data.title}</span>
                    <span className="mt-0.5 line-clamp-2 block text-sm text-fd-muted-foreground">
                      {page.data.description}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <footer className="mt-auto flex flex-col gap-3 border-t py-6 text-sm text-fd-muted-foreground sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
        <nav aria-label="Community">
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2">
            {configuredCommunityLinks().map((link) => (
              <li key={link.key}>
                <a
                  href={link.href}
                  rel="noreferrer noopener"
                  target="_blank"
                  className={footerLink}
                >
                  {link.icon}
                  {link.title}
                </a>
              </li>
            ))}
            <li>
              <Link href="/community/" className={footerLink}>
                <HeartHandshake aria-hidden="true" />
                Community and support
              </Link>
            </li>
          </ul>
        </nav>
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <Bot className="size-3.5 shrink-0" aria-hidden="true" />
          <span>For AI tools:</span>
          <a href="/llms.txt" className={footerLink}>
            llms.txt
          </a>
          <span aria-hidden="true">·</span>
          <a href="/llms-full.txt" className={footerLink}>
            llms-full.txt
          </a>
        </p>
      </footer>
    </div>
  );
}
