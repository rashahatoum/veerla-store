import type { ComponentProps } from "react";
import { cx } from "@/lib/cx";
import { Container } from "./container";
import { FabricBackdrop } from "./fabric-backdrop";

/**
 * Background of a page band. Gradients are utilities in globals.css:
 * "rise" (Sand → Mist) and "fall" (Mist → Sand) are meant as a pair, one above
 * the other, so two bands read as one soft wave; "deep" is Slate → Navy and
 * sets on-brand text; "fabric" is the hero fabric under a Slate veil (dark bands).
 */
export type SectionTone = "canvas" | "muted" | "surface" | "rise" | "fall" | "deep" | "fabric";

/**
 * Vertical rhythm (owner): 80px of empty space between the content of two bands,
 * i.e. 40px at the top and bottom of every band. "none" to opt out.
 */
export type SectionSpacing = "md" | "none";

const tones: Record<SectionTone, string> = {
  canvas: "bg-canvas",
  muted: "bg-surface-muted",
  surface: "bg-surface",
  rise: "bg-canvas bg-rise",
  fall: "bg-canvas bg-fall",
  deep: "bg-brand bg-deep text-on-brand",
  fabric: "relative isolate overflow-hidden bg-brand text-on-brand",
};

const spacings: Record<SectionSpacing, string> = {
  md: "py-40",
  none: "",
};

// Laptops and up: the band fills the screen under the sticky nav capsule
// (84px), content centered. Media inside size themselves from --fill-h
// (globals.css) so title, slider and arrows fit in that one screen.
const fillClass = "lg:flex lg:min-h-[calc(100svh-84px)] lg:flex-col lg:justify-center";

type Props = ComponentProps<"section"> & {
  tone?: SectionTone;
  spacing?: SectionSpacing;
  /** Extra classes for the inner Container. */
  containerClassName?: string;
  /** Fill one screen on laptops and up (owner: every section except the short ones). */
  fill?: boolean;
};

/**
 * A page band: background tone + vertical spacing + the shared Container.
 * Anchored bands get `scroll-mt-84`: a nav jump lands the band right under the
 * sticky capsule, so a "fill" band shows exactly one screen.
 */
export function Section({
  tone = "canvas",
  spacing = "md",
  className,
  containerClassName,
  fill = false,
  children,
  ...props
}: Props) {
  return (
    <section
      {...props}
      className={cx(props.id && "scroll-mt-84", tones[tone], spacings[spacing], fill && fillClass, className)}
    >
      {tone === "fabric" && <FabricBackdrop />}
      <Container className={containerClassName}>{children}</Container>
    </section>
  );
}
