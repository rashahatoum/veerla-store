"use client";
// What the browser remembers about the lucky wheel, for display only (badge,
// checkout estimate). The discount itself rides on the signed httpOnly cookie
// and is recomputed by the API; editing this value changes nothing but the badge.

import { useSyncExternalStore } from "react";

export type StoredWin = { percent: number; segment_index: number; expires_at: string };

const KEY = "veerla:lucky-wheel";
const SEEN_KEY = "veerla:lucky-wheel-seen";
const listeners = new Set<() => void>();

let cachedRaw: string | null | undefined;
let cachedValue: StoredWin | null = null;

function parse(raw: string | null): StoredWin | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<StoredWin>;
    if (
      typeof value.percent === "number" &&
      typeof value.segment_index === "number" &&
      typeof value.expires_at === "string"
    ) {
      return { percent: value.percent, segment_index: value.segment_index, expires_at: value.expires_at };
    }
  } catch {}
  return null;
}

function snapshot(): StoredWin | null {
  const raw = window.localStorage.getItem(KEY);
  if (raw !== cachedRaw) {
    cachedRaw = raw;
    cachedValue = parse(raw);
  }
  return cachedValue;
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => event.key === KEY && listener();
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

/** The remembered win (null on the server and before any spin). */
export function useWheelWin(): StoredWin | null {
  return useSyncExternalStore(subscribe, snapshot, () => null);
}

export function saveWin(win: StoredWin) {
  window.localStorage.setItem(KEY, JSON.stringify(win));
  listeners.forEach((listener) => listener());
}

/** The wheel opens by itself once per device at most. */
export function markWheelSeen(): boolean {
  if (window.localStorage.getItem(SEEN_KEY)) return false;
  window.localStorage.setItem(SEEN_KEY, "1");
  return true;
}

// A minute clock for expiry display. Read in the browser only: prerendering
// (Cache Components) must not see Date.now(), so the server snapshot is 0.
let clock = 0;
const clockListeners = new Set<() => void>();
let clockTimer: number | undefined;

function subscribeClock(listener: () => void) {
  clockListeners.add(listener);
  clockTimer ??= window.setInterval(() => {
    clock = Date.now();
    clockListeners.forEach((notify) => notify());
  }, 60_000);
  return () => {
    clockListeners.delete(listener);
    if (clockListeners.size === 0 && clockTimer !== undefined) {
      window.clearInterval(clockTimer);
      clockTimer = undefined;
    }
  };
}

/** Current time, refreshed once a minute; 0 on the server. */
export function useNow(): number {
  return useSyncExternalStore(
    subscribeClock,
    () => (clock ||= Date.now()),
    () => 0,
  );
}
