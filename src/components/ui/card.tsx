import type { ComponentProps } from "react";
import { cx } from "@/lib/cx";

/**
 * Surface card: Linen, hairline edge, quiet shadow on hover only (editorial look).
 * Put `group` on it (already included) to drive child hover effects such as
 * the image zoom in ProductCard.
 */
export function cardClass({
  interactive = true,
  className,
}: { interactive?: boolean; className?: string } = {}) {
  return cx(
    // text-ink: cards keep dark text even inside Slate bands (offers).
    "group relative overflow-hidden rounded-card border border-line bg-surface text-ink",
    interactive &&
      "transition-[box-shadow,border-color] duration-500 ease-out hover:shadow-lift has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-focus",
    className,
  );
}

type Props = ComponentProps<"article"> & { interactive?: boolean };

export function Card({ interactive, className, ...props }: Props) {
  return <article {...props} className={cardClass({ interactive, className })} />;
}
