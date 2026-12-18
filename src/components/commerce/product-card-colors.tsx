"use client";
// Client island of ProductCard: tapping a color swatch swaps the card photo and
// makes the card link open the product in that color (?color=). Name, chips and
// price stay server-rendered and come in as slots.

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { loadQuickAddOptions, openQuickAdd } from "@/features/cart/quick-add";
import { cx } from "@/lib/cx";

/** Bag with a small plus: "add to bag". */
function BagPlusIcon() {
  return (
    <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 8h14l-1 12H6L5 8z" />
      <path d="M9 8V6.5a3 3 0 0 1 6 0V8" />
      <path d="M12 11.5v5M9.5 14h5" />
    </svg>
  );
}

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
  /** Index of the color shown first (search results: the matched color). */
  initialColor?: number;
  sizes: string;
  /** Overlay on the photo (discount badge). */
  photoBadge: ReactNode;
  /** Above the name (rank / stock chips). */
  chips: ReactNode;
  price: ReactNode;
  /** "{count} colors" for the swatch group. */
  colorsLabel: string;
  /** Bag button → quick size window. Omitted when the product is sold out. */
  quickAdd?: { slug: string; label: string };
};

export function ProductCardColors({ href, name, colors, initialColor = 0, sizes, photoBadge, chips, price, colorsLabel, quickAdd }: Props) {
  const [active, setActive] = useState(initialColor);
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
        data-card-photo=""
        // Mouse only: the photo tilts a few degrees towards the pointer and a
        // soft light follows it (CSS vars → .tilt-photo in motion.css).
        onPointerMove={(event) => {
          if (event.pointerType !== "mouse") return;
          const target = event.currentTarget;
          const rect = target.getBoundingClientRect();
          const x = (event.clientX - rect.left) / rect.width;
          const y = (event.clientY - rect.top) / rect.height;
          target.style.setProperty("--rx", `${((0.5 - y) * 7).toFixed(2)}deg`);
          target.style.setProperty("--ry", `${((x - 0.5) * 7).toFixed(2)}deg`);
          target.style.setProperty("--lx", `${(x * 100).toFixed(1)}%`);
          target.style.setProperty("--ly", `${(y * 100).toFixed(1)}%`);
        }}
        onPointerLeave={(event) => {
          event.currentTarget.style.setProperty("--rx", "0deg");
          event.currentTarget.style.setProperty("--ry", "0deg");
        }}
        className="tilt-photo relative block overflow-hidden bg-surface-sunken"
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
        <span aria-hidden="true" className="satin-light absolute inset-0 [--light-size:260px]" />
        {photoBadge}
      </Link>

      <div className="flex flex-1 flex-col gap-6 px-16 pt-12 pb-16">
        {chips}
        <h3 className="text-[15px] leading-snug font-medium">
          {/* The stretched ::after makes the whole card clickable. */}
          <Link
            href={link}
            className="transition-colors after:absolute after:inset-0 after:content-[''] hover:text-brand focus-visible:outline-none"
          >
            {name}
          </Link>
        </h3>
        <div className="mt-auto">{price}</div>

        <div className="mt-2 flex items-center justify-between gap-8">
        {colors.length > 1 ? (
          // z-10 lifts the swatches above the stretched card link so taps switch the color.
          <div role="group" aria-label={colorsLabel} className="relative z-10 flex items-center gap-8">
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
                  "block size-22 cursor-pointer rounded-full border border-line-strong shadow-[inset_0_0_0_2px_var(--color-surface)] ring-offset-2 ring-offset-surface transition",
                  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                  index === active ? "ring-2 ring-brand" : "hover:ring-1 hover:ring-line-strong",
                )}
                style={{ backgroundColor: option.hex }}
              />
            ))}
          </div>
        ) : (
          <p className="flex items-center gap-8">
            <span
              aria-hidden="true"
              className="block size-22 rounded-full border border-line-strong shadow-[inset_0_0_0_2px_var(--color-surface)]"
              style={{ backgroundColor: color.hex }}
            />
            <span className="sr-only">{color.name}</span>
          </p>
        )}

          {quickAdd && (
            <button
              type="button"
              aria-label={quickAdd.label}
              title={quickAdd.label}
              aria-haspopup="dialog"
              onClick={(event) => {
                // The card's photo is the one that glides into the bag after adding.
                let card: HTMLElement | null = event.currentTarget;
                while (card && !card.querySelector("[data-card-photo]")) card = card.parentElement;
                openQuickAdd({ slug: quickAdd.slug, color: color.slug, name, source: card?.querySelector("[data-card-photo] img") });
              }}
              // Start loading the sizes before the tap lands.
              onPointerEnter={() => void loadQuickAddOptions(quickAdd.slug).catch(() => {})}
              onFocus={() => void loadQuickAddOptions(quickAdd.slug).catch(() => {})}
              className="relative z-10 flex size-40 shrink-0 items-center justify-center rounded-full bg-brand text-on-brand transition-colors hover:bg-brand-hover active:bg-brand-active focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <BagPlusIcon />
            </button>
          )}
        </div>
      </div>
    </>
  );
}
