"use client";
// Cart page = bag + checkout on one page (owner, plan option 3-A).
// Flow: stored lines → POST /cart/validate (prices) → form → Server Action
// creates a checkout intent → WhatsApp button with the ready message.
// Opening WhatsApp is NOT an order; the page says so before and after.

import { useActionState, useEffect, useRef, useState, useSyncExternalStore, useTransition, type FormEvent, type ReactNode } from "react";
import { PriceText } from "@/components/commerce/price-text";
import { Button, ButtonLink, buttonClass } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";
import { format } from "@/i18n/format";
import type { Dictionary } from "@/i18n/get-dictionary";
import { cx } from "@/lib/cx";
import { addPrices, countPieces } from "@/lib/domain/cart";
import {
  CHECKOUT_LIMITS,
  needsAddress,
  validateCheckoutForm,
  type CheckoutErrors,
  type CheckoutField,
  type CheckoutFieldError,
} from "@/lib/domain/checkout";
import { whatsappMessageUrl } from "@/lib/domain/whatsapp-order";
import type { Price } from "@/types/catalog";
import type { CartLineInput } from "@/types/cart";
import type { FulfillmentMethod, PaymentMethod } from "@/types/settings";
import { submitCheckout, type CheckoutState } from "./actions";
import { CartLineItem, piecesLabel } from "./cart-line-item";
import { cartActions, useCart } from "./cart-store";
import { useValidatedCart } from "./use-validated-cart";

type Props = {
  locale: Locale;
  labels: { cart: Dictionary["cart"]; checkout: Dictionary["checkout"] };
  sypSuffix: string;
  settings: {
    fulfillment_methods: FulfillmentMethod[];
    payment_methods: PaymentMethod[];
    delivery_fees: Record<FulfillmentMethod, Price>;
    /** Already localized. */
    pickup_location: string | null;
  };
};

const FIELD_ORDER: CheckoutField[] = ["name", "phone", "fulfillment_method", "city", "address", "payment_method", "notes"];

const subscribeNothing = () => () => {};

export function CartCheckout({ locale, labels, sypSuffix, settings }: Props) {
  const c = labels.cart;
  const t = labels.checkout;

  // The bag lives in localStorage: render a neutral loading state on the server.
  const hydrated = useSyncExternalStore(subscribeNothing, () => true, () => false);
  const lines = useCart();
  const validated = useValidatedCart(lines);

  const [state, formAction, pending] = useActionState<CheckoutState, FormData>(submitCheckout, { status: "idle" });
  const [, startTransition] = useTransition();
  const [submittedLines, setSubmittedLines] = useState<CartLineInput[] | null>(null);
  const idempotencyKey = useRef<string | null>(null);

  const [values, setValues] = useState({ name: "", phone: "", city: "", address: "", notes: "" });
  const [fulfillment, setFulfillment] = useState<FulfillmentMethod>(settings.fulfillment_methods[0]);
  const [payment, setPayment] = useState<PaymentMethod>(settings.payment_methods[0]);
  const [clientErrors, setClientErrors] = useState<CheckoutErrors | null>(null);

  // A created intent empties the bag (it now lives in the WhatsApp message).
  useEffect(() => {
    if (state.status === "success") {
      cartActions.clear();
      idempotencyKey.current = null;
    }
    if (state.status === "cart_changed" || state.status === "cart_empty") idempotencyKey.current = null;
  }, [state]);

  if (state.status === "success") {
    return <Success intent={state.intent} labels={t} locale={locale} />;
  }

  const serverCart =
    (state.status === "cart_changed" || state.status === "cart_empty") && submittedLines === lines ? state.cart : null;
  const cart = serverCart ?? validated.cart ?? validated.lastCart;
  const errors = clientErrors ?? (state.status === "invalid" ? state.errors : {});
  const hasProblems = !cart || cart.lines.some((line) => line.problem === "out_of_stock") || cart.removed.length > 0;

  if (!hydrated || (lines.length > 0 && !cart)) {
    return (
      <p role="status" className="py-80 text-center text-mauve-600">
        {validated.error ? c.loadError : c.loading}
      </p>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center gap-12 py-80 text-center">
        <p className="text-2xl text-plum-900">{c.empty}</p>
        <p className="text-mauve-600">{c.emptyHint}</p>
        <ButtonLink href={`/${locale}/products`} variant="plum" className="mt-8">
          {c.browse}
        </ButtonLink>
      </div>
    );
  }

  const fee = settings.delivery_fees[fulfillment];
  const total = cart ? addPrices(cart.subtotal, fee) : null;
  const withAddress = needsAddress(fulfillment);

  function update(field: keyof typeof values, value: string) {
    setValues((current) => ({ ...current, [field]: value }));
    // Editing a field clears its error; the rest stay until the next submit.
    setClientErrors((current) => (current?.[field] ? { ...current, [field]: undefined } : current));
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const check = validateCheckoutForm(
      { ...values, fulfillment_method: fulfillment, payment_method: payment },
      { fulfillment: settings.fulfillment_methods, payment: settings.payment_methods },
    );
    if (!check.ok) {
      setClientErrors(check.errors);
      const first = FIELD_ORDER.find((field) => check.errors[field]);
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
      return;
    }
    setClientErrors(null);
    idempotencyKey.current ??= crypto.randomUUID();
    setSubmittedLines(lines);

    const data = new FormData(form);
    data.set("lines", JSON.stringify(lines));
    data.set("idempotency_key", idempotencyKey.current);
    data.set("locale", locale);
    data.set("currency", document.documentElement.dataset.currency === "syp" ? "SYP" : "USD");
    startTransition(() => formAction(data));
  }

  const errorText = (error: CheckoutFieldError | undefined, field: CheckoutField) => {
    if (!error) return undefined;
    if (error === "too_long") return t.errorTooLong;
    if (error === "invalid") return field === "phone" ? t.errorPhone : t.errorChoice;
    return field === "fulfillment_method" || field === "payment_method" ? t.errorChoice : t.errorRequired;
  };

  return (
    // Phones: bag → summary → details form ending with the send button.
    // Desktop: bag + form in the main column, summary sticky beside them.
    <div className="grid gap-28 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-x-40">
        {/* Bag */}
        <section aria-labelledby="bag-title" className="min-w-0 rounded-card border border-gold-500/30 bg-card px-20 py-8 shadow-soft md:px-24 lg:col-start-1 lg:row-start-1">
          <h2 id="bag-title" className="pt-12 text-2xl text-plum-900">
            {c.title} <span className="font-sans text-sm text-mauve-600">({piecesLabel(c, countPieces(lines))})</span>
          </h2>
          {(state.status === "cart_changed" || state.status === "cart_empty") && (
            <p role="alert" className="mt-12 rounded-field bg-sale/10 px-14 py-10 text-sm font-semibold text-sale">
              {c.changed}
            </p>
          )}
          <ul aria-busy={validated.loading}>
            {cart?.lines.map((line) => (
              <CartLineItem
                key={line.variant_id}
                line={line}
                locale={locale}
                labels={c}
                sypSuffix={sypSuffix}
                maxQuantity={cart.max_quantity}
              />
            ))}
          </ul>
        </section>

        {/* Summary (sticky on desktop) */}
        <aside aria-labelledby="summary-title" className="flex flex-col gap-14 rounded-card border border-gold-500/30 bg-card p-20 shadow-soft md:p-24 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <h2 id="summary-title" className="text-2xl text-plum-900">
            {c.summary}
          </h2>
          {cart && total && (
            <dl className="flex flex-col gap-10 text-sm">
              <SummaryRow label={c.subtotal}>
                <PriceText price={cart.subtotal} sypSuffix={sypSuffix} />
              </SummaryRow>
              <SummaryRow label={`${c.delivery} · ${t.fulfillmentMethods[fulfillment]}`}>
                {fee.usd.amount === 0 ? (
                  c.deliveryFree
                ) : (
                  <>
                    <PriceText price={fee} sypSuffix={sypSuffix} />
                    {fulfillment === "shipping" && <span className="text-xs text-mauve-600"> ({c.deliveryEstimate})</span>}
                  </>
                )}
              </SummaryRow>
              <div className="mt-4 flex items-center justify-between border-t border-gold-500/30 pt-12 text-base font-bold text-plum-900">
                <dt>{c.total}</dt>
                <dd>
                  <PriceText price={total} sypSuffix={sypSuffix} className="text-xl text-plum-800" />
                </dd>
              </div>
            </dl>
          )}
          <p className="text-xs leading-[1.8] text-mauve-600">{t.notice}</p>
        </aside>

        {/* Details, ending with the send button (owner, 2026-12-02) */}
        <form
          id="checkout-form"
          noValidate
          onSubmit={onSubmit}
          aria-labelledby="checkout-title"
          className="flex min-w-0 flex-col gap-20 rounded-card border border-gold-500/30 bg-card p-20 shadow-soft md:p-24 lg:col-start-1 lg:row-start-2"
        >
          <h2 id="checkout-title" className="text-2xl text-plum-900">
            {t.title}
          </h2>

          {Object.values(errors).some(Boolean) && (
            <p role="alert" className="rounded-field bg-sale/10 px-14 py-10 text-sm font-semibold text-sale">
              {t.errorSummary}
            </p>
          )}

          <div className="grid gap-16 md:grid-cols-2">
            <TextField
              name="name"
              label={t.name}
              value={values.name}
              onChange={(value) => update("name", value)}
              error={errorText(errors.name, "name")}
              autoComplete="name"
              maxLength={CHECKOUT_LIMITS.name}
            />
            <TextField
              name="phone"
              label={t.phone}
              hint={t.phoneHint}
              value={values.phone}
              onChange={(value) => update("phone", value)}
              error={errorText(errors.phone, "phone")}
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              dir="ltr"
              maxLength={24}
            />
          </div>

          <ChoiceGroup
            name="fulfillment_method"
            legend={t.fulfillment}
            error={errorText(errors.fulfillment_method, "fulfillment_method")}
            value={fulfillment}
            onChange={(value) => setFulfillment(value as FulfillmentMethod)}
            options={settings.fulfillment_methods.map((method) => {
              const methodFee = settings.delivery_fees[method];
              return {
                value: method,
                label: t.fulfillmentMethods[method],
                aside:
                  methodFee.usd.amount === 0 ? (
                    c.deliveryFree
                  ) : (
                    <>
                      <PriceText price={methodFee} sypSuffix={sypSuffix} />
                      {method === "shipping" && <span className="font-normal"> ({c.deliveryEstimate})</span>}
                    </>
                  ),
              };
            })}
          />
          {fulfillment === "pickup" && settings.pickup_location && (
            <p className="-mt-8 rounded-field bg-nude-100 px-14 py-10 text-sm text-plum-900">
              <strong className="font-semibold">{t.pickupAt}</strong> {settings.pickup_location}
            </p>
          )}

          {withAddress && (
            <div className="grid gap-16 md:grid-cols-[1fr_2fr]">
              <TextField
                name="city"
                label={t.city}
                value={values.city}
                onChange={(value) => update("city", value)}
                error={errorText(errors.city, "city")}
                autoComplete="address-level2"
                maxLength={CHECKOUT_LIMITS.city}
              />
              <TextField
                name="address"
                label={t.address}
                hint={t.addressHint}
                value={values.address}
                onChange={(value) => update("address", value)}
                error={errorText(errors.address, "address")}
                autoComplete="street-address"
                maxLength={CHECKOUT_LIMITS.address}
              />
            </div>
          )}

          <ChoiceGroup
            name="payment_method"
            legend={t.payment}
            error={errorText(errors.payment_method, "payment_method")}
            value={payment}
            onChange={(value) => setPayment(value as PaymentMethod)}
            options={settings.payment_methods.map((method) => ({ value: method, label: t.paymentMethods[method] }))}
          />
          {payment === "sham_cash" && <p className="-mt-8 text-sm text-mauve-600">{t.shamCashHint}</p>}

          <TextField
            name="notes"
            label={`${t.notes} ${t.optional}`}
            value={values.notes}
            onChange={(value) => update("notes", value)}
            error={errorText(errors.notes, "notes")}
            multiline
            maxLength={CHECKOUT_LIMITS.notes}
          />

          {/* Send: total + a large full-width button + the reminder, right after the last field. */}
          <div className="flex flex-col gap-12 border-t border-gold-500/40 pt-20">
            {total && (
              <p className="flex items-center justify-between text-base font-bold text-plum-900">
                <span>{c.total}</span>
                <PriceText price={total} sypSuffix={sypSuffix} className="text-xl text-plum-800" />
              </p>
            )}
            {state.status === "error" && (
              <p role="alert" className="text-sm font-semibold text-sale">
                {t.errorGeneric}
              </p>
            )}
            {hasProblems && (
              <p className="text-sm font-semibold text-sale">{c.problemOutOfStock}</p>
            )}
            <Button
              type="submit"
              size="lg"
              variant="plum"
              disabled={pending || validated.loading || hasProblems}
              className="min-h-60 w-full text-lg shadow-lift"
            >
              <WhatsAppGlyph />
              {pending ? t.submitting : t.submit}
            </Button>
            <p className="text-center text-xs leading-[1.8] text-mauve-600">{t.notice}</p>
          </div>
        </form>
    </div>
  );
}

function SummaryRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-12">
      <dt className="text-mauve-600">{label}</dt>
      <dd className="font-semibold text-plum-900">{children}</dd>
    </div>
  );
}

type TextFieldProps = {
  name: CheckoutField;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  hint?: string;
  multiline?: boolean;
  maxLength: number;
  type?: "text" | "tel";
  inputMode?: "text" | "tel";
  autoComplete?: string;
  dir?: "ltr";
};

const fieldClass =
  "w-full rounded-field border bg-ivory px-14 py-12 text-base text-plum-900 transition-colors placeholder:text-mauve-600/60 focus-visible:border-plum-700 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-plum-700/40";

function TextField({ name, label, value, onChange, error, hint, multiline, maxLength, type = "text", inputMode, autoComplete, dir }: TextFieldProps) {
  const id = `checkout-${name}`;
  const describedBy = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(" ") || undefined;
  const shared = {
    id,
    name,
    value,
    maxLength,
    dir,
    "aria-invalid": error ? true : undefined,
    "aria-describedby": describedBy,
    className: cx(fieldClass, error ? "border-sale" : "border-border-strong", dir === "ltr" && "text-start rtl:text-end"),
  };

  return (
    <div className="flex flex-col gap-6">
      <label htmlFor={id} className="text-sm font-semibold text-plum-900">
        {label}
      </label>
      {multiline ? (
        <textarea {...shared} rows={3} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input {...shared} type={type} inputMode={inputMode} autoComplete={autoComplete} onChange={(event) => onChange(event.target.value)} />
      )}
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-mauve-600">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-xs font-semibold text-sale">
          {error}
        </p>
      )}
    </div>
  );
}

function ChoiceGroup({
  name,
  legend,
  options,
  value,
  onChange,
  error,
}: {
  name: CheckoutField;
  legend: string;
  options: { value: string; label: string; aside?: ReactNode }[];
  value: string;
  onChange: (value: string) => void;
  error?: string;
}) {
  return (
    <fieldset aria-describedby={error ? `${name}-error` : undefined} className="flex flex-col gap-10">
      <legend className="mb-10 text-sm font-semibold text-plum-900">{legend}</legend>
      <div className="grid gap-10 sm:grid-cols-3">
        {options.map((option) => (
          <label key={option.value} className="cursor-pointer">
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            <span
              className={cx(
                "flex h-full min-h-56 flex-col justify-center gap-2 rounded-field border border-border-strong bg-ivory px-14 py-10 text-sm transition",
                "hover:border-plum-900 peer-checked:border-gold-500 peer-checked:bg-nude-100 peer-checked:ring-2 peer-checked:ring-gold-500/60",
                "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-plum-700",
              )}
            >
              <span className="font-semibold text-plum-900">{option.label}</span>
              {option.aside && <span className="text-xs font-semibold text-gold-700">{option.aside}</span>}
            </span>
          </label>
        ))}
      </div>
      {error && (
        <p id={`${name}-error`} className="text-xs font-semibold text-sale">
          {error}
        </p>
      )}
    </fieldset>
  );
}

function Success({
  intent,
  labels: t,
  locale,
}: {
  intent: Extract<CheckoutState, { status: "success" }>["intent"];
  labels: Dictionary["checkout"];
  locale: Locale;
}) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  useEffect(() => headingRef.current?.focus(), []);

  return (
    <section aria-labelledby="success-title" className="mx-auto flex w-full max-w-640 flex-col gap-18 rounded-card border border-gold-500/30 bg-card p-24 text-center shadow-soft md:p-36">
      <h2 id="success-title" ref={headingRef} tabIndex={-1} className="text-3xl text-plum-900 focus:outline-none">
        {t.successTitle}
      </h2>
      <p className="text-mauve-600">
        {format(t.successText, { reference: "⁨" + intent.reference + "⁩" })}
      </p>
      <a
        href={whatsappMessageUrl(intent.whatsapp_number, intent.whatsapp_message)}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonClass({ variant: "gold", size: "lg", className: "self-center" })}
      >
        <WhatsAppGlyph />
        {t.send}
      </a>
      <p className="rounded-field bg-nude-100 px-14 py-10 text-sm font-semibold text-plum-900">{t.notice}</p>
      <details className="text-start">
        <summary className="cursor-pointer text-sm font-semibold text-plum-700">{t.preview}</summary>
        <pre className="mt-10 rounded-field bg-ivory p-14 font-sans text-sm leading-[1.8] whitespace-pre-wrap text-plum-900">
          {intent.whatsapp_message}
        </pre>
      </details>
      <ButtonLink href={`/${locale}/products`} variant="outline" className="self-center">
        {t.backToShop}
      </ButtonLink>
    </section>
  );
}

function WhatsAppGlyph() {
  return (
    <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.5 12a8.5 8.5 0 0 1-12.6 7.4L3.5 20.5l1.2-4.3A8.5 8.5 0 1 1 20.5 12z" />
    </svg>
  );
}
