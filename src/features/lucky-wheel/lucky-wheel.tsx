"use client";
// Lucky wheel (owner, D-013): a floating button opens a pop-up wheel; the
// server picks the slice (Server Action), the wheel only animates to it. After a
// win, a badge stays on screen ("You won a VEERLA lucky wheel discount of N%")
// until it expires. Everything is driven by settings.lucky_wheel (dashboard).
// CSS rotation only; with reduced motion the result shows at once.

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { buttonClass } from "@/components/ui/button";
import { format } from "@/i18n/format";
import type { Dictionary } from "@/i18n/get-dictionary";
import { cx } from "@/lib/cx";
import { hoursLeft, isWinActive, wheelRotation } from "@/lib/domain/lucky-wheel";
import { CloseIcon } from "@/features/layout/header-icons";
import { spinLuckyWheelAction } from "./actions";
import { markWheelSeen, saveWin, useNow, useWheelWin } from "./wheel-store";

const WHEEL_ID = "lucky-wheel";
const SPIN_MS = 4800;

type Props = {
  /** Already sanitized on the server; empty means "no wheel". */
  segments: number[];
  validHours: number;
  autoOpenAfterSeconds: number | null;
  excludeOfferItems: boolean;
  labels: Dictionary["luckyWheel"];
};

/** Slice colors by percent value: the same percent always has the same color. */
const TONES = [
  { fill: "var(--color-brand)", text: "text-on-brand" },
  { fill: "var(--color-surface)", text: "text-ink" },
  { fill: "var(--color-accent)", text: "text-ink" },
  { fill: "var(--color-brand-soft)", text: "text-brand" },
];

export function LuckyWheel({ segments, validHours, autoOpenAfterSeconds, excludeOfferItems, labels: t }: Props) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const win = useWheelWin();
  const [phase, setPhase] = useState<"idle" | "spinning" | "done" | "error">("idle");
  const [rotation, setRotation] = useState<number | null>(null);
  // Minute clock: keeps "valid for N h" and the expiry current (0 on the server).
  const now = useNow();

  const active = win !== null && now > 0 && isWinActive(win.expires_at, now);
  const expired = win !== null && now > 0 && !active;

  // First visit only: open by itself after a few seconds (dashboard setting).
  useEffect(() => {
    if (segments.length === 0 || win || autoOpenAfterSeconds === null) return;
    const id = window.setTimeout(() => {
      if (markWheelSeen()) dialogRef.current?.showPopover();
    }, autoOpenAfterSeconds * 1000);
    return () => window.clearTimeout(id);
  }, [segments.length, win, autoOpenAfterSeconds]);

  if (segments.length === 0) return null;

  const count = segments.length;
  const slice = 360 / count;
  const values = [...new Set(segments)].sort((a, b) => a - b);
  const tone = (percent: number) => TONES[values.indexOf(percent) % TONES.length];
  const gradient = `conic-gradient(from 0deg, ${segments
    .map((percent, index) => `${tone(percent).fill} ${index * slice}deg ${(index + 1) * slice}deg`)
    .join(", ")})`;
  // A known result rests on its slice; otherwise the wheel rests at 0.
  const shownRotation = rotation ?? (win ? wheelRotation(win.segment_index, count, 0) : 0);

  async function spin() {
    if (phase === "spinning") return;
    setPhase("spinning");
    const result = await spinLuckyWheelAction();
    if (result.status !== "won" && result.status !== "already_spun") {
      setPhase("error");
      return;
    }
    const { percent, segment_index, expires_at } = result.win;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setRotation(wheelRotation(segment_index, count, reduced ? 0 : 6));
    const finish = () => {
      saveWin({ percent, segment_index, expires_at });
      setPhase("done");
    };
    if (reduced) finish();
    else window.setTimeout(finish, SPIN_MS);
  }

  const showResult = active && phase !== "spinning";
  const terms = `${format(t.terms, { hours: validHours })}${excludeOfferItems ? ` ${t.termsNoOffers}` : ""}`;

  return (
    <>
      {/* Floating launcher, or the won badge that stays on screen (owner). Phones:
          above the tab bar; laptops: bottom corner. Hidden once a win expired. */}
      {!expired && (
        <button
          type="button"
          popoverTarget={WHEEL_ID}
          aria-haspopup="dialog"
          className={cx(
            "fixed inset-s-12 bottom-[calc(92px+env(safe-area-inset-bottom))] z-30 flex items-center gap-8 rounded-full border border-accent bg-surface py-6 ps-6 pe-14 text-sm font-semibold text-ink shadow-lift transition-transform hover:-translate-y-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus lg:inset-s-24 lg:bottom-24",
          )}
        >
          <span aria-hidden="true" className="flex size-32 items-center justify-center rounded-full bg-brand text-on-brand">
            {active ? <GiftIcon /> : <WheelIcon />}
          </span>
          {active && win ? (
            <span className="flex flex-col items-start leading-tight">
              <span className="hidden md:inline">{format(t.wonLine, { percent: win.percent })}</span>
              <span className="md:hidden">{format(t.pill, { percent: win.percent })}</span>
              <span className="text-2xs font-medium text-ink-muted">
                {format(t.expiresIn, { hours: hoursLeft(win.expires_at, now) })}
              </span>
            </span>
          ) : (
            t.open
          )}
        </button>
      )}

      <div
        ref={dialogRef}
        id={WHEEL_ID}
        popover="auto"
        role="dialog"
        aria-labelledby="lucky-wheel-title"
        className="pop-panel m-auto w-[min(440px,calc(100vw-24px))] overflow-visible rounded-card border border-accent/60 bg-canvas p-0 text-ink shadow-lift backdrop:bg-ink/50"
      >
        <div className="weave relative flex flex-col items-center gap-16 rounded-card px-20 pt-20 pb-24 text-center md:px-28">
          <button
            type="button"
            popoverTarget={WHEEL_ID}
            popoverTargetAction="hide"
            aria-label={t.close}
            className="absolute inset-e-8 top-8 flex size-44 items-center justify-center rounded-full hover:bg-brand-soft focus-visible:outline-2 focus-visible:outline-focus"
          >
            <CloseIcon />
          </button>

          <p className="eyebrow pt-4">LUCKY WHEEL</p>
          <h2 id="lucky-wheel-title" className="text-h3 text-ink">
            {t.title}
          </h2>
          {!showResult && !expired && <p className="max-w-320 text-sm text-ink-muted">{t.intro}</p>}

          {/* The wheel */}
          <div className="relative my-4 aspect-square w-[min(72vw,300px)]">
            {/* Pointer with a bow, at the top */}
            <span aria-hidden="true" className="absolute -top-14 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center">
              <span className="bow-mark h-16 w-24 bg-jute-deep" />
              <svg width="26" height="28" viewBox="0 0 26 28" className="-mt-2 drop-shadow">
                <path d="M13 27 2 4a3 3 0 0 1 2.7-4h16.6A3 3 0 0 1 24 4Z" fill="var(--color-brand-active)" stroke="var(--color-accent)" strokeWidth="1.5" />
              </svg>
            </span>
            <div className="size-full rounded-full bg-brand p-10 shadow-lift">
              <div className="relative size-full overflow-hidden rounded-full">
                <div
                  aria-hidden="true"
                  className="size-full rounded-full"
                  style={
                    {
                      background: gradient,
                      transform: `rotate(${shownRotation}deg)`,
                      transition: phase === "spinning" && rotation !== null ? `transform ${SPIN_MS}ms cubic-bezier(0.12, 0.8, 0.12, 1)` : "none",
                    } as CSSProperties
                  }
                >
                  {segments.map((percent, index) => (
                    <span
                      key={index}
                      className="absolute inset-0"
                      style={{ transform: `rotate(${index * slice + slice / 2}deg)` }}
                    >
                      <span className={cx("absolute top-[7%] left-1/2 -translate-x-1/2 font-numeric text-sm font-bold", tone(percent).text)}>
                        <bdi dir="ltr">{percent}%</bdi>
                      </span>
                    </span>
                  ))}
                </div>
                {/* Running stitch just inside the rim (atelier detail) */}
                <span aria-hidden="true" className="pointer-events-none absolute inset-4 rounded-full border border-dashed border-accent/80" />
              </div>
            </div>
            {/* Hub */}
            <span
              aria-hidden="true"
              className="absolute top-1/2 left-1/2 flex size-64 -translate-1/2 items-center justify-center rounded-full border-2 border-accent bg-surface font-brand text-xs text-brand shadow-soft"
            >
              VEERLA
            </span>
          </div>

          {/* Result / action, announced to screen readers */}
          <div aria-live="polite" className="flex w-full flex-col items-center gap-10">
            {showResult && win ? (
              <>
                <p className="text-lg font-semibold text-brand">{format(t.won, { percent: win.percent })}</p>
                <p className="text-sm text-ink">{format(t.wonLine, { percent: win.percent })}</p>
                <p className="text-xs text-ink-muted">{format(t.expiresIn, { hours: hoursLeft(win.expires_at, now) })}</p>
                <button
                  type="button"
                  popoverTarget={WHEEL_ID}
                  popoverTargetAction="hide"
                  className={buttonClass({ className: "mt-4 w-full" })}
                >
                  {t.shop}
                </button>
              </>
            ) : expired ? (
              <p className="text-sm font-semibold text-ink-muted">{t.expired}</p>
            ) : (
              <>
                {phase === "error" && <p className="text-sm font-semibold text-danger">{t.error}</p>}
                <button
                  type="button"
                  onClick={spin}
                  disabled={phase === "spinning"}
                  className={buttonClass({ size: "lg", className: "w-full" })}
                >
                  {phase === "spinning" ? t.spinning : t.spin}
                </button>
              </>
            )}
          </div>
          <p className="text-2xs text-ink-muted">{terms}</p>
        </div>
      </div>
    </>
  );
}

function WheelIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 3v18M3 12h18M5.6 5.6l12.8 12.8M18.4 5.6 5.6 18.4" />
      <circle cx="12" cy="12" r="2.2" fill="currentColor" />
    </svg>
  );
}

function GiftIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3.5" y="9" width="17" height="11" rx="1.5" />
      <path d="M2.5 9h19M12 9v11" />
      <path d="M12 9C10 5.5 6.5 5 6.5 7S9.5 9 12 9Zm0 0c2-3.5 5.5-4 5.5-2S14.5 9 12 9Z" />
    </svg>
  );
}
