import type { Price } from "@/types/catalog";

/** Mock USD→SYP rate (new Syrian pound). Owner-managed in the real system. */
const MOCK_USD_TO_SYP = 150;
/** Mirrors Laravel's `syp_rounding_step` setting. */
const SYP_ROUNDING_STEP = 10;

/** Simulates the API: USD price is the source, SYP is derived and rounded. */
export function mockPrice(usdCents: number): Price {
  const syp =
    Math.round((usdCents * MOCK_USD_TO_SYP) / 100 / SYP_ROUNDING_STEP) *
    SYP_ROUNDING_STEP;
  return {
    usd: { amount: usdCents, currency: "USD" },
    syp: { amount: syp, currency: "SYP" },
  };
}
