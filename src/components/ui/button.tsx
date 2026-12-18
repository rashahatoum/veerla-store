import Link from "next/link";
import type { ComponentProps } from "react";
import { cx } from "@/lib/cx";

export type ButtonVariant =
  | "primary" // main call to action: Slate Blue
  | "outline" // secondary on light backgrounds
  | "outline-light" // secondary on Slate / dark photography
  | "light"; // main call to action on Slate / dark photography

export type ButtonSize = "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-10 rounded-btn font-medium whitespace-nowrap transition-[background-color,color,border-color,box-shadow] duration-300 focus-visible:outline-2 focus-visible:outline-offset-3 disabled:pointer-events-none disabled:border-disabled disabled:bg-disabled disabled:text-on-disabled";

const variants: Record<ButtonVariant, string> = {
  primary:
    "bg-brand text-on-brand hover:bg-brand-hover active:bg-brand-active focus-visible:outline-focus",
  outline:
    "border border-line-strong bg-surface text-ink hover:border-brand hover:text-brand active:bg-brand-soft focus-visible:outline-focus",
  "outline-light":
    "border border-on-brand/60 text-on-brand hover:border-on-brand hover:bg-on-brand/10 active:bg-on-brand/15 focus-visible:outline-on-brand",
  light:
    "bg-surface text-brand hover:bg-canvas active:bg-brand-soft focus-visible:outline-on-brand",
};

const sizes: Record<ButtonSize, string> = {
  md: "min-h-44 px-22 text-sm",
  lg: "min-h-52 px-32 text-base",
};

/** Class string for anything that should look like a button. */
export function buttonClass({
  variant = "primary",
  size = "md",
  className,
}: { variant?: ButtonVariant; size?: ButtonSize; className?: string } = {}) {
  return cx(base, variants[variant], sizes[size], className);
}

type LinkProps = ComponentProps<typeof Link> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function ButtonLink({ variant, size, className, ...props }: LinkProps) {
  return <Link {...props} className={buttonClass({ variant, size, className })} />;
}

type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

export function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button {...props} type={type} className={buttonClass({ variant, size, className })} />
  );
}

/** Arrow that points "forward" in both RTL and LTR. */
export function ForwardArrow() {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="ltr:-scale-x-100"
    >
      <path d="M19 12H5M11 6l-6 6 6 6" />
    </svg>
  );
}
