"use client";
// The bag lives in localStorage as [{variant_id, quantity}] only — never
// prices. Components read it with useCart(); other tabs stay in sync through
// the "storage" event. Without storage (private mode) it lasts for the page view.

import { useSyncExternalStore } from "react";
import { addLine, removeLines, sanitizeCartLines, setLineQuantity } from "@/lib/domain/cart";
import type { CartLineInput } from "@/types/cart";

const STORAGE_KEY = "veerla:cart";
const CHANGE_EVENT = "veerla:cart-change";
const EMPTY: CartLineInput[] = [];

let memoryRaw: string | null = null;
let cachedRaw: string | null | undefined;
let cachedLines: CartLineInput[] = EMPTY;

function readRaw(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return memoryRaw;
  }
}

/** Snapshot must be referentially stable while the stored text is unchanged. */
function getSnapshot(): CartLineInput[] {
  const raw = readRaw();
  if (raw === cachedRaw) return cachedLines;
  cachedRaw = raw;
  try {
    cachedLines = raw ? sanitizeCartLines(JSON.parse(raw)) : EMPTY;
  } catch {
    cachedLines = EMPTY;
  }
  return cachedLines;
}

function getServerSnapshot(): CartLineInput[] {
  return EMPTY;
}

function subscribe(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === STORAGE_KEY || event.key === null) onChange();
  };
  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

function write(lines: CartLineInput[]) {
  const raw = lines.length > 0 ? JSON.stringify(lines) : null;
  try {
    if (raw) localStorage.setItem(STORAGE_KEY, raw);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    memoryRaw = raw;
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function useCart(): CartLineInput[] {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

export const cartActions = {
  add(variantId: number, quantity = 1) {
    write(addLine(getSnapshot(), variantId, quantity));
  },
  setQuantity(variantId: number, quantity: number) {
    write(setLineQuantity(getSnapshot(), variantId, quantity));
  },
  remove(...variantIds: number[]) {
    write(removeLines(getSnapshot(), variantIds));
  },
  clear() {
    write(EMPTY);
  },
};
