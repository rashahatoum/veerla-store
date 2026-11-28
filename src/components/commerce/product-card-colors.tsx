"use client";
// Client island of ProductCard: tapping a color swatch swaps the card photo and
// makes the card link open the product in that color (?color=). Name, chips and
// price stay server-rendered and come in as slots.

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { cx } from "@/lib/cx";

export type CardColor = {
  slug: string;
  name: string;
  hex: string;
  image: { url: string; width: number; height: number; alt: string };
};

type Props = {
  href: string;
  name: string;
  colors: CardColor[];
  sizes: string;
  /** Overlay on the photo (discount badge). */
  photoBadge: ReactNode;
  /** Above the name (rank / stock chips). */
  chips: ReactNode;
  price: ReactNode;
  /** "{count} colors" for the swatch group. */
  colorsLabel: string;
};

export function ProductCardColors({ href, name, colors, sizes, photoBadge, chips, price, colorsLabel }: Props) {
  const [active, setActive] = useState(0);
  const color = colors[active] ?? colors[0];
  // The first color is the default on the product page, so it needs no query.
  const link = active === 0 ? href : `${href}?color=${color.slug}`;

  return (
    <>
      {/* Image link duplicates the title link, so it is hidden from keyboard/AT. */}
      <Link
        href={link}
        tabIndex={-1}
        aria-hidden="true"
        className="relative m-8 mb-0 block overflow-hidden rounded-field bg-nude-100"
      >
        <Image
          key={color.slug}
          src={color.image.url}
          alt={color.image.alt}
          width={color.image.width}
          height={color.image.height}
          sizes={sizes}
          className="aspect-3/4 w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
        />
        {photoBadge}
      </Link>

      <div className="flex flex-1 flex-col gap-6 px-16 pt-12 pb-16">
        {chips}
        <h3 className="text-[15px] leading-snug font-semibold">
          {/* The stretched ::after makes the whole card clickable. */}
          <Link
            href={link}
            className="transition-colors after:absolute after:inset-0 after:content-[''] hover:text-plum-700 focus-visible:outline-none"
          >
            {name}
          </Link>
        </h3>
        <div className="mt-auto">{price}</div>

        {colors.length > 1 ? (
          // z-10 lifts the swatches above the stretched card link so taps switch the color.
          <div role="group" aria-label={colorsLabel} className="relative z-10 mt-2 flex items-center gap-8">
            {colors.map((option, index) => (
              <button
                key={option.slug}
                type="button"
                aria-label={option.name}
                aria-pressed={index === active}
                title={option.name}
                onClick={() => setActive(index)}
                onMouseEnter={() => setActive(index)}
                className={cx(
                  "block size-22 cursor-pointer rounded-full border border-border-strong shadow-[inset_0_0_0_2px_var(--color-card)] ring-offset-2 ring-offset-card transition",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-plum-700",
                  index === active ? "ring-2 ring-gold-500" : "hover:ring-1 hover:ring-gold-500/60",
                )}
                style={{ backgroundColor: option.hex }}
              />
            ))}
          </div>
        ) : (
          <p className="mt-2 flex items-center gap-8">
            <span
              aria-hidden="true"
              className="block size-22 rounded-full border border-border-strong shadow-[inset_0_0_0_2px_var(--color-card)]"
              style={{ backgroundColor: color.hex }}
            />
            <span className="sr-only">{color.name}</span>
          </p>
        )}
      </div>
    </>
  );
}
