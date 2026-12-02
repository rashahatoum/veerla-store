import type { CartLineInput, CheckoutIntentInput, CheckoutIntentResult, ValidatedCart } from "@/types/cart";
import { mockCartSource } from "./mock/cart";
import type { CartSource } from "./types";

// Swapped for the Laravel HTTP source once the API exists. Not cached:
// prices and availability must be current on every call.
const source: CartSource = mockCartSource;

export function validateCart(lines: CartLineInput[]): Promise<ValidatedCart> {
  return source.validateCart(lines);
}

export function createCheckoutIntent(input: CheckoutIntentInput): Promise<CheckoutIntentResult> {
  return source.createCheckoutIntent(input);
}
