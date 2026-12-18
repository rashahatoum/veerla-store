import Image from "next/image";
import { ButtonLink, ForwardArrow } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { localize } from "@/lib/domain/localize";
import type { MediaImage } from "@/types/content";
import { HeroEffects } from "./hero-effects";
import { LogoIntro } from "./logo-intro";

type Props = {
  /** Owner-managed background (dashboard → HomeContent.hero.background). */
  background: MediaImage;
};

/**
 * Home hero (D-010, revised by the owner): full-bleed fabric background with
 * a Slate scrim for legibility; the feather writes the logo across the width,
 * then the slogan, one line of copy and two calls to action, all centered.
 */
export async function Hero({ background }: Props) {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  const t = dict.hero;
  const alt = localize(background.alt, locale);

  return (
    <section aria-labelledby="hero-title" className="relative isolate flex flex-col overflow-hidden bg-brand lg:min-h-svh">
      <Image
        src={background.url}
        alt={alt}
        aria-hidden={alt ? undefined : true}
        fill
        preload
        sizes="100vw"
        className="-z-20 object-cover"
      />
      <div aria-hidden="true" className="hero-scrim absolute inset-0 -z-10" />
      {/* Light on satin (follows the mouse) + intro bookkeeping. */}
      <HeroEffects />

      <Container className="flex flex-1 flex-col items-center justify-center gap-14 pt-112 pb-56 text-center md:pt-120 md:pb-72 xl:pt-124">
        <LogoIntro replayLabel={`${dict.brand.name} — ${t.replayIntro}`} />

        <p className="rise eyebrow text-on-brand">{t.eyebrow}</p>
        <h1 id="hero-title" className="rise rise-d1 text-h1 font-bold text-on-brand">
          {t.title}
        </h1>
        <p className="rise rise-d2 max-w-520 text-base text-on-brand">{t.subtitle}</p>

        <div className="rise rise-d3 mt-8 flex flex-wrap justify-center gap-12">
          <ButtonLink href={`/${locale}/products`} variant="light" size="lg">
            {t.ctaPrimary}
            <ForwardArrow />
          </ButtonLink>
          <ButtonLink href={`/${locale}#ideas`} variant="outline-light" size="lg">
            {t.ctaSecondary}
          </ButtonLink>
        </div>
      </Container>

      {/* Hem stitch along the bottom edge of the fabric. */}
      <span aria-hidden="true" className="stitch absolute inset-x-20 bottom-14 text-on-brand/45 md:inset-x-48 xl:inset-x-80" />
    </section>
  );
}
