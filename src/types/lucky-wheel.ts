// Lucky wheel DTOs (D-013) mirroring BACKEND_REQUIREMENTS.md §9.2. snake_case on purpose.

/** POST /lucky-wheel/spin → the slice the server picked and a signed token. */
export type LuckyWheelWin = {
  /** Opaque, signed by the API; sent back with the checkout intent. Never trusted for the percent. */
  token: string;
  percent: number;
  /** Slice the wheel must stop on (index in settings.lucky_wheel.segments). */
  segment_index: number;
  /** ISO 8601; the discount is ignored after it. */
  expires_at: string;
};

export type LuckyWheelSpinResult =
  | { status: "won"; win: LuckyWheelWin }
  /** This device already spun: the earlier win is returned (it may have expired). */
  | { status: "already_spun"; win: LuckyWheelWin }
  | { status: "disabled" }
  | { status: "error" };
