import { Star } from "lucide-react";

import { GitHubIcon } from "@/components/brand-icons";
import { serverRepoName, serverRepoUrl } from "@/lib/shared";

/**
 * A link to the server repository, where readers can star the project, and an arrow that leads from
 * the text above to it. global.css animates them now and then. Without a configured GitHub link it
 * renders nothing.
 */
export function StarButton() {
  if (!serverRepoUrl) {
    return null;
  }

  return (
    <div className="not-prose relative w-fit">
      <a
        href={serverRepoUrl}
        rel="noreferrer noopener"
        target="_blank"
        aria-label={`Star ${serverRepoName} on GitHub`}
        className="star-button group flex h-9 items-stretch rounded-lg border bg-fd-card text-sm font-medium shadow-sm transition-colors outline-none hover:bg-fd-accent focus-visible:ring-2 focus-visible:ring-fd-ring focus-visible:ring-offset-2 focus-visible:ring-offset-fd-background [&_svg]:size-4"
      >
        <span className="flex items-center rounded-s-[7px] border-e bg-fd-muted px-2.5">
          <GitHubIcon />
        </span>
        <span className="flex items-center gap-1.5 px-3">
          <span className="star-button-star relative flex">
            <Star
              aria-hidden="true"
              className="text-fd-muted-foreground transition-colors group-hover:fill-(--star) group-hover:text-(--star)"
            />
          </span>
          {serverRepoName}
        </span>
      </a>
      <svg
        viewBox="0 0 36 46"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="star-arrow pointer-events-none absolute -top-5 left-full h-[46px] w-9"
      >
        <path pathLength="1" d="M30 4C37 20 28 37 6 38" />
        <path pathLength="1" d="M13 31L6 38L14 44" />
      </svg>
    </div>
  );
}
