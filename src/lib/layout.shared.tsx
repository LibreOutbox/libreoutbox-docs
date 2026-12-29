import type { BaseLayoutProps } from "fumadocs-ui/layouts/shared";

import { DiscordIcon } from "@/components/brand-icons";
import { Wordmark } from "@/components/wordmark";
import { communityLinks } from "@/lib/shared";

/**
 * Options shared by every layout. The wordmark holds two links, so it replaces the title slot, which
 * is a single link by default. Discord is the only community link in the navigation bar; the others
 * and llms.txt live in the footers.
 */
export function baseOptions(): BaseLayoutProps {
  return {
    slots: { navTitle: Wordmark },
    links: communityLinks.discord
      ? [
          {
            type: "icon",
            label: "Discord",
            text: "Discord",
            icon: <DiscordIcon />,
            url: communityLinks.discord,
            external: true,
          },
        ]
      : [],
  };
}
