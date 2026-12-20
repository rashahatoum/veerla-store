"use client";
// Search panel opened from the header search icon (Phase 5). Native popover:
// Esc / outside click close it. The form is a plain GET to the products page,
// so Enter works even before JavaScript loads; suggestions are debounced.

import Form from "next/form";
import Image from "next/image";
import Link from "next/link";
import { useRef, useState, type MouseEvent, type ToggleEvent } from "react";
import { PriceText } from "@/components/commerce/price-text";
import { iconButtonClass } from "@/components/ui/icon-button";
import type { Locale } from "@/i18n/config";
import { format } from "@/i18n/format";
import { localize } from "@/lib/domain/localize";
import { SEARCH_MAX_LENGTH } from "@/lib/domain/search";
import { CloseIcon, SearchIcon } from "@/features/layout/header-icons";
import type { ProductSummary } from "@/types/catalog";
import { useSearchSuggestions } from "./use-search-suggestions";

export const SEARCH_PANEL_ID = "search-panel";

export type SearchLabels = {
  title: string;
  open: string;
  close: string;
  clear: string;
  submit: string;
  placeholder: string;
  hint: string;
  searching: string;
  noResults: string; // {query}
  noResultsHint: string;
  popular: string;
  seeAll: string; // {count}
  resultsCount: string; // {count}
  oneResult: string;
  loadError: string;
};

type Props = {
  locale: Locale;
  labels: SearchLabels;
  popular: string[];
  sypSuffix: string;
};

const chip =
  "inline-flex min-h-40 items-center rounded-btn border border-line bg-surface px-14 text-sm font-semibold text-ink transition-colors hover:border-line-strong hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus";

/** Header button that opens the panel. */
export function SearchButton({ label, className }: { label: string; className?: string }) {
  return (
    <button type="button" popoverTarget={SEARCH_PANEL_ID} aria-haspopup="dialog" aria-label={label} className={iconButtonClass("plain", className)}>
      <SearchIcon />
    </button>
  );
}

export function SearchPanel({ locale, labels, popular, sypSuffix }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const state = useSearchSuggestions(query);
  const resultsHref = (q: string) => `/${locale}/products?q=${encodeURIComponent(q.trim())}`;

  function onToggle(event: ToggleEvent<HTMLDivElement>) {
    if (event.newState === "open") {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }

  // The header persists across client navigations: close when a link is followed.
  function closeOnLink(event: MouseEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("a")) panelRef.current?.hidePopover();
  }

  const popularChips = popular.length > 0 && (
    <div className="flex flex-col gap-10">
      <p className="text-sm text-ink-muted">{labels.popular}</p>
      <ul className="flex flex-wrap gap-8">
        {popular.map((term) => (
          <li key={term}>
            <Link href={resultsHref(term)} className={chip}>
              {term}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );

  const status =
    state.status === "loading"
      ? labels.searching
      : state.status === "error"
        ? labels.loadError
        : state.status === "done"
          ? state.data.total === 0
            ? format(labels.noResults, { query: query.trim() })
            : state.data.total === 1
              ? labels.oneResult
              : format(labels.resultsCount, { count: state.data.total })
          : "";

  return (
    <div
      ref={panelRef}
      id={SEARCH_PANEL_ID}
      popover="auto"
      role="dialog"
      aria-label={labels.title}
      onToggle={onToggle}
      className="drop-panel inset-x-0 top-0 bottom-auto m-0 max-h-[85dvh] w-full max-w-none overflow-y-auto rounded-b-card border-0 bg-canvas p-0 text-ink shadow-lift backdrop:bg-ink/50"
    >
      <div onClick={closeOnLink} className="mx-auto flex w-full max-w-760 flex-col gap-20 px-16 pt-16 pb-24 md:px-32 md:pt-24">
        <div className="flex items-center gap-8">
          <Form
            action={`/${locale}/products`}
            role="search"
            className="flex flex-1 items-center gap-4 rounded-btn border border-line-strong bg-surface ps-16 pe-4 focus-within:border-brand focus-within:ring-2 focus-within:ring-focus/30"
            onSubmit={(event) => {
              if (!query.trim()) {
                event.preventDefault();
                return;
              }
              panelRef.current?.hidePopover();
            }}
          >
            <label htmlFor="search-input" className="sr-only">
              {labels.title}
            </label>
            <input
              ref={inputRef}
              id="search-input"
              name="q"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              maxLength={SEARCH_MAX_LENGTH}
              placeholder={labels.placeholder}
              autoComplete="off"
              enterKeyHint="search"
              aria-describedby="search-status"
              className="h-52 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-ink-muted [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  inputRef.current?.focus();
                }}
                aria-label={labels.clear}
                className="flex size-40 shrink-0 items-center justify-center rounded-full text-ink-muted hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-focus"
              >
                <CloseIcon />
              </button>
            )}
            <button
              type="submit"
              aria-label={labels.submit}
              className="flex size-44 shrink-0 items-center justify-center rounded-full bg-brand text-on-brand transition-colors hover:bg-brand-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
            >
              <SearchIcon />
            </button>
          </Form>
          <button
            type="button"
            popoverTarget={SEARCH_PANEL_ID}
            popoverTargetAction="hide"
            aria-label={labels.close}
            className="flex size-44 shrink-0 items-center justify-center rounded-full hover:bg-surface-muted focus-visible:outline-2 focus-visible:outline-focus"
          >
            <CloseIcon />
          </button>
        </div>

        <p id="search-status" role="status" className="-mt-8 text-sm text-ink-muted">
          {state.status === "idle" ? labels.hint : status}
        </p>

        {state.status === "idle" && popularChips}

        {state.status === "loading" && (
          <ul aria-hidden="true" className="flex animate-pulse flex-col gap-12">
            {[0, 1, 2].map((index) => (
              <li key={index} className="flex items-center gap-12">
                <span className="h-72 w-54 rounded-field bg-surface-sunken" />
                <span className="flex flex-1 flex-col gap-8">
                  <span className="h-12 w-3/5 rounded-full bg-surface-sunken" />
                  <span className="h-10 w-1/4 rounded-full bg-surface-sunken" />
                </span>
              </li>
            ))}
          </ul>
        )}

        {state.status === "done" && state.data.total > 0 && (
          <>
            <ul className="flex flex-col divide-y divide-line">
              {state.data.products.map((product) => (
                <SuggestionRow key={product.id} product={product} locale={locale} sypSuffix={sypSuffix} />
              ))}
            </ul>
            <Link
              href={resultsHref(query)}
              className="self-center text-sm font-semibold text-brand underline underline-offset-4 hover:text-accent-ink"
            >
              {format(labels.seeAll, { count: state.data.total })}
            </Link>
          </>
        )}

        {state.status === "done" && state.data.total === 0 && (
          <>
            <p className="text-sm text-ink">{labels.noResultsHint}</p>
            {popularChips}
          </>
        )}
      </div>
    </div>
  );
}

function SuggestionRow({ product, locale, sypSuffix }: { product: ProductSummary; locale: Locale; sypSuffix: string }) {
  const option = product.colors.find(({ color }) => color.slug === product.matched_color) ?? product.colors[0];
  const href = `/${locale}/products/${product.slug}${product.matched_color ? `?color=${product.matched_color}` : ""}`;
  return (
    <li>
      <Link href={href} className="group flex items-center gap-12 py-10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
        {option && (
          <Image
            src={option.image.url}
            alt=""
            width={54}
            height={72}
            sizes="54px"
            className="h-72 w-54 shrink-0 rounded-field bg-surface-muted object-cover"
          />
        )}
        <span className="flex min-w-0 flex-1 flex-col gap-2">
          <span className="truncate font-semibold group-hover:text-brand">{localize(product.name, locale)}</span>
          {product.matched_color && option && (
            <span className="text-xs text-ink-muted">{localize(option.color.name, locale)}</span>
          )}
        </span>
        <PriceText price={product.price} sypSuffix={sypSuffix} className="shrink-0 text-sm font-semibold text-ink" />
      </Link>
    </li>
  );
}
