"use client";
// Checkout as a pop-up window over the page (owner, 2026-12-20) instead of a
// separate page: the bag drawer's "Checkout" button opens it. Same CartCheckout
// island, same Server Action; the /cart page stays for direct links.
// Native Popover API (Esc / outside click close it), full screen on phones,
// a centered window from md.

import { useEffect, useRef, useState, type MouseEvent, type ToggleEvent } from "react";
import type { ComponentProps } from "react";
import { CloseIcon } from "@/features/layout/header-icons";
import { CartCheckout } from "./cart-checkout";
import { useCart } from "./cart-store";

export const CHECKOUT_DIALOG_ID = "checkout-dialog";
const OPEN_EVENT = "veerla:checkout-open";

/** Opens the checkout window from anywhere (e.g. the bag drawer). */
export function openCheckout() {
  window.dispatchEvent(new Event(OPEN_EVENT));
}

type Props = Omit<ComponentProps<typeof CartCheckout>, "active"> & {
  title: string;
  closeLabel: string;
};

export function CheckoutDialog({ title, closeLabel, ...checkout }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const lines = useCart();
  const [open, setOpen] = useState(false);
  // Mounted on first open only (no pricing requests on pages where nobody checks out).
  const [mounted, setMounted] = useState(false);
  // A new session after a finished (or emptied) checkout starts the steps afresh.
  const [session, setSession] = useState(0);

  useEffect(() => {
    const onOpen = () => {
      const dialog = ref.current;
      if (!dialog) return;
      setMounted(true);
      if (!dialog.matches(":popover-open")) dialog.showPopover();
      closeRef.current?.focus();
    };
    window.addEventListener(OPEN_EVENT, onOpen);
    return () => window.removeEventListener(OPEN_EVENT, onOpen);
  }, []);

  function onToggle(event: ToggleEvent<HTMLDivElement>) {
    const isOpen = event.newState === "open";
    setOpen(isOpen);
    // Closed with an empty bag (sent, or emptied): the next opening starts fresh.
    // Closed mid-way with pieces in the bag: the typed details are kept.
    if (!isOpen && lines.length === 0) setSession((value) => value + 1);
  }

  // Following an in-site link (e.g. "browse designs") closes the window;
  // the WhatsApp link opens a new tab and keeps it.
  function closeOnLink(event: MouseEvent<HTMLDivElement>) {
    const link = (event.target as HTMLElement).closest("a");
    if (link && link.target !== "_blank") ref.current?.hidePopover();
  }

  return (
    <div
      ref={ref}
      id={CHECKOUT_DIALOG_ID}
      popover="auto"
      role="dialog"
      aria-labelledby="checkout-dialog-title"
      onToggle={onToggle}
      className="pop-panel inset-0 m-0 h-dvh max-h-none w-full max-w-none border-0 bg-canvas p-0 text-ink backdrop:bg-ink/50 md:m-auto md:h-[min(92dvh,920px)] md:w-[min(1120px,94vw)] md:rounded-card md:border md:border-accent/60 md:shadow-lift"
    >
      <div onClick={closeOnLink} className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-12 border-b border-accent/60 bg-surface px-20 py-12 md:px-32">
          <h2 id="checkout-dialog-title" className="text-h3">
            {title}
          </h2>
          <button
            ref={closeRef}
            type="button"
            popoverTarget={CHECKOUT_DIALOG_ID}
            popoverTargetAction="hide"
            aria-label={closeLabel}
            className="flex size-44 items-center justify-center rounded-full hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-focus"
          >
            <CloseIcon />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto px-16 pt-20 pb-40 md:px-32">
          {mounted && <CartCheckout key={session} active={open} {...checkout} />}
        </div>
      </div>
    </div>
  );
}
