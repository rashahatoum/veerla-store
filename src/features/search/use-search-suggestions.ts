"use client";

import { useEffect, useState } from "react";
import { isSearchable, normalizeSearchText, SEARCH_MAX_LENGTH } from "@/lib/domain/search";
import type { SearchSuggestions } from "@/types/catalog";

/** Wait this long after the last keystroke before asking the server. */
export const SEARCH_DEBOUNCE_MS = 350;

// Results per normalized query for this page view: deleting a letter and
// typing it again, or reopening the panel, never repeats a request.
const cache = new Map<string, SearchSuggestions>();

export type SuggestionState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "error" }
  | { status: "done"; data: SearchSuggestions };

/**
 * Debounced search suggestions:
 * - nothing is sent until the shopper stops typing for SEARCH_DEBOUNCE_MS;
 * - queries shorter than 2 letters (after normalization) are not sent;
 * - equivalent spellings share one normalized key ("بيجامة" = "بيجامه");
 * - a newer query aborts the request still in flight, so old results never
 *   replace newer ones.
 */
export function useSearchSuggestions(input: string): SuggestionState {
  const raw = input.slice(0, SEARCH_MAX_LENGTH);
  const key = normalizeSearchText(raw);
  const searchable = isSearchable(raw);
  // Render reads state (not the module cache) so React sees every update.
  const [results, setResults] = useState<Record<string, SearchSuggestions>>(() => Object.fromEntries(cache));
  const [failed, setFailed] = useState<string | null>(null);

  useEffect(() => {
    if (!searchable || cache.has(key)) return;
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const response = await fetch(`/api/search/suggest?q=${encodeURIComponent(key)}`, {
          signal: controller.signal,
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = (await response.json()) as SearchSuggestions;
        cache.set(key, data);
        setFailed(null);
        setResults((current) => ({ ...current, [key]: data }));
      } catch {
        if (!controller.signal.aborted) setFailed(key);
      }
    }, SEARCH_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [key, searchable]);

  if (!searchable) return { status: "idle" };
  const data = results[key];
  if (data) return { status: "done", data };
  return failed === key ? { status: "error" } : { status: "loading" };
}
