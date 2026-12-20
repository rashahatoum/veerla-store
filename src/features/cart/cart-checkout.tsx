"use client";
// Bag + checkout (owner, plan option 3-A). Shown in the checkout window
// (checkout-dialog.tsx, owner 2026-12-20) and on the /cart page for direct links.
// Flow: stored lines → POST /cart/validate (prices) → checkout in steps
// (contact → delivery → payment → send via WhatsApp, owner D-010) → Server
// Action creates a checkout intent → WhatsApp button with the ready message.
// Opening WhatsApp is NOT an order; the page says so before and after.
//
// The steps are presentation only: every field stays mounted inside one form
// (inactive steps are `hidden`), the same domain validation runs per step and
// again on submit, and the Server Action is unchanged.

import {
  useActionState,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  useTransition,
  type FormEvent,
  type ReactNode,
} from "react";
import { PriceText } from "@/components/commerce/price-text";
import { Button, ButtonLink, buttonClass } from "@/components/ui/button";
import type { Locale } from "@/i18n/config";
import { format } from "@/i18n/format";
import type { Dictionary } from "@/i18n/get-dictionary";
import { cx } from "@/lib/cx";
import { addPrices, countPieces } from "@/lib/domain/cart";
import { isWinActive, luckyWheelDiscount, subtractPrice } from "@/lib/domain/lucky-wheel";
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
import { useNow, useWheelWin } from "@/features/lucky-wheel/wheel-store";

type Props = {
  /** Price the bag only while visible (the checkout window passes its open state). */
  active?: boolean;
  locale: Locale;
  labels: { cart: Dictionary["cart"]; checkout: Dictionary["checkout"]; luckyWheel: Dictionary["luckyWheel"] };
  sypSuffix: string;
  settings: {
    fulfillment_methods: FulfillmentMethod[];
    payment_methods: PaymentMethod[];
    delivery_fees: Record<FulfillmentMethod, Price>;
    /** Already localized. */
    pickup_location: string | null;
    /** Lucky wheel rules for the on-screen estimate (the API applies the real discount). */
    lucky_wheel: { enabled: boolean; exclude_offer_items: boolean };
  };
};

const FIELD_ORDER: CheckoutField[] = ["name", "phone", "fulfillment_method", "city", "address", "payment_method", "notes"];

/** Checkout steps and the fields each one owns. The last step reviews and sends. */
const STEPS = [
  { id: "contact", fields: ["name", "phone"] },
  { id: "delivery", fields: ["fulfillment_method", "city", "address"] },
  { id: "payment", fields: ["payment_method", "notes"] },
  { id: "send", fields: [] },
] as const satisfies readonly { id: string; fields: readonly CheckoutField[] }[];

type StepId = (typeof STEPS)[number]["id"];
const LAST_STEP = STEPS.length - 1;

const stepOfField = (field: CheckoutField) =>
  Math.max(0, STEPS.findIndex((step) => (step.fields as readonly CheckoutField[]).includes(field)));

const subscribeNothing = () => () => {};

export function CartCheckout({ active = true, locale, labels, sypSuffix, settings }: Props) {
  const c = labels.cart;
  const t = labels.checkout;

  // The bag lives in localStorage: render a neutral loading state on the server.
  const hydrated = useSyncExternalStore(subscribeNothing, () => true, () => false);
  const lines = useCart();
  const validated = useValidatedCart(lines, active);

  const [state, formAction, pending] = useActionState<CheckoutState, FormData>(submitCheckout, { status: "idle" });
  const [, startTransition] = useTransition();
  const [submittedLines, setSubmittedLines] = useState<CartLineInput[] | null>(null);
  const idempotencyKey = useRef<string | null>(null);

  const [values, setValues] = useState({ name: "", phone: "", city: "", address: "", notes: "" });
  const [fulfillment, setFulfillment] = useState<FulfillmentMethod>(settings.fulfillment_methods[0]);
  const [payment, setPayment] = useState<PaymentMethod>(settings.payment_methods[0]);
  const [clientErrors, setClientErrors] = useState<CheckoutErrors | null>(null);
  const [step, setStep] = useState(0);
  // Lucky wheel win remembered by the browser: display estimate only (D-013).
  const win = useWheelWin();
  const now = useNow();

  // Server-side validation failed: go back to the step that holds the first error
  // (adjusting state while rendering, React's pattern for "state from a new value").
  const [seenState, setSeenState] = useState(state);
  if (state !== seenState) {
    setSeenState(state);
    if (state.status === "invalid") {
      const first = FIELD_ORDER.find((field) => state.errors[field]);
      if (first) setStep(stepOfField(first));
    }
  }

  // A created intent empties the bag (it now lives in the WhatsApp message).
  useEffect(() => {
    if (state.status === "success") {
      cartActions.clear();
      idempotencyKey.current = null;
    }
    if (state.status === "cart_changed" || state.status === "cart_empty") idempotencyKey.current = null;
  }, [state]);

  // Move focus to the new step's title (not on first render: never steal focus on load).
  const stepTitleRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    stepTitleRef.current?.focus();
  }, [step]);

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
      <p role="status" className="py-80 text-center text-ink-muted">
        {validated.error ? c.loadError : c.loading}
      </p>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="flex flex-col items-center gap-12 py-80 text-center">
        <p className="text-h3 text-ink">{c.empty}</p>
        <p className="text-ink-muted">{c.emptyHint}</p>
        <ButtonLink href={`/${locale}/products`} className="mt-8">
          {c.browse}
        </ButtonLink>
      </div>
    );
  }

  const fee = settings.delivery_fees[fulfillment];
  const wheelPercent =
    settings.lucky_wheel.enabled && win && now > 0 && isWinActive(win.expires_at, now) ? win.percent : null;
  const discount =
    cart && wheelPercent ? luckyWheelDiscount(cart.lines, wheelPercent, settings.lucky_wheel.exclude_offer_items) : null;
  const total = cart ? addPrices(discount ? subtractPrice(cart.subtotal, discount) : cart.subtotal, fee) : null;
  const withAddress = needsAddress(fulfillment);
  const current: StepId = STEPS[step].id;

  function update(field: keyof typeof values, value: string) {
    setValues((previous) => ({ ...previous, [field]: value }));
    // Editing a field clears its error; the rest stay until the next check.
    setClientErrors((previous) => (previous?.[field] ? { ...previous, [field]: undefined } : previous));
  }

  function check() {
    return validateCheckoutForm(
      { ...values, fulfillment_method: fulfillment, payment_method: payment },
      { fulfillment: settings.fulfillment_methods, payment: settings.payment_methods },
    );
  }

  function focusField(form: HTMLFormElement | null, field: CheckoutField) {
    // Wait for the step to become visible before focusing inside it.
    requestAnimationFrame(() => form?.querySelector<HTMLElement>(`[name="${field}"]`)?.focus());
  }

  /** "Continue": validates only the current step's fields. */
  function next(event: { currentTarget: HTMLElement }) {
    const form = event.currentTarget.closest("form");
    const result = check();
    const own = STEPS[step].fields as readonly CheckoutField[];
    const stepErrors: CheckoutErrors = {};
    if (!result.ok) for (const field of own) if (result.errors[field]) stepErrors[field] = result.errors[field];
    const first = FIELD_ORDER.find((field) => stepErrors[field]);
    if (first) {
      setClientErrors(stepErrors);
      focusField(form, first);
      return;
    }
    setClientErrors(null);
    setStep((value) => Math.min(LAST_STEP, value + 1));
  }

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    // Enter inside an earlier step means "continue", not "send".
    if (step < LAST_STEP) {
      next({ currentTarget: form });
      return;
    }
    const result = check();
    if (!result.ok) {
      setClientErrors(result.errors);
      const first = FIELD_ORDER.find((field) => result.errors[field]);
      if (first) {
        setStep(stepOfField(first));
        focusField(form, first);
      }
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

  const panel = "min-w-0 rounded-card border border-line bg-surface";

  return (
    // Phones: bag → summary → checkout steps. Desktop: bag + steps in the main
    // column, summary sticky beside them.
    <div className="grid gap-24 lg:grid-cols-[minmax(0,1fr)_380px] lg:items-start lg:gap-x-40">
      {/* Bag */}
      <section aria-labelledby="bag-title" className={cx(panel, "px-20 py-8 md:px-24 lg:col-start-1 lg:row-start-1")}>
        <h2 id="bag-title" className="pt-12 text-h3 text-ink">
          {c.title} <span className="text-sm font-normal text-ink-muted">({piecesLabel(c, countPieces(lines))})</span>
        </h2>
        {(state.status === "cart_changed" || state.status === "cart_empty") && (
          <p role="alert" className="mt-12 rounded-field bg-danger-soft px-14 py-10 text-sm font-semibold text-danger">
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
      <aside
        aria-labelledby="summary-title"
        className={cx(panel, "flex flex-col gap-14 p-20 md:p-24 lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2 lg:row-start-1")}
      >
        <h2 id="summary-title" className="text-h3 text-ink">
          {c.summary}
        </h2>
        {cart && total && (
          <dl className="flex flex-col gap-10 text-sm">
            <SummaryRow label={c.subtotal}>
              <PriceText price={cart.subtotal} sypSuffix={sypSuffix} />
            </SummaryRow>
            {discount && wheelPercent && (
              <SummaryRow label={format(labels.luckyWheel.summaryLine, { percent: wheelPercent })}>
                <span className="font-semibold text-success">
                  −<PriceText price={discount} sypSuffix={sypSuffix} />
                </span>
              </SummaryRow>
            )}
            <SummaryRow label={`${c.delivery} · ${t.fulfillmentMethods[fulfillment]}`}>
              {fee.usd.amount === 0 ? (
                c.deliveryFree
              ) : (
                <>
                  <PriceText price={fee} sypSuffix={sypSuffix} />
                  {fulfillment === "shipping" && <span className="text-xs text-ink-muted"> ({c.deliveryEstimate})</span>}
                </>
              )}
            </SummaryRow>
            <div className="mt-4 flex items-center justify-between border-t border-line pt-12 text-base font-semibold text-ink">
              <dt>{c.total}</dt>
              <dd>
                <PriceText price={total} sypSuffix={sypSuffix} className="text-xl" />
              </dd>
            </div>
          </dl>
        )}
        {discount && <p className="text-xs text-ink-muted">{labels.luckyWheel.estimateNote}</p>}
        <p className="text-xs text-ink-muted">{t.notice}</p>
      </aside>

      {/* Checkout steps, ending with "send via WhatsApp" (owner, D-010) */}
      <form
        id="checkout-form"
        noValidate
        onSubmit={onSubmit}
        aria-labelledby="checkout-title"
        className={cx(panel, "flex flex-col gap-24 p-20 md:p-28 lg:col-start-1 lg:row-start-2")}
      >
        <div className="flex flex-col gap-16">
          <h2 id="checkout-title" className="sr-only">
            {t.title}
          </h2>
          <StepIndicator
            step={step}
            labels={t}
            onGoTo={(index) => {
              setClientErrors(null);
              setStep(index);
            }}
          />
          <h3 ref={stepTitleRef} tabIndex={-1} className="text-h3 text-ink focus:outline-none">
            <span className="sr-only">{format(t.stepOf, { n: step + 1, total: STEPS.length })}: </span>
            {t.steps[current]}
          </h3>
        </div>

        {Object.values(errors).some(Boolean) && (
          <p role="alert" className="rounded-field bg-danger-soft px-14 py-10 text-sm font-semibold text-danger">
            {t.errorSummary}
          </p>
        )}

        {/* 1 · Contact */}
        <div hidden={current !== "contact"} className="grid gap-16 md:grid-cols-2">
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

        {/* 2 · Delivery */}
        <div hidden={current !== "delivery"} className="flex flex-col gap-16">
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
            <p className="rounded-field bg-surface-muted px-14 py-10 text-sm text-ink">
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
        </div>

        {/* 3 · Payment */}
        <div hidden={current !== "payment"} className="flex flex-col gap-16">
          <ChoiceGroup
            name="payment_method"
            legend={t.payment}
            error={errorText(errors.payment_method, "payment_method")}
            value={payment}
            onChange={(value) => setPayment(value as PaymentMethod)}
            options={settings.payment_methods.map((method) => ({ value: method, label: t.paymentMethods[method] }))}
          />
          {payment === "sham_cash" && <p className="text-sm text-ink-muted">{t.shamCashHint}</p>}
          <TextField
            name="notes"
            label={`${t.notes} ${t.optional}`}
            value={values.notes}
            onChange={(value) => update("notes", value)}
            error={errorText(errors.notes, "notes")}
            multiline
            maxLength={CHECKOUT_LIMITS.notes}
          />
        </div>

        {/* 4 · Review and send via WhatsApp */}
        {current === "send" && (
          <div className="flex flex-col gap-20">
            <dl className="divide-y divide-line rounded-field border border-line">
              <ReviewRow label={t.steps.contact} onEdit={() => setStep(0)} editLabel={t.edit}>
                {values.name} · <bdi dir="ltr">{values.phone}</bdi>
              </ReviewRow>
              <ReviewRow label={t.steps.delivery} onEdit={() => setStep(1)} editLabel={t.edit}>
                {t.fulfillmentMethods[fulfillment]}
                {withAddress
                  ? ` · ${values.city} · ${values.address}`
                  : settings.pickup_location
                    ? ` · ${settings.pickup_location}`
                    : ""}
              </ReviewRow>
              <ReviewRow label={t.steps.payment} onEdit={() => setStep(2)} editLabel={t.edit}>
                {t.paymentMethods[payment]}
                {values.notes.trim() ? ` · ${values.notes.trim()}` : ""}
              </ReviewRow>
            </dl>
            <WhatsAppExplainer labels={t} />
          </div>
        )}

        {/* Actions */}
        <div className="flex flex-col gap-12 border-t border-line pt-20">
          {current === "send" && total && (
            <p className="flex items-center justify-between text-base font-semibold text-ink">
              <span>{c.total}</span>
              <PriceText price={total} sypSuffix={sypSuffix} className="text-xl" />
            </p>
          )}
          {state.status === "error" && (
            <p role="alert" className="text-sm font-semibold text-danger">
              {t.errorGeneric}
            </p>
          )}
          {current === "send" && hasProblems && <p className="text-sm font-semibold text-danger">{c.problemOutOfStock}</p>}

          <div className="flex flex-col-reverse gap-10 sm:flex-row sm:items-center sm:justify-between">
            {step > 0 ? (
              <Button variant="outline" onClick={() => setStep(step - 1)}>
                {t.back}
              </Button>
            ) : (
              <span />
            )}
            {current === "send" ? (
              <Button
                type="submit"
                size="lg"
                disabled={pending || validated.loading || hasProblems}
                className="w-full text-base sm:w-auto"
              >
                <WhatsAppGlyph />
                {pending ? t.submitting : t.submit}
              </Button>
            ) : (
              <Button size="lg" onClick={next} className="w-full sm:w-auto">
                {t.next}
              </Button>
            )}
          </div>
          {current === "send" && <p className="text-xs text-ink-muted">{t.notice}</p>}
        </div>
      </form>
    </div>
  );
}

/** Numbered steps; finished ones are buttons that go back to them. */
function StepIndicator({
  step,
  labels: t,
  onGoTo,
  done = false,
}: {
  step: number;
  labels: Dictionary["checkout"];
  onGoTo?: (index: number) => void;
  /** All steps finished (success screen). */
  done?: boolean;
}) {
  return (
    <nav aria-label={t.progressLabel}>
      <ol className="flex items-start gap-6">
        {STEPS.map((item, index) => {
          const finished = done || index < step;
          const active = !done && index === step;
          const mark = (
            <>
              <span
                className={cx(
                  "flex size-28 shrink-0 items-center justify-center rounded-full font-numeric text-xs font-semibold transition-colors",
                  finished && "bg-brand text-on-brand",
                  active && "bg-brand text-on-brand ring-4 ring-brand-soft",
                  !finished && !active && "border border-line-strong text-ink-muted",
                )}
              >
                {finished ? <CheckGlyph /> : index + 1}
              </span>
              <span className={cx("text-xs leading-tight max-sm:sr-only", active ? "font-semibold text-ink" : "text-ink-muted")}>
                {t.steps[item.id]}
              </span>
            </>
          );
          return (
            <li key={item.id} aria-current={active ? "step" : undefined} className="flex min-w-0 flex-1 items-center gap-6">
              {finished && onGoTo ? (
                <button
                  type="button"
                  onClick={() => onGoTo(index)}
                  className="flex items-center gap-8 rounded-btn text-start focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                >
                  {mark}
                </button>
              ) : (
                <span className="flex items-center gap-8">{mark}</span>
              )}
              {index < LAST_STEP && (
                // Finished = sewn (solid Slate); still to do = a running stitch.
                <span aria-hidden="true" className={cx("min-w-8 flex-1", finished ? "h-2 rounded-full bg-brand" : "stitch")} />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** What happens next, in order: prepare → allow opening WhatsApp → press Send there. */
function WhatsAppExplainer({ labels: t, emphasis = false }: { labels: Dictionary["checkout"]; emphasis?: boolean }) {
  return (
    <div className={cx("flex flex-col gap-12 rounded-field p-16 md:p-20", emphasis ? "bg-brand-soft" : "bg-surface-muted")}>
      <p className="flex items-center gap-10 font-semibold text-ink">
        <span className="flex size-36 shrink-0 items-center justify-center rounded-full bg-brand text-on-brand">
          <WhatsAppGlyph />
        </span>
        {t.whatsappTitle}
      </p>
      <ol className="flex list-decimal flex-col gap-6 ps-22 text-sm text-ink marker:font-numeric marker:text-brand">
        {t.whatsappSteps.map((text) => (
          <li key={text}>{text}</li>
        ))}
      </ol>
    </div>
  );
}

function ReviewRow({
  label,
  children,
  onEdit,
  editLabel,
}: {
  label: string;
  children: ReactNode;
  onEdit: () => void;
  editLabel: string;
}) {
  return (
    <div className="flex items-start justify-between gap-12 px-16 py-12">
      <div className="flex min-w-0 flex-col gap-2">
        <dt className="text-xs text-ink-muted">{label}</dt>
        <dd className="text-sm break-words text-ink">{children}</dd>
      </div>
      <button
        type="button"
        onClick={onEdit}
        className="min-h-32 shrink-0 text-sm font-medium text-brand underline underline-offset-4 hover:text-brand-hover focus-visible:outline-2 focus-visible:outline-focus"
      >
        {editLabel}
        <span className="sr-only">: {label}</span>
      </button>
    </div>
  );
}

function SummaryRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-12">
      <dt className="text-ink-muted">{label}</dt>
      <dd className="font-semibold text-ink">{children}</dd>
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
  "w-full rounded-field border bg-surface px-14 py-12 text-base text-ink transition-colors placeholder:text-ink-muted focus-visible:border-brand focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus/40";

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
    className: cx(fieldClass, error ? "border-danger" : "border-line-strong", dir === "ltr" && "text-start rtl:text-end"),
  };

  return (
    <div className="flex flex-col gap-6">
      <label htmlFor={id} className="text-sm font-medium text-ink">
        {label}
      </label>
      {multiline ? (
        <textarea {...shared} rows={3} onChange={(event) => onChange(event.target.value)} />
      ) : (
        <input {...shared} type={type} inputMode={inputMode} autoComplete={autoComplete} onChange={(event) => onChange(event.target.value)} />
      )}
      {hint && (
        <p id={`${id}-hint`} className="text-xs text-ink-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="text-xs font-semibold text-danger">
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
      <legend className="mb-10 text-sm font-medium text-ink">{legend}</legend>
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
                "flex h-full min-h-56 flex-col justify-center gap-2 rounded-field border border-line-strong bg-surface px-14 py-10 text-sm transition",
                "hover:border-brand peer-checked:border-brand peer-checked:bg-brand-soft peer-checked:ring-1 peer-checked:ring-brand",
                "peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus",
              )}
            >
              <span className="font-semibold text-ink">{option.label}</span>
              {option.aside && <span className="text-xs font-semibold text-brand">{option.aside}</span>}
            </span>
          </label>
        ))}
      </div>
      {error && (
        <p id={`${name}-error`} className="text-xs font-semibold text-danger">
          {error}
        </p>
      )}
    </fieldset>
  );
}

/** Last stage: the order is prepared; sending it in WhatsApp is what makes it reach us. */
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
    <section
      aria-labelledby="success-title"
      className="mx-auto flex w-full max-w-640 flex-col gap-20 rounded-card border border-line bg-surface p-24 md:p-36"
    >
      <StepIndicator step={LAST_STEP} labels={t} done />
      <div className="flex flex-col gap-8 text-center">
        <h2 id="success-title" ref={headingRef} tabIndex={-1} className="text-h2 text-ink focus:outline-none">
          {t.successTitle}
        </h2>
        <p className="text-ink-muted">{format(t.successText, { reference: "⁨" + intent.reference + "⁩" })}</p>
      </div>

      <WhatsAppExplainer labels={t} emphasis />

      <a
        href={whatsappMessageUrl(intent.whatsapp_number, intent.whatsapp_message)}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonClass({ size: "lg", className: "w-full" })}
      >
        <WhatsAppGlyph />
        {t.send}
      </a>
      <p className="rounded-field bg-warning-soft px-14 py-10 text-sm font-semibold text-warning">{t.notice}</p>
      <details className="text-start">
        <summary className="cursor-pointer text-sm font-medium text-brand">{t.preview}</summary>
        <pre className="mt-10 rounded-field bg-canvas p-14 font-sans text-sm whitespace-pre-wrap text-ink">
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

function CheckGlyph() {
  return (
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12.5l4.5 4.5L19 7.5" />
    </svg>
  );
}
