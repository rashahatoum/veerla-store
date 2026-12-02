"use client";

import { useEffect, useState } from "react";
import type { CartLineInput, ValidatedCart } from "@/types/cart";
import { validateCartAction } from "./actions";
import { cartActions } from "./cart-store";

type Result = { lines: CartLineInput[]; cart: ValidatedCart };

/**
 * Current prices/availability for the stored lines (POST /cart/validate).
 * Re-validates whenever the lines change; stale responses are ignored.
 * Variants the server no longer knows are dropped from the stored bag.
 */
export function useValidatedCart(lines: CartLineInput[], enabled = true) {
  const [result, setResult] = useState<Result | null>(null);
  const [failed, setFailed] = useState<CartLineInput[] | null>(null);

  useEffect(() => {
    if (!enabled || lines.length === 0) return;
    let active = true;
    validateCartAction(lines).then(
      (cart) => {
        if (!active) return;
        setResult({ lines, cart });
        setFailed(null);
        if (cart.removed.length > 0) cartActions.remove(...cart.removed);
      },
      () => {
        if (active) setFailed(lines);
      },
    );
    return () => {
      active = false;
    };
  }, [lines, enabled]);

  const current = result?.lines === lines ? result.cart : null;
  return {
    /** Latest validated cart for exactly these lines (null while loading). */
    cart: current,
    /** Last known cart while a newer validation runs (avoids flicker). */
    lastCart: result?.cart ?? null,
    loading: enabled && lines.length > 0 && current === null && failed !== lines,
    error: failed === lines,
  };
}
