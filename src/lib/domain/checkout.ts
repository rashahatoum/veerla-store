import type { CheckoutCustomer } from "@/types/cart";
import type { FulfillmentMethod, PaymentMethod } from "@/types/settings";

// Server-side validation of the checkout form (pure, no framework imports).
// The same rules must exist in Laravel; the browser only mirrors them for UX.

export const CHECKOUT_LIMITS = {
  name: 60,
  city: 60,
  address: 200,
  notes: 300,
} as const;

export type CheckoutField = "name" | "phone" | "city" | "address" | "fulfillment_method" | "payment_method" | "notes";
export type CheckoutFieldError = "required" | "too_long" | "invalid";
export type CheckoutErrors = Partial<Record<CheckoutField, CheckoutFieldError>>;

export type CheckoutFormValues = {
  customer: CheckoutCustomer;
  fulfillment_method: FulfillmentMethod;
  payment_method: PaymentMethod;
  notes: string | null;
};

/** Raw text values as they come from the form. */
export type CheckoutFormInput = Partial<Record<CheckoutField, string>>;

/** Fulfillment methods that need a delivery address. */
export function needsAddress(method: FulfillmentMethod): boolean {
  return method !== "pickup";
}

/**
 * Collapses whitespace and removes control/invisible characters so the text is
 * safe to place in a WhatsApp message (no injected lines, no bidi tricks).
 */
export function cleanText(value: string | undefined): string {
  return (value ?? "")
    .normalize("NFC")
    .replace(/[\u0000-\u001F\u007F-\u009F​-‏‪-‮⁦-⁩]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/** Arabic-Indic and Persian digits → Latin (owner rule: Latin digits everywhere). */
export function toLatinDigits(value: string): string {
  return value
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0));
}

/**
 * Keeps a leading "+" and the digits. Accepts local ("0991 234 567") and
 * international ("+963 991 234 567") formats; 8–15 digits (E.164 maximum).
 */
export function normalizePhone(value: string | undefined): string | null {
  const text = toLatinDigits(cleanText(value));
  if (!/^\+?[\d\s\-().]+$/.test(text)) return null;
  const digits = text.replace(/\D/g, "");
  if (digits.length < 8 || digits.length > 15) return null;
  return text.startsWith("+") ? `+${digits}` : digits;
}

export function validateCheckoutForm(
  input: CheckoutFormInput,
  enabled: { fulfillment: readonly FulfillmentMethod[]; payment: readonly PaymentMethod[] },
): { ok: true; value: CheckoutFormValues } | { ok: false; errors: CheckoutErrors } {
  const errors: CheckoutErrors = {};

  const name = cleanText(input.name);
  if (!name) errors.name = "required";
  else if (name.length > CHECKOUT_LIMITS.name) errors.name = "too_long";

  const rawPhone = cleanText(input.phone);
  const phone = normalizePhone(rawPhone);
  if (!rawPhone) errors.phone = "required";
  else if (!phone) errors.phone = "invalid";

  const fulfillment = enabled.fulfillment.find((method) => method === input.fulfillment_method);
  if (!fulfillment) errors.fulfillment_method = input.fulfillment_method ? "invalid" : "required";

  const payment = enabled.payment.find((method) => method === input.payment_method);
  if (!payment) errors.payment_method = input.payment_method ? "invalid" : "required";

  const withAddress = fulfillment ? needsAddress(fulfillment) : false;
  const city = cleanText(input.city);
  const address = cleanText(input.address);
  if (withAddress) {
    if (!city) errors.city = "required";
    else if (city.length > CHECKOUT_LIMITS.city) errors.city = "too_long";
    if (!address) errors.address = "required";
    else if (address.length > CHECKOUT_LIMITS.address) errors.address = "too_long";
  }

  const notes = cleanText(input.notes);
  if (notes.length > CHECKOUT_LIMITS.notes) errors.notes = "too_long";

  if (Object.keys(errors).length > 0 || !fulfillment || !payment || !phone) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    value: {
      customer: {
        name,
        phone,
        city: withAddress ? city : null,
        address: withAddress ? address : null,
      },
      fulfillment_method: fulfillment,
      payment_method: payment,
      notes: notes || null,
    },
  };
}
