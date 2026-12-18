import type { ComponentProps } from "react";
import { cx } from "@/lib/cx";

/**
 * The one content width + side margins of the site (BRAND_GUIDELINES §8).
 * Change the page gutters here, nowhere else: 20px phones · 48px tablets · 80px desktop.
 * Use `containerClass` directly when the wrapper must be another element (nav, ul…).
 */
export const containerClass = "mx-auto w-full max-w-1440 px-20 md:px-48 xl:px-80";

export function Container({ className, ...props }: ComponentProps<"div">) {
  return <div {...props} className={cx(containerClass, className)} />;
}
