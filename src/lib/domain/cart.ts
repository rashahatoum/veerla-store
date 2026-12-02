import type { Price } from "@/types/catalog";
import type { CartLineInput } from "@/types/cart";

// Pure cart rules shared by the browser store and the (mock) API.
// Money stays in integer minor units: USD cents, whole SYP.

/** Highest quantity of one variant per order (mirrors the API's max_quantity). */
export const MAX_QUANTITY = 10;
/** Highest number of different variants in one cart. */
export const MAX_LINES = 30;

export const ZERO_PRICE: Price = {
  usd: { amount: 0, currency: "USD" },
  syp: { amount: 0, currency: "SYP" },
};

export function multiplyPrice(price: Price, quantity: number): Price {
  return {
    usd: { amount: price.usd.amount * quantity, currency: "USD" },
    syp: { amount: price.syp.amount * quantity, currency: "SYP" },
  };
}

export function addPrices(...prices: Price[]): Price {
  return prices.reduce<Price>(
    (sum, price) => ({
      usd: { amount: sum.usd.amount + price.usd.amount, currency: "USD" },
      syp: { amount: sum.syp.amount + price.syp.amount, currency: "SYP" },
    }),
    ZERO_PRICE,
  );
}

function clampQuantity(quantity: number): number {
  return Math.min(MAX_QUANTITY, Math.max(1, Math.trunc(quantity)));
}

/**
 * Turns untrusted input (localStorage, form field, request body) into clean
 * cart lines: valid ids, integer quantities 1..MAX, one line per variant.
 */
export function sanitizeCartLines(value: unknown): CartLineInput[] {
  if (!Array.isArray(value)) return [];
  const byVariant = new Map<number, number>();
  for (const item of value) {
    if (typeof item !== "object" || item === null) continue;
    const { variant_id, quantity } = item as Record<string, unknown>;
    if (!Number.isSafeInteger(variant_id) || (variant_id as number) <= 0) continue;
    if (typeof quantity !== "number" || !Number.isFinite(quantity) || quantity < 1) continue;
    const id = variant_id as number;
    byVariant.set(id, clampQuantity((byVariant.get(id) ?? 0) + quantity));
  }
  return [...byVariant]
    .slice(0, MAX_LINES)
    .map(([variant_id, quantity]) => ({ variant_id, quantity }));
}

/** Adds pieces of a variant; an existing line grows (up to the maximum). */
export function addLine(lines: CartLineInput[], variantId: number, quantity = 1): CartLineInput[] {
  const existing = lines.find((line) => line.variant_id === variantId);
  if (existing) return setLineQuantity(lines, variantId, existing.quantity + quantity);
  if (lines.length >= MAX_LINES) return lines;
  return [...lines, { variant_id: variantId, quantity: clampQuantity(quantity) }];
}

export function setLineQuantity(lines: CartLineInput[], variantId: number, quantity: number): CartLineInput[] {
  return lines.map((line) =>
    line.variant_id === variantId ? { ...line, quantity: clampQuantity(quantity) } : line,
  );
}

export function removeLines(lines: CartLineInput[], variantIds: number[]): CartLineInput[] {
  return lines.filter((line) => !variantIds.includes(line.variant_id));
}

export function countPieces(lines: CartLineInput[]): number {
  return lines.reduce((sum, line) => sum + line.quantity, 0);
}
