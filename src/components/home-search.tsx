"use client";

import { useSearchContext } from "fumadocs-ui/contexts/search";
import { Search } from "lucide-react";

/**
 * The large search field of the documentation home. It is a button that opens the site's search
 * dialog, the same one as the navigation bar's search and the keyboard shortcut.
 */
export function HomeSearch() {
  const { setOpenSearch, hotKey } = useSearchContext();

  return (
    <button
      type="button"
      onClick={() => {
        setOpenSearch(true);
      }}
      aria-haspopup="dialog"
      aria-keyshortcuts="Meta+K Control+K"
      className="flex h-12 w-full items-center gap-3 rounded-xl border bg-fd-card px-4 text-start text-fd-muted-foreground shadow-sm transition-colors outline-none hover:bg-fd-accent hover:text-fd-accent-foreground focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:ring-offset-2 focus-visible:ring-offset-fd-background"
    >
      <Search className="size-4.5 shrink-0" aria-hidden="true" />
      <span className="flex-1 truncate">Search the docs…</span>
      <span aria-hidden="true" className="inline-flex shrink-0 gap-1 text-xs max-sm:hidden">
        {hotKey.map((key, index) => (
          <kbd
            key={index}
            className="inline-flex h-6 min-w-6 items-center justify-center rounded-md border bg-fd-background px-1.5 font-sans"
          >
            {key.display}
          </kbd>
        ))}
      </span>
    </button>
  );
}
