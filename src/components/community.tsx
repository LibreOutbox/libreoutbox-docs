import { Card, Cards } from "fumadocs-ui/components/card";
import { Globe } from "lucide-react";
import type { ReactNode } from "react";

import { DiscordIcon, GitHubIcon } from "@/components/brand-icons";
import { type CommunityLink, communityLinks } from "@/lib/shared";

const details: Record<CommunityLink, { title: string; icon: ReactNode; text: string }> = {
  website: { title: "Website", icon: <Globe />, text: "News and an overview of LibreOutbox." },
  github: {
    title: "GitHub",
    icon: <GitHubIcon />,
    text: "Source code, issues, discussions and releases.",
  },
  discord: { title: "Discord", icon: <DiscordIcon />, text: "Chat with the community." },
};

/** The community links that are configured, in display order, with their title, icon and blurb. */
export function configuredCommunityLinks() {
  return (Object.keys(details) as CommunityLink[]).flatMap((key) => {
    const href = communityLinks[key];

    return href ? [{ key, href, ...details[key] }] : [];
  });
}

/** Cards for the configured community links. Links that are not configured are left out. */
export function CommunityLinks() {
  const links = configuredCommunityLinks();

  if (links.length === 0) {
    return null;
  }

  return (
    <Cards>
      {links.map((link) => (
        <Card key={link.key} icon={link.icon} title={link.title} href={link.href} external>
          {link.text}
        </Card>
      ))}
    </Cards>
  );
}

/** Pages of the server repository on GitHub that content links to by name. */
const githubPages = {
  repository: "/libreoutbox",
  discussions: "/libreoutbox/discussions",
  issues: "/libreoutbox/issues",
  security: "/libreoutbox/security",
} as const;

type GitHubPage = keyof typeof githubPages;

function isGitHubPage(to: string): to is GitHubPage {
  return Object.hasOwn(githubPages, to);
}

function urlOf(to: CommunityLink | GitHubPage, path: string): string | undefined {
  const base = isGitHubPage(to) ? communityLinks.github : communityLinks[to];

  return base && `${base}${isGitHubPage(to) ? githubPages[to] : ""}${path}`;
}

/**
 * An inline link to a community link or a named page of the server repository, optionally to a
 * path below it (`<CommunityLink to="issues">open an issue</CommunityLink>`). Without a configured
 * URL it renders its text only. Keep the whole element on one line inside its sentence: MDX turns
 * a tag that starts a line into a block of its own, which breaks the sentence apart.
 */
export function CommunityLink({
  to,
  path = "",
  children,
}: {
  to: CommunityLink | GitHubPage;
  path?: string;
  children: ReactNode;
}) {
  const url = urlOf(to, path);

  if (!url) {
    return <>{children}</>;
  }

  return (
    <a href={url} rel="noreferrer noopener" target="_blank">
      {children}
    </a>
  );
}
