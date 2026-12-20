"use server";
// Server Actions for the cart page. The browser only sends variant ids and
// quantities; prices, availability, fees and the WhatsApp text are computed
// on the server (mock today, Laravel later).

import { cookies } from "next/headers";
import { isLocale } from "@/i18n/config";
import { LUCKY_WHEEL_COOKIE } from "@/features/lucky-wheel/cookie";
import { sanitizeCartLines } from "@/lib/domain/cart";
import { validateCheckoutForm, type CheckoutErrors, type CheckoutField } from "@/lib/domain/checkout";
import { createCheckoutIntent, validateCart } from "@/lib/repositories/cart";
import { getPublicSettings } from "@/lib/repositories/settings";
import type { CheckoutIntent, ValidatedCart } from "@/types/cart";

/** POST /cart/validate */
export async function validateCartAction(lines: unknown): Promise<ValidatedCart> {
  return validateCart(sanitizeCartLines(lines));
}

export type CheckoutState =
  | { status: "idle" }
  | { status: "invalid"; errors: CheckoutErrors }
  | { status: "cart_empty" | "cart_changed"; cart: ValidatedCart }
  | { status: "error" }
  | { status: "success"; intent: CheckoutIntent };

const FIELDS: CheckoutField[] = ["name", "phone", "city", "address", "fulfillment_method", "payment_method", "notes"];
const KEY_PATTERN = /^[A-Za-z0-9-]{8,64}$/;

function text(formData: FormData, name: string): string | undefined {
  const value = formData.get(name);
  // Hard cap before any processing; the domain rules apply the real limits.
  return typeof value === "string" ? value.slice(0, 1000) : undefined;
}

/** POST /checkout-intents — used with useActionState on the cart page. */
export async function submitCheckout(_previous: CheckoutState, formData: FormData): Promise<CheckoutState> {
  const settings = await getPublicSettings();

  const input = Object.fromEntries(FIELDS.map((field) => [field, text(formData, field)]));
  const form = validateCheckoutForm(input, {
    fulfillment: settings.fulfillment_methods,
    payment: settings.payment_methods,
  });
  if (!form.ok) return { status: "invalid", errors: form.errors };

  const locale = text(formData, "locale");
  const key = text(formData, "idempotency_key");
  if (!locale || !isLocale(locale) || !key || !KEY_PATTERN.test(key)) return { status: "error" };

  let lines: unknown;
  try {
    lines = JSON.parse(text(formData, "lines") ?? "[]");
  } catch {
    return { status: "error" };
  }

  try {
    // The won discount travels as the signed httpOnly cookie, never as a form field.
    const wheelToken = (await cookies()).get(LUCKY_WHEEL_COOKIE)?.value ?? null;
    const result = await createCheckoutIntent({
      idempotency_key: key,
      locale,
      display_currency: text(formData, "currency") === "SYP" ? "SYP" : "USD",
      lines: sanitizeCartLines(lines),
      ...form.value,
      lucky_wheel_token: wheelToken,
    });
    return result.ok ? { status: "success", intent: result.intent } : { status: result.error, cart: result.cart };
  } catch {
    return { status: "error" };
  }
}
