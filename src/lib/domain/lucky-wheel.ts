import type { Money, Price } from "@/types/catalog";

// Lucky wheel rules (D-013). Pure functions shared by the mock API (the real
// discount) and the storefront (display estimate only). In production Laravel
// owns the spin, the token and the discount; these mirror its contract.

/** Slices the dashboard may configure: whole percents, a sane wheel size. */
export const WHEEL_LIMITS = { minSegments: 2, maxSegments: 24, minPercent: 1, maxPercent: 90 } as const;

/** Mirrors Laravel's `syp_rounding_step` (see mocks/money.ts). */
const SYP_ROUNDING_STEP = 10;

/** Keeps only valid slices; returns [] when the wheel cannot be shown. */
export function sanitizeSegments(segments: readonly unknown[]): number[] {
  const valid = segments.filter(
    (value): value is number =>
      Number.isInteger(value) &&
      (value as number) >= WHEEL_LIMITS.minPercent &&
      (value as number) <= WHEEL_LIMITS.maxPercent,
  );
  return valid.length >= WHEEL_LIMITS.minSegments ? valid.slice(0, WHEEL_LIMITS.maxSegments) : [];
}

/**
 * Picks a slice. Every slice has the same chance, so repeating a percent
 * (5,10,15,5,10,15…) is how the owner weights it. `random` is in [0, 1).
 */
export function pickSegment(count: number, random: number): number {
  return Math.min(count - 1, Math.floor(random * count));
}

/**
 * Final wheel rotation (degrees, clockwise) that stops slice `index` under the
 * pointer at the top, after `turns` full turns. Slices start at the top and run
 * clockwise, like `conic-gradient(from 0deg …)`.
 */
export function wheelRotation(index: number, count: number, turns = 6): number {
  const slice = 360 / count;
  return turns * 360 - (index * slice + slice / 2);
}

/** A won discount is usable until its expiry (server time is the authority). */
export function isWinActive(expiresAt: string, now: number): boolean {
  const end = Date.parse(expiresAt);
  return Number.isFinite(end) && end > now;
}

/** Whole hours left, at least 1 while active (display only). */
export function hoursLeft(expiresAt: string, now: number): number {
  return Math.max(1, Math.ceil((Date.parse(expiresAt) - now) / 3_600_000));
}

type DiscountLine = { line_total: Price; on_offer: boolean };

function percentOf(money: Money, percent: number, step: number): Money {
  const raw = (money.amount * percent) / 100;
  return { amount: Math.round(raw / step) * step, currency: money.currency };
}

/**
 * Lucky wheel discount: `percent` of the pieces' price only (never delivery).
 * Pieces already on offer are left out when `excludeOffers` is set (owner).
 * USD in cents, SYP rounded to the store step. Integer arithmetic only.
 */
export function luckyWheelDiscount(lines: readonly DiscountLine[], percent: number, excludeOffers: boolean): Price {
  const eligible = lines.filter((line) => !(excludeOffers && line.on_offer));
  const usd = eligible.reduce((sum, line) => sum + line.line_total.usd.amount, 0);
  const syp = eligible.reduce((sum, line) => sum + line.line_total.syp.amount, 0);
  return {
    usd: percentOf({ amount: usd, currency: "USD" }, percent, 1),
    syp: percentOf({ amount: syp, currency: "SYP" }, percent, SYP_ROUNDING_STEP),
  };
}

/** a − b per currency, never below zero. */
export function subtractPrice(a: Price, b: Price): Price {
  return {
    usd: { amount: Math.max(0, a.usd.amount - b.usd.amount), currency: "USD" },
    syp: { amount: Math.max(0, a.syp.amount - b.syp.amount), currency: "SYP" },
  };
}
