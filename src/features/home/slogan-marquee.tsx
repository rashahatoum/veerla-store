import { getDictionary } from "@/i18n/get-dictionary";

/** Small four-point spark between phrases (Champagne). */
function Spark() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="mx-[0.35em] inline-block size-[0.42em] shrink-0 text-accent">
      <path fill="currentColor" d="M12 0c.6 6.2 5.8 11.4 12 12-6.2.6-11.4 5.8-12 12-.6-6.2-5.8-11.4-12-12C6.2 11.4 11.4 6.2 12 0z" />
    </svg>
  );
}

/**
 * The brand messages as an editorial band between the hero and the
 * values: two rows drift in opposite directions while the band crosses the
 * screen (scroll-driven CSS, motion.css → .marquee-row). Purely decorative —
 * the same phrases are real text elsewhere — so it is hidden from AT.
 */
export async function SloganMarquee() {
  const dict = await getDictionary();
  // Repeated so the row is always wider than the screen while it drifts.
  const phrases = [...dict.marquee, ...dict.marquee, ...dict.marquee];

  const row = (reverse: boolean) => (
    <p
      className={`marquee-row flex w-max items-center whitespace-nowrap ${reverse ? "is-reverse" : ""}`}
    >
      {(reverse ? [...phrases].reverse() : phrases).map((phrase, index) => (
        <span key={index} className="flex items-center">
          {phrase}
          <Spark />
        </span>
      ))}
    </p>
  );

  return (
    <div aria-hidden="true" className="overflow-hidden bg-canvas py-32 select-none md:py-48">
      {/* Owner: smaller band. Row 1 bold Graphite (max 64px); row 2 a lighter echo
          in Slate at about 60% of that size. */}
      <div className="flex flex-col gap-6 text-[clamp(30px,5vw,64px)] leading-[1.3]">
        <div className="font-bold text-ink">{row(false)}</div>
        <div className="text-[0.6em] font-light text-brand">{row(true)}</div>
      </div>
    </div>
  );
}
