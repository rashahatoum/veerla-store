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

      <Container className="flex flex-1 flex-col items-center justify-center gap-10 pt-80 pb-48 text-center md:pb-56 lg:pt-112 xl:pt-116">
        {/* The logo is the focal point (owner): it takes most of the height; the
            slogan, copy and buttons stay quiet underneath. */}
        <LogoIntro replayLabel={`${dict.brand.name} — ${t.replayIntro}`} />

        <p className="rise eyebrow text-on-brand">{t.eyebrow}</p>
        <h1 id="hero-title" className="rise rise-d1 text-h2 font-bold text-on-brand">
          {t.title}
        </h1>
        <p className="rise rise-d2 max-w-480 text-sm text-on-brand md:text-base">{t.subtitle}</p>

        <div className="rise rise-d3 mt-6 flex flex-wrap justify-center gap-12">
          <ButtonLink href={`/${locale}/products`} variant="light">
            {t.ctaPrimary}
            <ForwardArrow />
          </ButtonLink>
          <ButtonLink href={`/${locale}#ideas`} variant="outline-light">
            {t.ctaSecondary}
          </ButtonLink>
        </div>
      </Container>

      {/* Jute twine along the bottom edge of the fabric (atelier detail). */}
      <span aria-hidden="true" className="twine absolute inset-x-20 bottom-14 opacity-85 md:inset-x-48 xl:inset-x-80" />
    </section>
  );
}
