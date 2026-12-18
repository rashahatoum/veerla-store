import Link from "next/link";
import type { ComponentProps } from "react";
import { cx } from "@/lib/cx";

/**
 * Round icon buttons.
 * - "plain": on the light header and light panels.
 * - "light": with a hairline edge, on tinted bands or over photos (carousel arrows).
 * - "on-brand": on Slate surfaces (footer).
 * - "danger": destructive actions (remove from bag) — red icon, red tint on hover.
 */
export type IconButtonTone = "plain" | "light" | "on-brand" | "danger";

const base =
  "relative inline-flex size-44 shrink-0 items-center justify-center rounded-full transition-[background-color,color,border-color] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2";

const tones: Record<IconButtonTone, string> = {
  plain: "text-ink hover:bg-brand-soft hover:text-brand focus-visible:outline-focus",
  light:
    "border border-line bg-surface text-ink hover:border-brand hover:text-brand focus-visible:outline-focus",
  "on-brand":
    "border border-on-brand/30 text-on-brand hover:border-on-brand hover:bg-on-brand/10 focus-visible:outline-on-brand",
  danger: "text-danger hover:bg-danger-soft active:bg-danger-soft focus-visible:outline-danger",
};

export function iconButtonClass(tone: IconButtonTone = "plain", className?: string) {
  return cx(base, tones[tone], className);
}

type LinkProps = ComponentProps<typeof Link> & {
  tone?: IconButtonTone;
  /** Accessible name — icon buttons have no visible text. */
  "aria-label": string;
};

export function IconLink({ tone, className, ...props }: LinkProps) {
  return <Link {...props} className={iconButtonClass(tone, className)} />;
}

type ButtonProps = ComponentProps<"button"> & {
  tone?: IconButtonTone;
  "aria-label": string;
};

export function IconButton({ tone, className, type = "button", ...props }: ButtonProps) {
  return <button {...props} type={type} className={iconButtonClass(tone, className)} />;
}
