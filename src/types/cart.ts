// Cart + checkout DTOs mirroring BACKEND_REQUIREMENTS.md §9
// (POST /cart/validate, POST /checkout-intents). snake_case on purpose.

import type { Availability, Color, Localized, Price, ProductImage } from "./catalog";
import type { FulfillmentMethod, PaymentMethod } from "./settings";

/** What the browser stores: identity + quantity only, never prices. */
export type CartLineInput = {
  variant_id: number;
  quantity: number;
};

/**
 * Why a line cannot be ordered as is:
 * - not_found: the product/variant no longer exists or is unpublished.
 * - out_of_stock: the variant is sold out.
 * - quantity_capped: quantity was above the per-line maximum and was lowered.
 */
export type CartLineProblem = "not_found" | "out_of_stock" | "quantity_capped";

export type ValidatedCartLine = {
  variant_id: number;
  /** Quantity the API accepts (may be lower than requested, see `problem`). */
  quantity: number;
  product: { slug: string; name: Localized };
  color: Color;
  size: string;
  image: ProductImage;
  /** Current price of one piece (offer price while an offer is active). */
  unit_price: Price;
  /** unit_price × quantity, computed by the API. */
  line_total: Price;
  availability: Availability;
  /** The piece is on an active offer (lucky wheel discount may leave it out). */
  on_offer: boolean;
  problem: CartLineProblem | null;
};

export type ValidatedCart = {
  /** Lines that still exist, in the order sent. Unknown variants are listed in `removed`. */
  lines: ValidatedCartLine[];
  /** Variant ids that no longer exist (the browser should drop them). */
  removed: number[];
  /** Sum of line totals of orderable lines (problem null or quantity_capped). */
  subtotal: Price;
  /** Highest quantity allowed per line. */
  max_quantity: number;
};

export type CheckoutCustomer = {
  name: string;
  phone: string;
  /** Required for home_delivery and shipping, null for pickup. */
  city: string | null;
  address: string | null;
};

/** POST /checkout-intents body. */
export type CheckoutIntentInput = {
  /** Client-generated id; the same id twice returns the same intent (double submit). */
  idempotency_key: string;
  locale: "ar" | "en";
  /** Currency the shopper was viewing; the WhatsApp message uses it. */
  display_currency: "USD" | "SYP";
  lines: CartLineInput[];
  customer: CheckoutCustomer;
  fulfillment_method: FulfillmentMethod;
  payment_method: PaymentMethod;
  notes: string | null;
  /** Signed token from POST /lucky-wheel/spin, if the shopper won (D-013). The API re-checks it. */
  lucky_wheel_token: string | null;
};

/**
 * POST /checkout-intents outcome. 422 with the re-validated cart when a line was
 * removed or sold out since the shopper saw it, so the UI can show what changed.
 */
export type CheckoutIntentResult =
  | { ok: true; intent: CheckoutIntent }
  | { ok: false; error: "cart_empty" | "cart_changed"; cart: ValidatedCart };

/** POST /checkout-intents response. An intent is NOT an order and reserves no stock. */
export type CheckoutIntent = {
  reference: string;
  status: "pending";
  subtotal: Price;
  delivery_fee: Price;
  /** Lucky wheel discount applied (zero when none). */
  discount: Price;
  /** Percent of the applied lucky wheel discount, null when none. */
  lucky_wheel_percent: number | null;
  /** subtotal − discount + delivery_fee. */
  total: Price;
  /** Ready-to-send WhatsApp text, built by the API. */
  whatsapp_message: string;
  /** E.164 without "+". */
  whatsapp_number: string;
};
