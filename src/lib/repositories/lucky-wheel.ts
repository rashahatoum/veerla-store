import type { LuckyWheelWin } from "@/types/lucky-wheel";
import { mockLuckyWheelSource } from "./mock/lucky-wheel";
import type { LuckyWheelSource } from "./types";

// Swapped for the Laravel HTTP source once the API exists. Never cached.
const source: LuckyWheelSource = mockLuckyWheelSource;

/** POST /lucky-wheel/spin — null when the wheel is off. */
export function spinLuckyWheel(): Promise<LuckyWheelWin | null> {
  return source.spin();
}

/** Verifies a token from a previous spin (signature only; expiry is checked by the caller). */
export function readLuckyWheelToken(token: string): Promise<LuckyWheelWin | null> {
  return source.readToken(token);
}
