import { analytics } from "@/lib/analytics";
import { siteUrl } from "@/lib/shared";

/**
 * The Umami tracker, rendered only when analytics is configured (src/lib/analytics.ts). The script
 * is served by the analytics server and loaded with `defer`, and it records client-side navigation.
 * It sets no cookies and sends only from the site's own host name. URLs are recorded with their query
 * string (for campaign utm_* parameters) and fragment (for links to a section). It also reports each
 * page's Core Web Vitals (LCP, INP, CLS, FCP, TTFB) to the same endpoint.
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
      data-performance="true"
    />
  );
}
