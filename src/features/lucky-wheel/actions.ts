"use server";
// Lucky wheel spin (D-013). One spin per device: the signed token lives in an
// httpOnly cookie the browser cannot read or edit; checkout forwards it to the
// API, which recomputes the discount. The page only shows what the server says.

import { cookies } from "next/headers";
import { readLuckyWheelToken, spinLuckyWheel } from "@/lib/repositories/lucky-wheel";
import { getPublicSettings } from "@/lib/repositories/settings";
import type { LuckyWheelSpinResult } from "@/types/lucky-wheel";
import { LUCKY_WHEEL_COOKIE } from "./cookie";

/** "Once" per device: the cookie outlives the discount (about 400 days, the browser maximum). */
const COOKIE_MAX_AGE = 400 * 24 * 3600;

export async function spinLuckyWheelAction(): Promise<LuckyWheelSpinResult> {
  try {
    const store = await cookies();
    const previous = store.get(LUCKY_WHEEL_COOKIE)?.value;
    if (previous) {
      const win = await readLuckyWheelToken(previous);
      if (win) return { status: "already_spun", win };
    }

    const settings = await getPublicSettings();
    if (!settings.lucky_wheel.enabled) return { status: "disabled" };

    const win = await spinLuckyWheel();
    if (!win) return { status: "disabled" };

    store.set(LUCKY_WHEEL_COOKIE, win.token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: COOKIE_MAX_AGE,
    });
    return { status: "won", win };
  } catch {
    return { status: "error" };
  }
}
