import { ProductCard } from "@/components/commerce/product-card";
import { ButtonLink, ForwardArrow } from "@/components/ui/button";
import { Carousel } from "@/components/ui/carousel";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";
import { format, getDictionary, getLocale } from "@/i18n/get-dictionary";
import { discountPercent } from "@/lib/domain/money";
import type { ProductSummary } from "@/types/catalog";

/**
 * Owner-picked offers (HomeContent.offers) on the fabric band. The page hides
 * it when off or empty. Owner (2026-12-20): one offer splits the screen in
 * half (text | large card); two or more become a slider under a compact title
 * row, four per row on laptops. No countdown: offers have no end date.
 */
// A full quarter of the row on laptops (owner: four cards fill the width).
const offerItemClass =
  "w-[calc((100%-12px)/2)] sm:w-[calc((100%-24px)/3)] md:w-[calc((100%-48px)/3)] lg:w-[calc((100%-72px)/4)]";

export async function OffersSection({ products }: { products: ProductSummary[] }) {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  const t = dict.offers;

  const best = Math.max(
    0,
    ...products.map((product) =>
      product.compare_at_price ? discountPercent(product.price.usd, product.compare_at_price.usd) : 0,
    ),
  );

  const cards = products.map((product) => (
    <ProductCard
      key={product.id}
      product={product}
      sizes="(min-width: 1024px) 25vw, (min-width: 640px) 32vw, 50vw"
      showSavings
    />
  ));

  const intro = (
    <div className="flex flex-col items-start gap-10">
      <Eyebrow className="text-accent-soft">SPECIAL OFFERS</Eyebrow>
      <div className="flex flex-wrap items-center gap-12">
        <h2 id="offers-title" className="text-h2 text-on-brand">
          {t.title}
        </h2>
        {best > 0 && (
          <p className="inline-flex items-baseline gap-6 rounded-full bg-accent px-14 py-4 text-ink">
            <span aria-hidden="true" className="text-sm">{t.upTo}</span>
            <span aria-hidden="true" className="font-numeric text-lg font-bold">
              <bdi dir="ltr">{best}%</bdi>
            </span>
            <span className="sr-only">{format(t.save, { percent: best })}</span>
          </p>
        )}
      </div>
      <p className="flex flex-wrap items-center gap-x-12 gap-y-8 text-sm text-on-brand-muted md:text-base">
        <span className="inline-flex items-center gap-6 rounded-full border border-on-brand/30 px-12 py-4 text-sm font-medium text-on-brand">
          <ClockIcon />
          {t.limited}
        </span>
        {t.subtitle}
      </p>
    </div>
  );
  const viewAll = (
    <ButtonLink href={`/${locale}/products?tag=offers`} variant="light">
      {t.viewAll}
      <ForwardArrow />
    </ButtonLink>
  );

  if (products.length === 1) {
    return (
      <Section
        id="offers"
        aria-labelledby="offers-title"
        tone="fabric"
        fill
        containerClassName="grid items-center gap-40 lg:grid-cols-2 lg:gap-64"
      >
        <div className="flex flex-col items-start gap-24">
          {intro}
          {viewAll}
        </div>
        {/* Half the screen: one large card, capped by the screen height on laptops. */}
        <div className="mx-auto w-full max-w-320 lg:max-w-[min(380px,max(260px,calc((var(--fill-h)-170px)*0.75)))]">
          {cards[0]}
        </div>
      </Section>
    );
  }

  return (
    <Section id="offers" aria-labelledby="offers-title" tone="fabric" fill>
      <div className="mb-32 flex flex-wrap items-end justify-between gap-24">
        {intro}
        {viewAll}
      </div>
      <Carousel
        tone="on-brand"
        label={t.title}
        labels={{ previous: dict.carousel.previous, next: dict.carousel.next }}
        items={cards}
        itemClassName={offerItemClass}
      />
    </Section>
  );
}

function ClockIcon() {
  return (
    <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  );
}
