"use client";
// Client island of ProductCard ("hang tag" layout): tapping a color swatch swaps
// the card photo and makes the card link open the product in that color
// (?color=). Name, tags and price stay server-rendered and come in as slots.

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

/** Swatches shown in the card row; the rest are summarized as "+N". */
const MAX_SWATCHES = 4;

type Props = {
  href: string;
  name: string;
  colors: CardColor[];
  /** Index of the color shown first (search results: the matched color). */
  initialColor?: number;
  sizes: string;
  /** Tags laid over the photo (discount, rank, stock). */
  photoTags: ReactNode;
  price: ReactNode;
  /** Optional line under the price row (offers: "Save $X"). */
  extra?: ReactNode;
  /** "{count} colors" for the swatch group. */
  colorsLabel: string;
  /** Bag button → quick size window. Omitted when the product is sold out. */
  quickAdd?: { slug: string; label: string };
};

export function ProductCardColors({ href, name, colors, initialColor = 0, sizes, photoTags, price, extra, colorsLabel, quickAdd }: Props) {
  const [active, setActive] = useState(initialColor);
  const color = colors[active] ?? colors[0];
  // The first color is the default on the product page, so it needs no query.
  const link = active === 0 ? href : `${href}?color=${color.slug}`;
  const shown = colors.slice(0, MAX_SWATCHES);
  const hidden = colors.length - shown.length;

  return (
    <>
      {/* Photo + the bag button that hangs off its lower edge like a tag's eyelet.
          The button is a sibling of the link (a button cannot live inside <a>). */}
      <div className="relative">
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
          {photoTags}
        </Link>

        {/* Lace trim sewn along the lower edge of the photo (atelier detail). */}
        <span aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 drop-shadow-[0_-0.5px_0.5px_color-mix(in_oklab,var(--color-ink)_12%,transparent)]">
          <span className="lace-edge -scale-y-100" />
        </span>

        {quickAdd && (
          <button
            type="button"
            aria-label={quickAdd.label}
            title={quickAdd.label}
            aria-haspopup="dialog"
            onClick={(event) => {
              // The card's photo is the one that glides into the bag after adding.
              const card = event.currentTarget.closest("article");
              openQuickAdd({ slug: quickAdd.slug, color: color.slug, name, source: card?.querySelector("[data-card-photo] img") });
            }}
            // Start loading the sizes before the tap lands.
            onPointerEnter={() => void loadQuickAddOptions(quickAdd.slug).catch(() => {})}
            onFocus={() => void loadQuickAddOptions(quickAdd.slug).catch(() => {})}
            className={cx(
              // z-10 keeps it above the stretched card link; the surface ring
              // "punches" it out of the photo edge.
              "absolute inset-e-12 bottom-0 z-10 flex size-44 translate-y-1/2 items-center justify-center rounded-full",
              "bg-brand text-on-brand shadow-lift ring-4 ring-surface transition-[background-color,scale] duration-300",
              "hover:scale-105 hover:bg-brand-hover active:bg-brand-active",
              "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus",
            )}
          >
            <BagPlusIcon />
          </button>
        )}
      </div>

      {/* pt-28 clears the hanging bag button, so the name keeps the full width. */}
      <div className="weave flex flex-1 flex-col gap-10 px-14 pt-28 pb-14">
        {/* Fixed line count (2 on phones, 1 from md) keeps every card in a row the same height. */}
        <h3 className="line-clamp-2 min-h-[2lh] text-sm leading-snug font-medium md:line-clamp-1 md:min-h-0 md:text-base" title={name}>
          {/* The stretched ::after makes the whole card clickable. */}
          <Link
            href={link}
            className="transition-colors after:absolute after:inset-0 after:content-[''] hover:text-brand focus-visible:outline-none"
          >
            {name}
          </Link>
        </h3>

        <div className="mt-auto flex items-center justify-between gap-8">
          <div className="min-w-0">{price}</div>

          {colors.length > 1 ? (
            // z-10 lifts the swatches above the stretched card link so taps switch the color.
            <div role="group" aria-label={colorsLabel} className="relative z-10 -me-4 flex shrink-0 items-center">
              {shown.map((option, index) => (
                <button
                  key={option.slug}
                  type="button"
                  aria-label={option.name}
                  aria-pressed={index === active}
                  title={option.name}
                  onClick={() => setActive(index)}
                  onMouseEnter={() => setActive(index)}
                  // 24px hit area around a 14px dot.
                  className="flex size-24 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-focus"
                >
                  <span
                    aria-hidden="true"
                    className={cx(
                      "block size-14 rounded-full border border-line-strong ring-offset-2 ring-offset-surface transition",
                      index === active ? "ring-1 ring-brand" : "",
                    )}
                    style={{ backgroundColor: option.hex }}
                  />
                </button>
              ))}
              {hidden > 0 && (
                <span aria-hidden="true" className="ps-2 font-numeric text-2xs text-ink-muted">
                  <bdi dir="ltr">+{hidden}</bdi>
                </span>
              )}
            </div>
          ) : (
            <p className="flex shrink-0 items-center">
              <span
                aria-hidden="true"
                className="block size-14 rounded-full border border-line-strong"
                style={{ backgroundColor: color.hex }}
              />
              <span className="sr-only">{color.name}</span>
            </p>
          )}
        </div>

        {extra}
      </div>
    </>
  );
}
