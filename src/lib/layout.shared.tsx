import type { BaseLayoutProps, LinkItemType } from "fumadocs-ui/layouts/shared";
import { FileText, Globe } from "lucide-react";

import { DiscordIcon } from "@/components/brand-icons";
import { Wordmark } from "@/components/wordmark";
import { communityLinks } from "@/lib/shared";

/** The navigation bar links: the community links that are configured, then llms.txt. */
function navLinks(): LinkItemType[] {
  const links: LinkItemType[] = [];

  if (communityLinks.website) {
    links.push({
      type: "icon",
      label: "LibreOutbox website",
      text: "Website",
      icon: <Globe />,
      url: communityLinks.website,
      external: true,
    });
  }

  if (communityLinks.discord) {
    links.push({
      type: "icon",
      label: "Discord",
      text: "Discord",
      icon: <DiscordIcon />,
      url: communityLinks.discord,
      external: true,
    });
  }

  links.push({
    type: "icon",
    label: "llms.txt: these docs for AI tools",
    text: "llms.txt",
    icon: <FileText />,
    url: "/llms.txt",
    external: true,
  });

  return links;
}

/** Options shared by every layout: the logo, the community links and the llms.txt link. */
export function baseOptions(): BaseLayoutProps {
  return {
    nav: {
      title: <Wordmark />,
      url: "/",
    },
    githubUrl: communityLinks.github,
    links: navLinks(),
  };
}
