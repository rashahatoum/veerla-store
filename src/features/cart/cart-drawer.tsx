"use client";
// Mini bag that slides in from the end side after "Add to bag" (owner, plan
// option A). Native Popover API: Esc / outside click close it without JS.
// Prices are fetched only while it is open.

import { useEffect, useRef, useState, type MouseEvent, type ToggleEvent } from "react";
import { PriceText } from "@/components/commerce/price-text";
import { buttonClass, ButtonLink } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";
import { countPieces } from "@/lib/domain/cart";
import { CloseIcon } from "@/features/layout/header-icons";
import { CartLineItem, piecesLabel, type CartLabels } from "./cart-line-item";
import { useCart } from "./cart-store";
import { openCheckout } from "./checkout-dialog";
import { useValidatedCart } from "./use-validated-cart";

export const CART_DRAWER_ID = "cart-drawer";
const DRAWER_ID = CART_DRAWER_ID;
const OPEN_EVENT = "veerla:cart-open";

/** Opens the drawer from anywhere (e.g. right after adding a piece). */
export function openCartDrawer({ added = false } = {}) {
  window.dispatchEvent(new CustomEvent(OPEN_EVENT, { detail: { added } }));
}

type Props = {
  locale: Locale;
  labels: CartLabels;
  sypSuffix: string;
};

export function CartDrawer({ locale, labels, sypSuffix }: Props) {
  const lines = useCart();
  const [open, setOpen] = useState(false);
  const [added, setAdded] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const { cart, lastCart, loading, error } = useValidatedCart(lines, open);
  const shown = lines.length === 0 ? null : (cart ?? lastCart);
  const pieces = countPieces(lines);

  useEffect(() => {
    const onOpen = (event: Event) => {
      const drawer = drawerRef.current;
      if (!drawer) return;
      setAdded(Boolean((event as CustomEvent<{ added: boolean }>).detail?.added));
      if (!drawer.matches(":popover-open")) drawer.showPopover();
      closeRef.current?.focus();
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  function onToggle(event: ToggleEvent<HTMLDivElement>) {
    const isOpen = event.newState === "open";
    setOpen(isOpen);
    if (!isOpen) setAdded(false);
  }

  // The header persists across client navigations: close when a link is followed.
  function closeOnLink(event: MouseEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("a")) drawerRef.current?.hidePopover();
  }

  return (
    <div
      ref={drawerRef}
      id={DRAWER_ID}
      popover="auto"
      role="dialog"
      aria-labelledby="cart-drawer-title"
      onToggle={onToggle}
      className="slide-panel m-0 h-dvh max-h-none w-[min(420px,92vw)] border-0 bg-canvas p-0 text-ink shadow-lift inset-y-0 inset-e-0 inset-s-auto backdrop:bg-ink/50"
    >
      <div onClick={closeOnLink} className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-12 border-b border-line px-20 py-16">
          <h2 id="cart-drawer-title" className="text-h3">
            {labels.title}
            {pieces > 0 && (
              <span className="ms-8 font-sans text-sm text-ink-muted">({piecesLabel(labels, pieces)})</span>
            )}
          </h2>
          <button
            ref={closeRef}
            type="button"
            popoverTarget={DRAWER_ID}
            popoverTargetAction="hide"
            aria-label={labels.close}
            className="flex size-44 items-center justify-center rounded-full hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-focus"
          >
            <CloseIcon />
          </button>
        </div>

        <p role="status" className="empty:hidden">
          {added && (
            <span className="flex items-center gap-8 bg-success-soft px-20 py-10 text-sm font-semibold text-success">
              <CheckIcon />
              {labels.added}
            </span>
          )}
        </p>

        <div className="flex-1 overflow-y-auto px-20">
          {lines.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-8 py-40 text-center">
              <p className="text-lg font-semibold">{labels.empty}</p>
              <p className="text-sm text-ink-muted">{labels.emptyHint}</p>
            </div>
          ) : shown ? (
            <ul aria-busy={loading}>
              {shown.lines.map((line) => (
                <CartLineItem
                  key={line.variant_id}
                  line={line}
                  locale={locale}
                  labels={labels}
                  sypSuffix={sypSuffix}
                  maxQuantity={shown.max_quantity}
                  compact
                />
              ))}
            </ul>
          ) : (
            <p role="status" className="py-40 text-center text-sm text-ink-muted">
              {error ? labels.loadError : labels.loading}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-12 border-t border-line bg-surface px-20 py-16">
          {shown && (
            <>
              <div className="flex items-center justify-between font-semibold">
                <span>{labels.subtotal}</span>
                <PriceText price={shown.subtotal} sypSuffix={sypSuffix} className="text-lg font-semibold text-ink" />
              </div>
              <p className="text-xs text-ink-muted">
                {labels.delivery}: {labels.deliveryLater}
              </p>
            </>
          )}
          {lines.length > 0 ? (
            // Checkout opens as a window over the page (owner), not a separate page.
            <button
              type="button"
              aria-haspopup="dialog"
              onClick={() => {
                drawerRef.current?.hidePopover();
                openCheckout();
              }}
              className={buttonClass({ variant: "primary", size: "lg", className: "w-full" })}
            >
              {labels.checkout}
            </button>
          ) : (
            <ButtonLink href={`/${locale}/products`} variant="primary" size="lg" className="w-full">
              {labels.browse}
            </ButtonLink>
          )}
          <button
            type="button"
            popoverTarget={DRAWER_ID}
            popoverTargetAction="hide"
            className={buttonClass({ variant: "outline", className: "w-full" })}
          >
            {labels.continue}
          </button>
        </div>
      </div>
    </div>
  );
}

function CheckIcon() {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}
