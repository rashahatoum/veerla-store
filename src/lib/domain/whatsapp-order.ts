import type { CurrencyCode, Price } from "@/types/catalog";
import type { CheckoutCustomer } from "@/types/cart";
import type { FulfillmentMethod, PaymentMethod } from "@/types/settings";
import { formatMoney } from "./money";

// Builds the WhatsApp order text. In production Laravel returns this text with
// the checkout intent; the mock API uses this function. All values reaching it
// were already validated and cleaned (see checkout.ts → cleanText).

export type OrderMessageLabels = {
  title: string;
  reference: string;
  items: string;
  size: string;
  subtotal: string;
  /** "VEERLA lucky wheel discount ({percent}%)" */
  luckyWheel: string;
  delivery: string;
  deliveryEstimate: string;
  total: string;
  name: string;
  phone: string;
  fulfillment: string;
  pickupAt: string;
  city: string;
  address: string;
  payment: string;
  notes: string;
  closing: string;
  sypSuffix: string;
  fulfillmentMethods: Record<FulfillmentMethod, string>;
  paymentMethods: Record<PaymentMethod, string>;
};

export type OrderMessageData = {
  reference: string;
  currency: CurrencyCode;
  lines: { name: string; color: string; size: string; quantity: number; line_total: Price }[];
  subtotal: Price;
  /** Lucky wheel discount (D-013), already computed by the API. */
  discount: { percent: number; amount: Price } | null;
  delivery_fee: Price;
  total: Price;
  customer: CheckoutCustomer;
  fulfillment_method: FulfillmentMethod;
  payment_method: PaymentMethod;
  pickup_location: string | null;
  notes: string | null;
};

export function buildOrderMessage(data: OrderMessageData, t: OrderMessageLabels): string {
  const money = (price: Price) =>
    formatMoney(data.currency === "SYP" ? price.syp : price.usd, t.sypSuffix);

  const items = data.lines.map(
    (line, index) =>
      `${index + 1}. ${line.name} · ${line.color} · ${t.size} ${line.size} × ${line.quantity} — ${money(line.line_total)}`,
  );

  const method = t.fulfillmentMethods[data.fulfillment_method];
  const deliveryLabel =
    data.fulfillment_method === "shipping" ? `${t.delivery} (${method}, ${t.deliveryEstimate})` : `${t.delivery} (${method})`;

  const customer = [
    `${t.name}: ${data.customer.name}`,
    `${t.phone}: ${data.customer.phone}`,
    `${t.fulfillment}: ${method}`,
    ...(data.fulfillment_method === "pickup" && data.pickup_location ? [`${t.pickupAt}: ${data.pickup_location}`] : []),
    ...(data.customer.city ? [`${t.city}: ${data.customer.city}`] : []),
    ...(data.customer.address ? [`${t.address}: ${data.customer.address}`] : []),
    `${t.payment}: ${t.paymentMethods[data.payment_method]}`,
    ...(data.notes ? [`${t.notes}: ${data.notes}`] : []),
  ];

  return [
    `*${t.title}*`,
    `${t.reference}: ${data.reference}`,
    "",
    `${t.items}:`,
    ...items,
    "",
    `${t.subtotal}: ${money(data.subtotal)}`,
    ...(data.discount
      ? [`${t.luckyWheel.replace("{percent}", String(data.discount.percent))}: -${money(data.discount.amount)}`]
      : []),
    `${deliveryLabel}: ${money(data.delivery_fee)}`,
    `*${t.total}: ${money(data.total)}*`,
    "",
    ...customer,
    "",
    t.closing,
  ].join("\n");
}

/** Click-to-chat link with the message pre-filled. */
export function whatsappMessageUrl(number: string, message: string): string {
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
