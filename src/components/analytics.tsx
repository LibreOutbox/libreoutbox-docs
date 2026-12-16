import { analytics } from "@/lib/analytics";
import { siteUrl } from "@/lib/shared";

/**
 * The Umami tracker, rendered only when analytics is configured (src/lib/analytics.ts). The script
 * is served by the analytics server and loaded with `defer`, and it records client-side navigation.
 * It sets no cookies, honours Do Not Track, sends only from the site's own host name and leaves out
 * URL fragments. Query strings are kept for campaign (utm_*) parameters.
 */
export function Analytics() {
  if (!analytics) {
    return null;
  }

  return (
    <script
      defer
      src={analytics.url}
      data-website-id={analytics.websiteId}
      data-host-url={analytics.url}
      data-domains={new URL(siteUrl).hostname}
      data-do-not-track="true"
      data-exclude-hash="true"
    />
  );
}
