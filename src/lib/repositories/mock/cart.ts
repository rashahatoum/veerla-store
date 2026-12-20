import ar from "@/i18n/dictionaries/ar.json";
import en from "@/i18n/dictionaries/en.json";
import { addPrices, MAX_QUANTITY, multiplyPrice, ZERO_PRICE } from "@/lib/domain/cart";
import { localize } from "@/lib/domain/localize";
import { isWinActive, luckyWheelDiscount, subtractPrice } from "@/lib/domain/lucky-wheel";
import { buildOrderMessage, type OrderMessageLabels } from "@/lib/domain/whatsapp-order";
import { mockLuckyWheelSource } from "./lucky-wheel";
import { mockProductDetails } from "@/mocks/product-details";
import { mockPublicSettings } from "@/mocks/settings";
import type { CheckoutIntent, ValidatedCart, ValidatedCartLine } from "@/types/cart";
import type { CartSource } from "../types";

// Stand-in for Laravel's POST /cart/validate and POST /checkout-intents.
// Prices, availability and totals always come from here, never from the browser.

const variantIndex = new Map(
  mockProductDetails.flatMap((product) =>
    product.variants.map((variant) => {
      const gallery = product.colors.find((item) => item.color.id === variant.color_id)!;
      const size = product.sizes.find((item) => item.id === variant.size_id)!;
      return [variant.id, { product, variant, color: gallery.color, image: gallery.images[0], size: size.label }] as const;
    }),
  ),
);

/** Same key twice (double click, retry) → same intent, like an Idempotency-Key. */
const intentsByKey = new Map<string, CheckoutIntent>();

function messageLabels(locale: "ar" | "en"): OrderMessageLabels {
  const dict = locale === "en" ? en : ar;
  return {
    ...dict.whatsappOrder,
    sypSuffix: dict.money.sypSuffix,
    fulfillmentMethods: dict.checkout.fulfillmentMethods,
    paymentMethods: dict.checkout.paymentMethods,
  };
}

export const mockCartSource: CartSource = {
  async validateCart(input) {
    const lines: ValidatedCartLine[] = [];
    const removed: number[] = [];

    for (const { variant_id, quantity } of input) {
      const entry = variantIndex.get(variant_id);
      if (!entry) {
        removed.push(variant_id);
        continue;
      }
      const accepted = Math.min(quantity, MAX_QUANTITY);
      const soldOut = entry.variant.availability === "out_of_stock";
      lines.push({
        variant_id,
        quantity: accepted,
        product: { slug: entry.product.slug, name: entry.product.name },
        color: entry.color,
        size: entry.size,
        image: entry.image,
        unit_price: entry.product.price,
        line_total: multiplyPrice(entry.product.price, accepted),
        availability: entry.variant.availability,
        on_offer: entry.product.compare_at_price !== null,
        problem: soldOut ? "out_of_stock" : accepted < quantity ? "quantity_capped" : null,
      });
    }

    const orderable = lines.filter((line) => line.problem !== "out_of_stock" && line.problem !== "not_found");
    return {
      lines,
      removed,
      subtotal: addPrices(...orderable.map((line) => line.line_total)),
      max_quantity: MAX_QUANTITY,
    } satisfies ValidatedCart;
  },

  async createCheckoutIntent(input) {
    const existing = intentsByKey.get(input.idempotency_key);
    if (existing) return { ok: true, intent: existing };

    const cart = await this.validateCart(input.lines);
    if (cart.lines.length === 0) return { ok: false, error: "cart_empty", cart };
    if (cart.removed.length > 0 || cart.lines.some((line) => line.problem !== null)) {
      return { ok: false, error: "cart_changed", cart };
    }

    const settings = mockPublicSettings;
    const deliveryFee = settings.delivery_fees[input.fulfillment_method] ?? ZERO_PRICE;
    // Lucky wheel: a valid, unexpired, signed token only; the percent comes from the token.
    const win = input.lucky_wheel_token ? await mockLuckyWheelSource.readToken(input.lucky_wheel_token) : null;
    const wheelPercent = win && settings.lucky_wheel.enabled && isWinActive(win.expires_at, Date.now()) ? win.percent : null;
    const discount = wheelPercent
      ? luckyWheelDiscount(cart.lines, wheelPercent, settings.lucky_wheel.exclude_offer_items)
      : ZERO_PRICE;
    const total = addPrices(subtractPrice(cart.subtotal, discount), deliveryFee);
    const reference = `VR-${String(Date.now() % 100000).padStart(5, "0")}`;

    const whatsapp_message = buildOrderMessage(
      {
        reference,
        currency: input.display_currency,
        lines: cart.lines.map((line) => ({
          name: localize(line.product.name, input.locale),
          color: localize(line.color.name, input.locale),
          size: line.size,
          quantity: line.quantity,
          line_total: line.line_total,
        })),
        subtotal: cart.subtotal,
        discount: wheelPercent ? { percent: wheelPercent, amount: discount } : null,
        delivery_fee: deliveryFee,
        total,
        customer: input.customer,
        fulfillment_method: input.fulfillment_method,
        payment_method: input.payment_method,
        pickup_location: settings.pickup_location ? localize(settings.pickup_location, input.locale) : null,
        notes: input.notes,
      },
      messageLabels(input.locale),
    );

    const intent: CheckoutIntent = {
      reference,
      status: "pending",
      subtotal: cart.subtotal,
      delivery_fee: deliveryFee,
      discount,
      lucky_wheel_percent: wheelPercent,
      total,
      whatsapp_message,
      whatsapp_number: settings.whatsapp_number,
    };
    intentsByKey.set(input.idempotency_key, intent);
    return { ok: true, intent };
  },
};
