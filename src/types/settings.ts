// Public store settings (dashboard → Laravel → GET /settings/public).
// Mirrors BACKEND_REQUIREMENTS.md §9. snake_case on purpose.

import type { Localized, Price } from "./catalog";

export type PaymentMethod = "sham_cash" | "cash_on_delivery";
export type FulfillmentMethod = "pickup" | "home_delivery" | "shipping";

export const PAYMENT_METHODS: readonly PaymentMethod[] = ["sham_cash", "cash_on_delivery"];
export const FULFILLMENT_METHODS: readonly FulfillmentMethod[] = ["pickup", "home_delivery", "shipping"];

/** Lucky wheel, controlled from the dashboard (D-013). */
export type LuckyWheelSettings = {
  /** Show or hide the wheel on the storefront. */
  enabled: boolean;
  /**
   * Discount percent of each slice, clockwise from the top. Every slice has the
   * same chance, so repeating a value weights it (e.g. 5,10,15 × 4 = 12 slices).
   */
  segments: number[];
  /** Hours a won discount stays valid (owner: 48). */
  valid_hours: number;
  /** Open the wheel by itself this many seconds into a first visit; null = only from its button. */
  auto_open_after_seconds: number | null;
  /** Leave pieces already on offer out of the discount (no stacking). */
  exclude_offer_items: boolean;
};

export type PublicSettings = {
  /** E.164 without "+", ready for https://wa.me/<number>. */
  whatsapp_number: string;
  /** Public contact address shown in the footer; null = hidden. */
  contact_email: string | null;
  social: {
    instagram: string | null;
    facebook: string | null;
    tiktok: string | null;
  };
  /** Only the methods the owner has enabled, in display order. */
  payment_methods: PaymentMethod[];
  fulfillment_methods: FulfillmentMethod[];
  /**
   * Default delivery fee charged to the customer per method (USD source, SYP derived).
   * The owner may change it on the confirmed order; shipping is shown as an estimate.
   */
  delivery_fees: Record<FulfillmentMethod, Price>;
  /** Fixed market location for pickup; null when not configured. */
  pickup_location: Localized | null;
  /** Owner-picked search shortcuts shown in the search panel and on "no results". */
  popular_searches: Localized[];
  /** Return window after the customer receives the order; null = returns not accepted. */
  returns_window_hours: number | null;
  lucky_wheel: LuckyWheelSettings;
};
