import { Logo } from "@/components/logo";
import { manrope } from "@/lib/fonts";

/**
 * The logo, the product name and a muted "Docs" label, shown in the navigation bar. The label is set
 * in the wordmark's Manrope, behind a hairline, so the two read as one name.
 */
export function Wordmark() {
  return (
    <span className="inline-flex items-center gap-2 text-[0.95rem] tracking-tight">
      <Logo />
      <span aria-hidden="true" className="h-4 w-px bg-fd-foreground/20" />
      <span className={`${manrope.className} text-fd-muted-foreground`}>Docs</span>
    </span>
  );
}
