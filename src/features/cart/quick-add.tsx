"use client";
// Small "choose a size" window opened from a product card's bag button
// (owner, 2026-12-02). One instance per page (mounted in the header); cards
// open it with openQuickAdd(). Sizes and variant ids are fetched on demand.

import Link from "next/link";
import { useEffect, useRef, useState, type MouseEvent } from "react";
import { Button } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";
import { format } from "@/i18n/format";
import { cx } from "@/lib/cx";
import { localize } from "@/lib/domain/localize";
import { CloseIcon } from "@/features/layout/header-icons";
import { getQuickAddOptions, type QuickAddOptions } from "@/features/product/actions";
import { SizeError } from "@/features/product/size-error";
import { openCartDrawer } from "./cart-drawer";
import { cartActions } from "./cart-store";
import { flyToBag } from "./fly-to-bag";

const DIALOG_ID = "quick-add";
const OPEN_EVENT = "veerla:quick-add";

type Request = {
  slug: string;
  color: string;
  name: string;
  /** Card photo that glides into the bag after adding. */
  source?: Element | null;
};

// One request per product per page view; started early on hover/focus of the card button.
const optionsCache = new Map<string, Promise<QuickAddOptions | null>>();

/** Starts (or reuses) loading a product's sizes. Failed loads are retried next time. */
export function loadQuickAddOptions(slug: string): Promise<QuickAddOptions | null> {
  let promise = optionsCache.get(slug);
  if (!promise) {
    promise = getQuickAddOptions(slug).catch((error: unknown) => {
      optionsCache.delete(slug);
      throw error;
    });
    optionsCache.set(slug, promise);
  }
  return promise;
}

/** Opens the window for a product, preselecting the color shown on the card. */
export function openQuickAdd(request: Request) {
  window.dispatchEvent(new CustomEvent<Request>(OPEN_EVENT, { detail: request }));
}

export type QuickAddLabels = {
  title: string; // "Add {name} to the bag"
  close: string;
  viewDetails: string;
  color: string;
  size: string;
  chooseSize: string;
  addToCart: string;
  lowStockSize: string;
  outOfStock: string;
  loading: string;
  loadError: string;
};

export function QuickAdd({ locale, labels }: { locale: Locale; labels: QuickAddLabels }) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const [request, setRequest] = useState<Request | null>(null);
  const [options, setOptions] = useState<Record<string, QuickAddOptions | "missing">>({});
  const [colorSlug, setColorSlug] = useState("");
  const [size, setSize] = useState<string | null>(null);
  const [sizeError, setSizeError] = useState(0);

  useEffect(() => {
    const onOpen = (event: Event) => {
      const detail = (event as CustomEvent<Request>).detail;
      setRequest(detail);
      setColorSlug(detail.color);
      setSize(null);
      setSizeError(0);
      const dialog = dialogRef.current;
      if (dialog && !dialog.matches(":popover-open")) dialog.showPopover();
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!request || options[request.slug]) return;
    let active = true;
    const slug = request.slug;
    loadQuickAddOptions(slug).then(
      (result) => active && setOptions((current) => ({ ...current, [slug]: result ?? "missing" })),
      () => active && setOptions((current) => ({ ...current, [slug]: "missing" })),
    );
    return () => {
      active = false;
    };
  }, [request, options]);

  const data = request ? options[request.slug] : undefined;
  const product = data && data !== "missing" ? data : null;
  const color = product?.colors.find((c) => c.slug === colorSlug) ?? product?.colors[0];
  const sizeState = (label: string) => color?.sizes.find((s) => s.label === label)?.availability ?? "out_of_stock";

  function chooseColor(slug: string) {
    setColorSlug(slug);
    const next = product?.colors.find((c) => c.slug === slug);
    if (size && next?.sizes.find((s) => s.label === size)?.availability === "out_of_stock") setSize(null);
  }

  function add() {
    const variant = color?.sizes.find((s) => s.label === size);
    if (!size || !variant?.variant_id || variant.availability === "out_of_stock") {
      setSizeError((count) => count + 1);
      return;
    }
    cartActions.add(variant.variant_id);
    dialogRef.current?.hidePopover();
    void flyToBag(request?.source).then(() => openCartDrawer({ added: true }));
  }

  function closeOnLink(event: MouseEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("a")) dialogRef.current?.hidePopover();
  }

  const detailsHref = request ? `/${locale}/products/${request.slug}?color=${color?.slug ?? request.color}` : "#";

  return (
    <div
      ref={dialogRef}
      id={DIALOG_ID}
      popover="auto"
      role="dialog"
      aria-labelledby="quick-add-title"
      className="pop-panel m-auto w-[min(440px,calc(100vw-32px))] rounded-card border-0 bg-surface p-0 text-ink shadow-lift backdrop:bg-ink/50 max-sm:mb-0 max-sm:w-full max-sm:max-w-none max-sm:rounded-b-none"
    >
      <div onClick={closeOnLink} className="flex flex-col gap-16 p-20 sm:p-24">
        <div className="flex items-start justify-between gap-12">
          <h2 id="quick-add-title" className="text-h3">
            {request ? format(labels.title, { name: request.name }) : ""}
          </h2>
          <button
            type="button"
            popoverTarget={DIALOG_ID}
            popoverTargetAction="hide"
            aria-label={labels.close}
            className="-mt-6 -me-8 flex size-44 shrink-0 items-center justify-center rounded-full hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-focus"
          >
            <CloseIcon />
          </button>
        </div>

        {!product || !color ? (
          <p role="status" className="py-24 text-center text-sm text-ink-muted">
            {data === "missing" ? labels.loadError : labels.loading}
          </p>
        ) : (
          <>
            {product.colors.length > 1 && (
              <fieldset className="flex flex-col gap-10">
                <legend className="mb-10 text-sm text-ink-muted">
                  {labels.color}: <span className="font-semibold text-ink">{localize(color.name, locale)}</span>
                </legend>
                <div className="flex flex-wrap gap-10">
                  {product.colors.map((option) => (
                    <label key={option.slug} className="cursor-pointer">
                      <input
                        type="radio"
                        name="quick-color"
                        value={option.slug}
                        checked={option.slug === color.slug}
                        onChange={() => chooseColor(option.slug)}
                        className="peer sr-only"
                      />
                      <span
                        aria-hidden="true"
                        style={{ backgroundColor: option.hex }}
                        className="block size-36 rounded-full border border-line-strong shadow-[inset_0_0_0_3px_var(--color-surface)] ring-offset-2 ring-offset-surface transition peer-checked:ring-2 peer-checked:ring-brand peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-focus"
                      />
                      <span className="sr-only">{localize(option.name, locale)}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
            )}

            <fieldset aria-describedby={sizeError ? "quick-size-error" : undefined} className="flex flex-col gap-10">
              <legend className="mb-10 text-sm text-ink-muted">
                {labels.size}
                {size && <span className="font-semibold text-ink">: {size}</span>}
              </legend>
              <div className={cx("flex flex-col gap-10 rounded-field transition-[box-shadow,padding]", sizeError > 0 && "p-12 ring-2 ring-danger/60")}>
              <div className="flex flex-wrap gap-8">
                {color.sizes.map(({ label, availability }) => {
                  const soldOut = availability === "out_of_stock";
                  return (
                    <label key={label} className="cursor-pointer has-disabled:cursor-not-allowed">
                      <input
                        type="radio"
                        name="quick-size"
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
                          "flex h-44 min-w-52 items-center justify-center rounded-btn border px-14 text-sm font-semibold transition-colors",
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
              {size && sizeState(size) === "low_stock" && <p className="text-sm font-semibold text-danger">{labels.lowStockSize}</p>}
              {sizeError > 0 && <SizeError key={sizeError} id="quick-size-error" message={labels.chooseSize} />}
              </div>
            </fieldset>

            <Button size="lg" onClick={add} className="w-full">
              {labels.addToCart}
            </Button>
          </>
        )}

        <Link href={detailsHref} className="self-center text-sm font-medium text-brand underline underline-offset-4 hover:text-brand-hover">
          {labels.viewDetails}
        </Link>
      </div>
    </div>
  );
}
