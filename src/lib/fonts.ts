import localFont from "next/font/local";

/**
 * Manrope Bold, the typeface of the LibreOutbox wordmark (latin subset, SIL OFL 1.1). Only the 700
 * weight is bundled: the wordmark and the labels set next to it use it, never body text.
 */
export const manrope = localFont({
  src: "../fonts/manrope/manrope-latin-700.woff2",
  weight: "700",
  display: "swap",
});
