"use client";
// Client island of IdeasSection: the shopper picks a piece and a color, the
// sketch redraws itself in that color, and the WhatsApp message carries the
// choices plus an optional short description. Native radios + textarea, so it
// works with keyboard and screen readers; the link is a plain wa.me URL.

import { useId, useState } from "react";
import { buttonClass } from "@/components/ui/button";
import { WhatsAppIcon } from "@/features/layout/header-icons";
import type { Dictionary } from "@/i18n/get-dictionary";
import { cx } from "@/lib/cx";
import { whatsappMessageUrl } from "@/lib/domain/whatsapp-order";
import { FABRIC_COLORS, GARMENTS, type FabricColorId, type GarmentId } from "./idea-options";

const NOTE_MAX = 300;

type Props = {
  labels: Dictionary["ideas"];
  whatsappNumber: string;
};

export function IdeaBuilder({ labels: t, whatsappNumber }: Props) {
  const id = useId();
  const [garment, setGarment] = useState<GarmentId>("hoodie");
  const [color, setColor] = useState<FabricColorId>("navy");
  const [note, setNote] = useState("");

  const b = t.builder;
  const fabric = FABRIC_COLORS[color];
  const shape = GARMENTS[garment];
  const lines = [
    t.whatsappMessage,
    `${b.messageType}: ${b.types[garment]}`,
    `${b.messageColor}: ${b.colors[color]}`,
    note.trim() && `${b.messageNote}: ${note.trim().slice(0, NOTE_MAX)}`,
  ].filter(Boolean);
  const href = whatsappMessageUrl(whatsappNumber, lines.join("\n"));

  return (
    <div className="grid overflow-hidden rounded-card border border-line bg-surface md:grid-cols-[1fr_1.1fr]">
      {/* The sheet: live preview of the idea. */}
      {/* Atelier: the idea sheet is aged kraft paper tied with jute twine and a bow on burlap. */}
      <figure className="burlap relative flex items-center justify-center px-20 py-32 md:px-32 md:py-48">
        <div className="relative flex w-full max-w-400 -rotate-1 flex-col items-center gap-16 rounded-[3px] bg-kraft px-20 pt-36 pb-24 shadow-lift">
          <span aria-hidden="true" className="twine absolute -inset-x-28 top-14 h-6 rotate-1" />
          <span aria-hidden="true" className="bow-mark absolute top-4 left-1/2 h-24 w-36 -translate-x-1/2 bg-jute-deep" />
        <figcaption className="flex w-full items-center justify-between text-xs text-ink-muted">
          <span className="font-semibold text-brand">{b.sheet}</span>
          <span aria-live="polite">
            {b.types[garment]} · {b.colors[color]}
          </span>
        </figcaption>
        <svg aria-hidden="true" viewBox="0 0 200 220" className="h-auto w-220 md:w-320" strokeLinecap="round" strokeLinejoin="round">
          {/* key: a new piece remounts the paths, which replays the draw animation. */}
          <g key={garment}>
            {shape.shapes.map((d) => (
              <path
                key={d}
                d={d}
                pathLength={1}
                className="sketch-draw transition-[fill] duration-500"
                fill={fabric.hex}
                stroke="var(--color-brand)"
                strokeWidth="1.6"
              />
            ))}
            {shape.details.map((d) => (
              <path
                key={d}
                d={d}
                pathLength={1}
                className="sketch-draw transition-[stroke] duration-500"
                fill="none"
                stroke={fabric.dark ? "var(--color-on-brand-muted)" : "var(--color-brand)"}
                strokeWidth="1.3"
              />
            ))}
          </g>
          {/* Measuring line beside the piece. */}
          <path d="M190 30v160M185 30h10M185 190h10" stroke="var(--color-accent)" strokeWidth="1.2" fill="none" />
        </svg>
        </div>
      </figure>

      {/* The choices. */}
      <div className="flex flex-col gap-24 px-20 py-28 md:px-40 md:py-40 lg:gap-16 lg:py-28">
        <fieldset className="flex flex-col gap-10">
          <legend className="mb-10 text-sm font-semibold text-ink lg:mb-6">{b.typeLabel}</legend>
          <div className="flex flex-wrap gap-8">
            {(Object.keys(GARMENTS) as GarmentId[]).map((value) => (
              <label key={value} className="cursor-pointer">
                <input
                  type="radio"
                  name={`${id}-garment`}
                  value={value}
                  checked={garment === value}
                  onChange={() => setGarment(value)}
                  className="peer sr-only"
                />
                <span className="flex min-h-44 items-center rounded-btn border border-line-strong px-18 text-sm font-medium text-ink transition-colors peer-checked:border-brand peer-checked:bg-brand peer-checked:text-on-brand peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-focus hover:border-brand">
                  {b.types[value]}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-10">
          <legend className="mb-10 text-sm font-semibold text-ink lg:mb-6">
            {b.colorLabel}: <span className="font-normal text-ink-muted">{b.colors[color]}</span>
          </legend>
          <div className="flex flex-wrap gap-10">
            {(Object.keys(FABRIC_COLORS) as FabricColorId[]).map((value) => (
              <label key={value} className="cursor-pointer" title={b.colors[value]}>
                <input
                  type="radio"
                  name={`${id}-color`}
                  value={value}
                  checked={color === value}
                  onChange={() => setColor(value)}
                  aria-label={b.colors[value]}
                  className="peer sr-only"
                />
                <span
                  aria-hidden="true"
                  className={cx(
                    "block size-36 rounded-full border border-line-strong ring-offset-2 ring-offset-surface transition",
                    "peer-checked:ring-2 peer-checked:ring-brand peer-focus-visible:outline-2 peer-focus-visible:outline-offset-4 peer-focus-visible:outline-focus",
                  )}
                  style={{ backgroundColor: FABRIC_COLORS[value].hex }}
                />
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-col gap-6">
          <label htmlFor={`${id}-note`} className="text-sm font-semibold text-ink">
            {b.noteLabel}
          </label>
          <textarea
            id={`${id}-note`}
            rows={2}
            maxLength={NOTE_MAX}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder={b.notePlaceholder}
            className="w-full rounded-field border border-line-strong bg-canvas px-14 py-12 text-base text-ink transition-colors placeholder:text-ink-muted focus-visible:border-brand focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-focus/40"
          />
        </div>

        <a href={href} target="_blank" rel="noopener noreferrer" className={buttonClass({ size: "lg", className: "w-full" })}>
          <WhatsAppIcon />
          {t.cta}
        </a>
        <p className="text-xs text-ink-muted">{t.note}</p>
      </div>
    </div>
  );
}
