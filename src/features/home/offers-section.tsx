import type { CSSProperties } from "react";
import { ProductCard } from "@/components/commerce/product-card";
import { ButtonLink, ForwardArrow } from "@/components/ui/button";
import { Carousel } from "@/components/ui/carousel";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";
import { format, getDictionary, getLocale } from "@/i18n/get-dictionary";
import { discountPercent } from "@/lib/domain/money";
import type { ProductSummary } from "@/types/catalog";

// Desktop: the rail is exactly as wide as its cards (max 3 visible, the rest
// scroll). With one or two offers the text and the cards sit together, centered,
// so the band never has an empty middle; a single offer gets a larger card.
const GAP = 24;

/**
 * Owner-picked offers (HomeContent.offers) on a Slate → Navy band. The page hides
 * it when off or empty. Start: what the offer is ("limited time", the best
 * discount, all offers). End: the shared product cards with "Save $X".
 * No countdown: offers have no end date in the API (owner: "limited time").
 */
export async function OffersSection({ products }: { products: ProductSummary[] }) {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  const t = dict.offers;

  const best = Math.max(
    0,
    ...products.map((product) =>
      product.compare_at_price ? discountPercent(product.price.usd, product.compare_at_price.usd) : 0,
    ),
  );
  const single = products.length === 1;
  const card = single ? 340 : 280;
  const visible = Math.min(products.length, 3);
  const railStyle = { "--rail-w": `${visible * (card + GAP) - GAP}px` } as CSSProperties;

  const cards = products.map((product) => (
    <ProductCard
      key={product.id}
      product={product}
      sizes={`(min-width: 1024px) ${card}px, (min-width: 640px) 32vw, 50vw`}
      showSavings
    />
  ));

  return (
    <Section
      id="offers"
      aria-labelledby="offers-title"
      tone="deep"
      containerClassName={
        visible < 3
          ? "grid items-center gap-40 lg:grid-cols-[minmax(0,460px)_auto] lg:justify-center lg:gap-96"
          : "grid items-center gap-40 lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-64"
      }
    >
      <div className="flex flex-col items-start gap-18">
        <Eyebrow className="text-accent-soft">SPECIAL OFFERS</Eyebrow>
        <h2 id="offers-title" className="text-h2 text-on-brand">
          {t.title}
        </h2>

        {best > 0 && (
          <p className="flex flex-col gap-4">
            <span className="text-lg text-on-brand-muted">{t.upTo}</span>
            <span className="font-numeric text-[clamp(56px,7vw,104px)] leading-none font-bold text-on-brand">
              <bdi dir="ltr">{best}%</bdi>
            </span>
            <span className="sr-only">{format(t.save, { percent: best })}</span>
          </p>
        )}

        <span aria-hidden="true" className="h-2 w-48 rounded-full bg-accent" />

        <p className="flex flex-wrap items-center gap-x-12 gap-y-8 text-base text-on-brand-muted">
          <span className="inline-flex items-center gap-6 rounded-full border border-on-brand/30 px-12 py-4 text-sm font-medium text-on-brand">
            <ClockIcon />
            {t.limited}
          </span>
          {t.subtitle}
        </p>

        <ButtonLink href={`/${locale}/products?tag=offers`} variant="light" size="lg" className="mt-8">
          {t.viewAll}
          <ForwardArrow />
        </ButtonLink>
      </div>

      <div className="min-w-0 lg:w-(--rail-w)" style={railStyle}>
        <Carousel
          tone="on-brand"
          label={t.title}
          labels={{ previous: dict.carousel.previous, next: dict.carousel.next }}
          items={cards}
          itemClassName={
            single
              ? "w-[min(100%,320px)] lg:w-340"
              : "w-[calc((100%-12px)/2)] sm:w-[calc((100%-24px)/3)] lg:w-280"
          }
        />
      </div>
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
