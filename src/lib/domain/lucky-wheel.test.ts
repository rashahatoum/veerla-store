// Run: node --test src/lib/domain/lucky-wheel.test.ts (Node 24 strips the types).
import assert from "node:assert/strict";
import { test } from "node:test";
import {
  hoursLeft,
  isWinActive,
  luckyWheelDiscount,
  pickSegment,
  sanitizeSegments,
  subtractPrice,
  wheelRotation,
} from "./lucky-wheel.ts";

const price = (cents: number, syp: number) => ({
  usd: { amount: cents, currency: "USD" as const },
  syp: { amount: syp, currency: "SYP" as const },
});

test("segments: invalid values are dropped, too few means no wheel", () => {
  assert.deepEqual(sanitizeSegments([5, 10, 15, 0, 95, 7.5, "x"]), [5, 10, 15]);
  assert.deepEqual(sanitizeSegments([10]), []);
  assert.equal(sanitizeSegments(Array(40).fill(5)).length, 24);
});

test("pick: every slice reachable, never out of range", () => {
  assert.equal(pickSegment(12, 0), 0);
  assert.equal(pickSegment(12, 0.999999), 11);
  assert.equal(pickSegment(12, 0.5), 6);
});

test("rotation stops the slice centre under the top pointer", () => {
  // 12 slices of 30°: slice 0 centre is 15° → 6 turns − 15°.
  assert.equal(wheelRotation(0, 12), 6 * 360 - 15);
  assert.equal(wheelRotation(3, 12) % 360, 360 - 105);
});

test("discount: pieces only, offers excluded, rounded per currency", () => {
  const lines = [
    { line_total: price(2800, 4200), on_offer: true },
    { line_total: price(3600, 5400), on_offer: false },
    { line_total: price(2500, 3750), on_offer: false },
  ];
  // 10% of (3600 + 2500) = 610 cents; 10% of 9150 SYP = 915 → 920 (step 10).
  assert.deepEqual(luckyWheelDiscount(lines, 10, true), price(610, 920));
  // Offers included: 10% of 8900 = 890 cents; 10% of 13350 = 1335 → 1340.
  assert.deepEqual(luckyWheelDiscount(lines, 10, false), price(890, 1340));
  assert.deepEqual(luckyWheelDiscount([], 15, true), price(0, 0));
});

test("subtract never goes below zero", () => {
  assert.deepEqual(subtractPrice(price(1000, 1500), price(250, 380)), price(750, 1120));
  assert.deepEqual(subtractPrice(price(100, 100), price(250, 380)), price(0, 0));
});

test("expiry", () => {
  const now = Date.parse("2026-12-20T10:00:00Z");
  assert.equal(isWinActive("2026-12-22T10:00:00Z", now), true);
  assert.equal(isWinActive("2026-12-20T09:59:59Z", now), false);
  assert.equal(isWinActive("not a date", now), false);
  assert.equal(hoursLeft("2026-12-22T10:00:00Z", now), 48);
  assert.equal(hoursLeft("2026-12-20T10:10:00Z", now), 1);
});
