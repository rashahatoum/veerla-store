"use client";

import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { PriceText } from "@/components/commerce/price-text";
import { IconButton } from "@/components/ui/icon-button";
import type { Locale } from "@/i18n/config";
import { format as fill } from "@/i18n/format";
import type { Dictionary } from "@/i18n/get-dictionary";
import { cx } from "@/lib/cx";
import { localize } from "@/lib/domain/localize";
import type { ValidatedCartLine } from "@/types/cart";
import { cartActions } from "./cart-store";

export type CartLabels = Dictionary["cart"];

/** Trash can: remove the line from the bag. */
function TrashIcon() {
  return (
    <svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 7h16" />
      <path d="M9 7V4.5h6V7" />
      <path d="M6.5 7l1 13h9l1-13" />
      <path d="M10 11v5.5M14 11v5.5" />
    </svg>
  );
}

/** "1 piece" / "{count} pieces". */
export function piecesLabel(labels: CartLabels, count: number): string {
  return count === 1 ? labels.onePiece : fill(labels.pieces, { count });
}

type Props = {
  line: ValidatedCartLine;
  locale: Locale;
  labels: CartLabels;
  sypSuffix: string;
  maxQuantity: number;
  /** Smaller photo and text for the drawer. */
  compact?: boolean;
};

/** One bag line: photo, name, color · size, quantity stepper, line total, remove. */
export function CartLineItem({ line, locale, labels, sypSuffix, maxQuantity, compact = false }: Props) {
  const name = localize(line.product.name, locale);
  const color = localize(line.color.name, locale);
  const href = `/${locale}/products/${line.product.slug}?color=${line.color.slug}`;
  const soldOut = line.problem === "out_of_stock";

  return (
    <li className="flex gap-14 border-b border-line py-16 last:border-0">
      <Link
        href={href}
        className={cx(
          "shrink-0 overflow-hidden rounded-field bg-surface-muted",
          compact ? "w-72" : "w-88 md:w-104",
          soldOut && "opacity-50",
        )}
      >
        <Image
          src={line.image.url}
          alt={localize(line.image.alt, locale)}
          width={line.image.width}
          height={line.image.height}
          sizes="104px"
          className="aspect-3/4 w-full object-cover"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-6">
        <div className="flex items-start justify-between gap-10">
          <Link href={href} className={cx("font-semibold text-ink hover:text-brand", compact ? "text-sm" : "text-base")}>
            {name}
          </Link>
          <PriceText price={line.line_total} sypSuffix={sypSuffix} className="shrink-0 text-sm font-semibold text-ink" />
        </div>

        <p className="text-xs text-ink-muted">
          {labels.color}: {color} · {labels.size}: <bdi dir="ltr">{line.size}</bdi>
        </p>
        {line.quantity > 1 && (
          <p className="text-xs text-ink-muted">
            {labels.unitPrice}: <PriceText price={line.unit_price} sypSuffix={sypSuffix} />
          </p>
        )}

        {line.problem && (
          <p role="status" className="text-xs font-semibold text-danger">
            {soldOut ? labels.problemOutOfStock : fill(labels.problemCapped, { max: maxQuantity })}
          </p>
        )}

        <div className="mt-auto flex items-center justify-between gap-10 pt-4">
          {soldOut ? (
            <span />
          ) : (
            <div role="group" aria-label={`${labels.quantity}: ${name}`} className="flex items-center rounded-btn border border-line-strong bg-surface">
              <StepButton
                label={labels.decrease}
                disabled={line.quantity <= 1}
                onClick={() => cartActions.setQuantity(line.variant_id, line.quantity - 1)}
              >
                <path d="M6 12h12" />
              </StepButton>
              <output aria-live="polite" className="min-w-28 text-center font-numeric text-sm font-semibold text-ink">
                {line.quantity}
              </output>
              <StepButton
                label={labels.increase}
                disabled={line.quantity >= maxQuantity}
                onClick={() => cartActions.setQuantity(line.variant_id, line.quantity + 1)}
              >
                <path d="M6 12h12M12 6v12" />
              </StepButton>
            </div>
          )}
          <IconButton
            tone="danger"
            onClick={() => cartActions.remove(line.variant_id)}
            aria-label={fill(labels.removeItem, { name })}
            title={labels.remove}
          >
            <TrashIcon />
          </IconButton>
        </div>
      </div>
    </li>
  );
}

function StepButton({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="flex size-36 items-center justify-center rounded-full text-ink transition hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-focus disabled:opacity-35"
    >
      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
        {children}
      </svg>
    </button>
  );
}
