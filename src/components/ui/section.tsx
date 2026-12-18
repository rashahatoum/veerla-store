import type { ComponentProps } from "react";
import { cx } from "@/lib/cx";
import { Container } from "./container";

/**
 * Background of a page band. Gradients are utilities in globals.css:
 * "rise" (Sand → Mist) and "fall" (Mist → Sand) are meant as a pair, one above
 * the other, so two bands read as one soft wave; "deep" is Slate → Navy and
 * sets on-brand text.
 */
export type SectionTone = "canvas" | "muted" | "surface" | "rise" | "fall" | "deep";

/** Vertical rhythm: "md" is the default home band; "sm" for compact bands; "none" to opt out. */
export type SectionSpacing = "sm" | "md" | "none";

const tones: Record<SectionTone, string> = {
  canvas: "bg-canvas",
  muted: "bg-surface-muted",
  surface: "bg-surface",
  rise: "bg-canvas bg-rise",
  fall: "bg-canvas bg-fall",
  deep: "bg-brand bg-deep text-on-brand",
};

const spacings: Record<SectionSpacing, string> = {
  sm: "py-48 md:py-64",
  md: "py-64 md:py-96",
  none: "",
};

type Props = ComponentProps<"section"> & {
  tone?: SectionTone;
  spacing?: SectionSpacing;
  /** Extra classes for the inner Container. */
  containerClassName?: string;
};

/**
 * A page band: background tone + vertical spacing + the shared Container.
 * Anchored bands get `scroll-mt-128` so the sticky header does not cover their title.
 */
export function Section({
  tone = "canvas",
  spacing = "md",
  className,
  containerClassName,
  children,
  ...props
}: Props) {
  return (
    <section {...props} className={cx(props.id && "scroll-mt-128", tones[tone], spacings[spacing], className)}>
      <Container className={containerClassName}>{children}</Container>
    </section>
  );
}
