import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { pickSegment, sanitizeSegments } from "@/lib/domain/lucky-wheel";
import { mockPublicSettings } from "@/mocks/settings";
import type { LuckyWheelWin } from "@/types/lucky-wheel";
import type { LuckyWheelSource } from "../types";

// Stand-in for Laravel's POST /lucky-wheel/spin and its token check inside
// POST /checkout-intents. The server picks the slice and signs the result, so
// the browser can never choose or edit its own percent. MOCK ONLY: Laravel signs
// real tokens with its own key; this fallback string is not a secret.
const SIGNING_KEY = process.env.MOCK_SIGNING_KEY ?? "veerla-mock-only-not-a-secret";

type Payload = { p: number; i: number; e: string };

function sign(data: string): string {
  return createHmac("sha256", SIGNING_KEY).update(data).digest("base64url");
}

export const mockLuckyWheelSource: LuckyWheelSource = {
  async spin() {
    const wheel = mockPublicSettings.lucky_wheel;
    const segments = sanitizeSegments(wheel.segments);
    if (!wheel.enabled || segments.length === 0) return null;

    const index = pickSegment(segments.length, randomInt(1_000_000) / 1_000_000);
    const expires_at = new Date(Date.now() + wheel.valid_hours * 3_600_000).toISOString();
    const payload = Buffer.from(JSON.stringify({ p: segments[index], i: index, e: expires_at } satisfies Payload)).toString("base64url");
    return { token: `${payload}.${sign(payload)}`, percent: segments[index], segment_index: index, expires_at };
  },

  async readToken(token) {
    const [payload, signature] = token.split(".");
    if (!payload || !signature) return null;
    const expected = Buffer.from(sign(payload));
    const given = Buffer.from(signature);
    if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
    try {
      const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as Payload;
      return { token, percent: data.p, segment_index: data.i, expires_at: data.e } satisfies LuckyWheelWin;
    } catch {
      return null;
    }
  },
};
