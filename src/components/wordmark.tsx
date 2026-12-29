"use client";

import Link from "next/link";

import { Logo } from "@/components/logo";
import { manrope } from "@/lib/fonts";
import { appName, communityLinks, siteName } from "@/lib/shared";

const partClass =
  "inline-flex h-9 items-center rounded-md transition-colors outline-none focus-visible:ring-2 focus-visible:ring-fd-ring";

/**
 * The navigation bar's title, two links that read as one name: the logo leads to the project website,
 * and the muted "Docs" label, behind a hairline, to the documentation home. Without a configured
 * website, both lead to the documentation home. It fills the title slot of the Fumadocs layouts,
 * which is a client component.
 */
export function Wordmark() {
  return (
    <span className="inline-flex shrink-0 items-center gap-2 text-[0.95rem] font-semibold tracking-tight">
      <a
        href={communityLinks.website ?? "/"}
        aria-label={communityLinks.website ? `${appName} website` : `${siteName} home`}
        className={`${partClass} hover:text-fd-primary`}
      >
        <Logo />
      </a>
      <span aria-hidden="true" className="h-4 w-px bg-fd-foreground/20" />
      <Link
        href="/"
        aria-label={`${siteName} home`}
        className={`${partClass} ${manrope.className} text-fd-muted-foreground hover:text-fd-foreground`}
      >
        Docs
      </Link>
    </span>
  );
}
