import Image from "next/image";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";
import { getLocale } from "@/i18n/get-dictionary";
import { localize } from "@/lib/domain/localize";
import type { AboutSection as AboutContent } from "@/types/content";

/**
 * "About us" — text is owner-managed (HomeContent.about). Anchor: #about.
 * Two equal columns so photo and text weigh the same: the photo (4:5) drifts
 * inside its frame and carries crop marks like a pattern piece; the story
 * "inks in" as it is read (motion.css → .parallax-img / .read-fill).
 */
export async function AboutSection({ content }: { content: AboutContent }) {
  const locale = await getLocale();
  const t = (value: Parameters<typeof localize>[0]) => localize(value, locale);

  return (
    <Section
      id="about"
      aria-labelledby="about-title"
      tone="muted"
      fill
      containerClassName="grid items-center gap-48 lg:grid-cols-2 lg:gap-80"
    >
      {/* Owner-managed image (4:5), same ratio on every screen so nothing is cropped.
          Laptops: also capped by the screen height. Framed by the one-color
          arabesque border (owner, D-012; the 12px frame is inside the width). */}
      <div className="arabesque-frame mx-auto w-full max-w-460 lg:max-w-[min(460px,calc((var(--fill-h)-24px)*0.8))]">
        <div className="overflow-hidden rounded-card bg-surface-sunken">
          <Image
            src={content.image.url}
            alt={t(content.image.alt)}
            width={content.image.width}
            height={content.image.height}
            sizes="(min-width: 1024px) 460px, (min-width: 528px) 460px, 100vw"
            className="parallax-img aspect-4/5 w-full object-cover"
          />
        </div>
      </div>

      <div className="flex flex-col gap-20 text-center lg:text-start">
        {/* Centered on phones, at the reading start beside the photo on desktop. */}
        <Eyebrow align="center" className="lg:text-left lg:rtl:text-right">
          OUR STORY
        </Eyebrow>
        <h2 id="about-title" className="text-h2 text-ink">
          {t(content.title)}
        </h2>
        <p className="text-lead font-medium text-brand">{t(content.lead)}</p>
        {content.body.map((paragraph, index) => (
          <p key={index} className="read-fill text-lead text-ink-muted">
            {t(paragraph)}
          </p>
        ))}
        <p className="mt-8 flex items-center justify-center gap-14 text-lg font-semibold text-ink lg:justify-start">
          <span aria-hidden="true" className="h-2 w-48 shrink-0 rounded-full bg-accent" />
          {t(content.closing)}
        </p>
      </div>
    </Section>
  );
}
