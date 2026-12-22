import type { PublicSettings } from "@/types/settings";
import { mockPrice } from "./money";

/** Store's public contact details as provided by the owner (2026-11-23). */
export const mockPublicSettings: PublicSettings = {
  whatsapp_number: "963981021497",
  contact_email: "info@veerlastore.com",
  social: {
    instagram: "https://www.instagram.com/veerlastore",
    facebook: "https://www.facebook.com/share/1CJWbmjX9m/",
    tiktok: null,
  },
  payment_methods: ["sham_cash", "cash_on_delivery"],
  fulfillment_methods: ["pickup", "home_delivery", "shipping"],
  // Owner's defaults (D-003): pickup free, home delivery $1.00, shipping ~$2.50.
  delivery_fees: {
    pickup: mockPrice(0),
    home_delivery: mockPrice(100),
    shipping: mockPrice(250),
  },
  // PLACEHOLDER until the owner sends the market address.
  pickup_location: {
    ar: "محل VEERLA بالسوق (العنوان التفصيلي بيوصلك عالواتساب)",
    en: "VEERLA shop at the market (full address sent on WhatsApp)",
  },
  // SAMPLE shortcuts until the owner picks her own.
  popular_searches: [
    { ar: "بيجامات", en: "Pajamas" },
    { ar: "طقم هودي", en: "Hoodie set" },
    { ar: "فليس تركي", en: "Turkish fleece" },
    { ar: "قطن تركي", en: "Turkish cotton" },
    { ar: "كحلي", en: "Navy" },
    { ar: "وردي", en: "Pink" },
  ],
  returns_window_hours: 48,
  // Owner (2026-12-20): 5 / 10 / 15 % repeated to fill the wheel, valid 48 hours.
  lucky_wheel: {
    enabled: true,
    segments: [5, 10, 15, 5, 10, 15, 5, 10, 15, 5, 10, 15],
    valid_hours: 48,
    auto_open_after_seconds: 8,
    exclude_offer_items: true,
  },
};
