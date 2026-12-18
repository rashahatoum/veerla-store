"use client";
// Client island of the product page: gallery + color + size + add to bag.
// Everything else on the page (name, price, details, reviews, related) is
// server-rendered and passed in as slots.

import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { useRef, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { openCartDrawer } from "@/features/cart/cart-drawer";
import { cartActions } from "@/features/cart/cart-store";
import { flyToBag } from "@/features/cart/fly-to-bag";
import { SizeError } from "./size-error";
import { cx } from "@/lib/cx";
import type { AvailabilityMatrix } from "@/lib/domain/variants";

export type PurchaseColor = {
  slug: string;
  name: string;
  hex: string;
  available: boolean;
  images: { url: string; width: number; height: number; alt: string }[];
};

export type PurchaseLabels = {
  color: string;
  size: string;
  sizeGuide: string;
  chooseSize: string;
  addToCart: string;
  lowStockSize: string;
  outOfStock: string;
  gallery: string;
  thumbnails: string;
  previous: string;
  next: string;
  /** "Image {n} of {total}" */
  imageOf: string;
};

type ViewProps = {
  colors: PurchaseColor[];
  sizes: string[];
  matrix: AvailabilityMatrix;
  /** colorSlug → sizeLabel → variant id (what goes into the bag). */
  variantIds: Record<string, Record<string, number>>;
  initialColor: string;
  /** Keep ?color= in the URL in sync (only once search params are available). */
  syncUrl: boolean;
  hasSizeGuide: boolean;
  labels: PurchaseLabels;
  /** Server-rendered name, rating and price. */
  header: ReactNode;
  /** Server-rendered price, repeated in the mobile sticky bar. */
  price: ReactNode;
  /** Server-rendered details (description, fabric, care, delivery info). */
  details: ReactNode;
  /** Server-rendered reassurance row under the add-to-bag button. */
  trust: ReactNode;
};

/** Reads ?color= from the URL. Must be rendered inside <Suspense>. */
export function ProductPurchase(props: Omit<ViewProps, "syncUrl">) {
  const fromUrl = useSearchParams().get("color");
  const initialColor = props.colors.some((c) => c.slug === fromUrl) ? fromUrl! : props.initialColor;
  return <ProductPurchaseView {...props} initialColor={initialColor} syncUrl />;
}

/** Static version (Suspense fallback / prerendered HTML): first color, no URL sync. */
export function ProductPurchaseView({
  colors,
  sizes,
  matrix,
  variantIds,
  initialColor,
  syncUrl,
  hasSizeGuide,
  labels,
  header,
  price,
  details,
  trust,
}: ViewProps) {
  const [colorSlug, setColorSlug] = useState(initialColor);
  const [size, setSize] = useState<string | null>(null);
  // Number of failed "add" attempts: also remounts the warning so it shakes again.
  const [sizeError, setSizeError] = useState(0);
  const sizeGroupRef = useRef<HTMLFieldSetElement>(null);

  const color = colors.find((c) => c.slug === colorSlug) ?? colors[0];
  const sizeState = (label: string) => matrix[color.slug]?.[label] ?? "out_of_stock";

  function chooseColor(slug: string) {
    setColorSlug(slug);
    // Keep the chosen size only if it is still available in the new color.
    if (size && (matrix[slug]?.[size] ?? "out_of_stock") === "out_of_stock") setSize(null);
    if (syncUrl) {
      const params = new URLSearchParams(window.location.search);
      params.set("color", slug);
      window.history.replaceState(null, "", `?${params}`);
    }
  }

  function addToBag() {
    if (!size) {
      setSizeError((count) => count + 1);
      const group = sizeGroupRef.current;
      group?.scrollIntoView({ block: "center", behavior: "smooth" });
      group?.querySelector<HTMLInputElement>("input:not(:disabled)")?.focus({ preventScroll: true });
      return;
    }
    const variantId = variantIds[color.slug]?.[size];
    if (!variantId || sizeState(size) === "out_of_stock") return;
    cartActions.add(variantId);
    // The photo on screen glides into the bag icon, then the bag opens.
    const photo = document.querySelector("[data-product-gallery] li[data-active] img");
    void flyToBag(photo).then(() => openCartDrawer({ added: true }));
  }

  return (
    <>
      {/* Desktop: the whole product view fits one screen height (owner, D-007):
          gallery sized by viewport height, panel capped at 100svh and scrolls inside. */}
      <div className="grid gap-28 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-start lg:gap-40">
        <Gallery key={color.slug} color={color} labels={labels} />

        {/* Purchase panel: white card with a hairline edge (D-007, restyled in D-010). */}
        <div className="flex min-w-0 flex-col gap-18 rounded-card border border-line bg-surface p-20 md:p-24 lg:sticky lg:top-24 lg:max-h-[calc(100svh-96px)] lg:overflow-y-auto lg:[scrollbar-color:var(--color-line-strong)_transparent] lg:scrollbar-thin">
          {header}
          <Divider />

          {/* Color */}
          <fieldset className="flex flex-col gap-12">
            <legend className="mb-12 text-sm text-ink-muted">
              {labels.color}: <span className="font-semibold text-ink">{color.name}</span>
            </legend>
            <div className="flex flex-wrap gap-10">
              {colors.map((option) => (
                <label key={option.slug} className="relative cursor-pointer has-disabled:cursor-not-allowed">
                  <input
                    type="radio"
                    name="color"
                    value={option.slug}
                    checked={option.slug === color.slug}
                    disabled={!option.available}
                    onChange={() => chooseColor(option.slug)}
                    className="peer sr-only"
                  />
                  <span
                    aria-hidden="true"
                    style={{ backgroundColor: option.hex }}
                    className="block size-40 rounded-full border border-line-strong shadow-[inset_0_0_0_3px_var(--color-surface)] ring-offset-2 ring-offset-canvas transition peer-checked:ring-2 peer-checked:ring-brand peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-focus peer-disabled:opacity-35"
                  />
                  <span className="sr-only">{option.name}</span>
                </label>
              ))}
            </div>
          </fieldset>

          {/* Size */}
          <fieldset
            ref={sizeGroupRef}
            aria-describedby={sizeError ? "size-error" : undefined}
            className="flex flex-col gap-12"
          >
            <legend className="mb-12 flex w-full items-center justify-between gap-12 text-sm text-ink-muted">
              <span>
                {labels.size}
                {size && <span className="font-semibold text-ink">: {size}</span>}
              </span>
              {hasSizeGuide && (
                <button
                  type="button"
                  popoverTarget="size-guide"
                  className="min-h-32 font-semibold text-brand underline underline-offset-4 hover:text-accent-ink focus-visible:outline-2 focus-visible:outline-focus"
                >
                  {labels.sizeGuide}
                </button>
              )}
            </legend>
            {/* Ringed in red together with the warning after a failed "add". */}
            <div className={cx("flex flex-col gap-12 rounded-field transition-[box-shadow,padding]", sizeError > 0 && "p-12 ring-2 ring-danger/60")}>
            <div className="flex flex-wrap gap-8">
              {sizes.map((label) => {
                const state = sizeState(label);
                const soldOut = state === "out_of_stock";
                return (
                  <label key={label} className="cursor-pointer has-disabled:cursor-not-allowed">
                    <input
                      type="radio"
                      name="size"
                      value={label}
                      checked={size === label}
                      disabled={soldOut}
                      onChange={() => {
                        setSize(label);
                        setSizeError(0);
                      }}
                      className="peer sr-only"
                    />
                    <span
                      className={cx(
                        "flex h-48 min-w-56 items-center justify-center rounded-btn border px-16 text-sm font-semibold transition-colors",
                        "border-line-strong bg-surface text-ink hover:border-brand",
                        "peer-checked:border-brand peer-checked:bg-brand peer-checked:text-on-brand",
                        "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus",
                        "peer-disabled:border-line peer-disabled:bg-transparent peer-disabled:text-on-disabled peer-disabled:line-through",
                      )}
                    >
                      {label}
                    </span>
                    {soldOut && <span className="sr-only">({labels.outOfStock})</span>}
                  </label>
                );
              })}
            </div>
            {size && sizeState(size) === "low_stock" && (
              <p className="text-sm font-semibold text-danger">{labels.lowStockSize}</p>
            )}
            {sizeError > 0 && <SizeError key={sizeError} id="size-error" message={labels.chooseSize} />}
            </div>
          </fieldset>

          <Button size="lg" onClick={addToBag} className="w-full max-lg:hidden">
            {labels.addToCart}
          </Button>
          {trust}
          <Divider />

          {details}
        </div>
      </div>

      {/* Phones: price + add to bag always within reach. */}
      <div data-sticky-buy className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 px-16 py-10 shadow-lift backdrop-blur-md lg:hidden">
        {/* The warning is repeated here: on phones the size group may be off screen. */}
        {sizeError > 0 && (
          <p key={sizeError} aria-hidden="true" className="shake mb-8 text-center text-sm font-bold text-danger">
            {labels.chooseSize}
          </p>
        )}
        <div className="flex items-center gap-12">
          <div className="shrink-0 text-base font-bold text-ink">{price}</div>
          <Button size="lg" onClick={addToBag} className="flex-1">
            {labels.addToCart}
          </Button>
        </div>
      </div>
    </>
  );
}

/** Hairline with a short champagne accent at the start. */
function Divider() {
  return (
    <span aria-hidden="true" className="flex items-center">
      <span className="h-px w-24 bg-accent" />
      <span className="h-px flex-1 bg-line" />
    </span>
  );
}

/**
 * Same on every screen (owner, D-007): one large photo that swipes, arrows on
 * desktop, and all photos as thumbnails underneath so it is obvious there are more.
 */
function Gallery({ color, labels }: { color: PurchaseColor; labels: PurchaseLabels }) {
  const listRef = useRef<HTMLUListElement>(null);
  const [index, setIndex] = useState(0);
  const total = color.images.length;

  function goTo(target: number) {
    const list = listRef.current;
    if (!list) return;
    const next = Math.max(0, Math.min(total - 1, target));
    // RTL: scrollLeft runs from 0 towards negative values.
    const sign = getComputedStyle(list).direction === "rtl" ? -1 : 1;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    list.scrollTo({ left: sign * next * list.clientWidth, behavior: reduce ? "auto" : "smooth" });
  }

  const arrow =
    "absolute top-1/2 z-10 hidden size-44 -translate-y-1/2 items-center justify-center rounded-full bg-surface/90 text-ink ring-1 ring-line backdrop-blur-sm transition hover:bg-surface hover:text-brand focus-visible:outline-2 focus-visible:outline-focus disabled:pointer-events-none disabled:opacity-0 lg:flex";

  return (
    // min-w-0: a grid item otherwise grows to fit the thumbnail strip's full width
    // (7 thumbnails > phone width), pushing the whole page sideways.
    // Desktop: thumbnails in a column on the outer side, main photo sized by the
    // viewport height (3:4), so photos + info fit one screen.
    <div className="flex w-full min-w-0 flex-col gap-12 lg:sticky lg:top-24 lg:flex-row-reverse lg:items-start">
      <div className="relative overflow-hidden rounded-card bg-surface-muted lg:aspect-3/4 lg:h-[min(calc(100svh-96px),820px)] lg:w-auto">
        <ul
          ref={listRef}
          aria-label={labels.gallery}
          data-product-gallery=""
          onScroll={(event) => {
            const list = event.currentTarget;
            setIndex(Math.round(Math.abs(list.scrollLeft) / list.clientWidth));
          }}
          className="flex snap-x snap-mandatory overflow-x-auto scrollbar-none [&::-webkit-scrollbar]:hidden"
        >
          {color.images.map((image, i) => (
            <li key={image.url} data-active={i === index ? "" : undefined} className="w-full shrink-0 snap-center">
              <Image
                src={image.url}
                alt={image.alt}
                width={image.width}
                height={image.height}
                preload={i === 0}
                sizes="(min-width: 1024px) 560px, 100vw"
                className="aspect-3/4 w-full object-cover"
              />
            </li>
          ))}
        </ul>

        {total > 1 && (
          <>
            <button
              type="button"
              aria-label={labels.previous}
              disabled={index === 0}
              onClick={() => goTo(index - 1)}
              className={cx(arrow, "inset-s-12")}
            >
              <Chevron direction="start" />
            </button>
            <button
              type="button"
              aria-label={labels.next}
              disabled={index === total - 1}
              onClick={() => goTo(index + 1)}
              className={cx(arrow, "inset-e-12")}
            >
              <Chevron direction="end" />
            </button>
            <span
              dir="ltr"
              aria-hidden="true"
              className="absolute bottom-12 inset-e-12 rounded-full bg-ink/75 px-10 py-3 text-xs font-semibold text-on-brand backdrop-blur-sm"
            >
              {index + 1} / {total}
            </span>
          </>
        )}
      </div>

      {total > 1 && (
        <ul
          className="flex shrink-0 gap-8 overflow-x-auto p-2 scrollbar-none lg:max-h-[min(calc(100svh-96px),820px)] lg:flex-col lg:overflow-x-visible lg:overflow-y-auto [&::-webkit-scrollbar]:hidden"
          aria-label={labels.thumbnails}
        >
          {color.images.map((image, i) => (
            <li key={image.url} className="shrink-0">
              <button
                type="button"
                onClick={() => goTo(i)}
                aria-label={labels.imageOf.replace("{n}", String(i + 1)).replace("{total}", String(total))}
                aria-current={i === index ? "true" : undefined}
                className={cx(
                  "block w-64 overflow-hidden rounded-field bg-surface-muted ring-offset-2 ring-offset-canvas transition md:w-76 lg:w-72",
                  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus",
                  i === index ? "ring-2 ring-brand" : "opacity-60 ring-1 ring-line hover:opacity-100",
                )}
              >
                <Image
                  src={image.url}
                  alt=""
                  width={image.width}
                  height={image.height}
                  sizes="80px"
                  className="aspect-3/4 w-full object-cover"
                />
              </button>
            </li>
          ))}
        </ul>
      )}

      <p className="sr-only" aria-live="polite">
        {labels.imageOf.replace("{n}", String(index + 1)).replace("{total}", String(total))}
      </p>
    </div>
  );
}

/** "start" points to the reading start (right in RTL), "end" the other way. */
function Chevron({ direction }: { direction: "start" | "end" }) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={direction === "start" ? "rtl:-scale-x-100" : "ltr:-scale-x-100"}
    >
      <path d="M15 6l-6 6 6 6" />
    </svg>
  );
}
