import Image from "next/image";

import { manrope } from "@/lib/fonts";
import { appName } from "@/lib/shared";

type LogoProps = {
  className?: string;
  iconOnly?: boolean;
  size?: number;
};

/** The LibreOutbox mascot with an optional Manrope wordmark. */
export function Logo({ className, iconOnly = false, size = 28 }: LogoProps) {
  return (
    <span className={["inline-flex items-center gap-1.5", className].filter(Boolean).join(" ")}>
      <Image
        src="/icon.svg"
        alt={iconOnly ? appName : ""}
        width={size}
        height={size}
        loading="eager"
        className="shrink-0"
      />
      {iconOnly ? null : <span className={manrope.className}>{appName}</span>}
    </span>
  );
}
