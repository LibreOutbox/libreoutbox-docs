import { HomeLayout } from "fumadocs-ui/layouts/home";
import type { Metadata } from "next";

import { SectionCards } from "@/components/section-cards";
import { baseOptions } from "@/lib/layout.shared";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

/**
 * The 404 page. Next.js embeds it in every page as the not-found boundary, so it has no sidebar and
 * no page tree.
 */
export default function NotFound() {
  return (
    <HomeLayout {...baseOptions()}>
      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-16 md:py-24">
        <p className="text-sm font-semibold text-fd-primary">404</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight">Page not found</h1>
        <p className="mt-4 text-fd-muted-foreground">
          The page you are looking for does not exist or has moved. Search with <kbd>Ctrl</kbd>{" "}
          <kbd>K</kbd> (<kbd>⌘</kbd> <kbd>K</kbd> on a Mac), or start from one of these sections.
        </p>
        <SectionCards className="mt-8" />
      </main>
    </HomeLayout>
  );
}
