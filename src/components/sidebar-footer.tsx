import { Bot } from "lucide-react";
import type { ReactNode } from "react";

import { configuredCommunityLinks } from "@/components/community";

const linkClass =
  "inline-flex items-center gap-1.5 font-medium underline-offset-2 hover:text-fd-foreground hover:underline";

function FooterLink({ href, icon, children }: { href: string; icon: ReactNode; children: string }) {
  return (
    <a href={href} className={linkClass} rel="noreferrer noopener" target="_blank">
      {icon}
      {children}
    </a>
  );
}

/**
 * The bottom of the sidebar: the files for AI tools and the configured community links. Fumadocs
 * shows its sidebar footer only on small screens; global.css keeps it visible everywhere.
 */
export function SidebarFooter() {
  const links = configuredCommunityLinks();

  return (
    <div className="sidebar-links flex flex-col gap-2 py-1 text-xs text-fd-muted-foreground">
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <Bot className="size-3.5 shrink-0" aria-hidden="true" />
        <span>For AI tools:</span>
        <a href="/llms.txt" className={linkClass}>
          llms.txt
        </a>
        <span aria-hidden="true">·</span>
        <a href="/llms-full.txt" className={linkClass}>
          llms-full.txt
        </a>
      </div>
      {links.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 [&_svg]:size-3.5 [&_svg]:shrink-0">
          {links.map((link) => (
            <FooterLink key={link.key} href={link.href} icon={link.icon}>
              {link.title}
            </FooterLink>
          ))}
        </div>
      )}
    </div>
  );
}
