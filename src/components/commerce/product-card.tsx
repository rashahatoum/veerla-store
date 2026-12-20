import { Card } from "@/components/ui/card";
import { format, getDictionary, getLocale } from "@/i18n/get-dictionary";
import { localize } from "@/lib/domain/localize";
import { amountSaved, discountPercent } from "@/lib/domain/money";
import type { Price as PriceDto, ProductSummary } from "@/types/catalog";
import { Price } from "./price";
import { ProductCardColors } from "./product-card-colors";

type Props = {
  product: ProductSummary;
  /** Card width hint for responsive images. */
  sizes?: string;
  /** Position in a ranked list (Best sellers): shown as a numbered badge. */
  rank?: number;
  /** Offers band: add "Save $X" under the price when the product is discounted. */
  showSavings?: boolean;
};

/** Product card. Server-rendered; only the photo + color swatches are a client island. */
export async function ProductCard({
  product,
  sizes = "(min-width: 1024px) 25vw, 50vw",
  rank,
  showSavings = false,
}: Props) {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);

  const badge =
    product.availability === "low_stock"
      ? dict.product.lowStock
      : product.availability === "out_of_stock"
        ? dict.product.outOfStock
        : null;
  const discount = product.compare_at_price
    ? discountPercent(product.price.usd, product.compare_at_price.usd)
    : 0;

  const colors = product.colors.map(({ color, image }) => ({
    slug: color.slug,
    name: localize(color.name, locale),
    hex: color.hex,
    image: {
      url: image.url,
      width: image.width,
      height: image.height,
      alt: localize(image.alt, locale),
    },
  }));

  return (
    <Card className="flex h-full flex-col">
      <ProductCardColors
        href={`/${locale}/products/${product.slug}`}
        name={localize(product.name, locale)}
        colors={colors}
        // Search results open on the color named in the query ("بيجامة كحلي").
        initialColor={Math.max(0, colors.findIndex((color) => color.slug === product.matched_color))}
        sizes={sizes}
        colorsLabel={format(dict.product.colorsCount, { count: product.colors.length })}
        quickAdd={
          product.availability === "out_of_stock"
            ? undefined
            : { slug: product.slug, label: format(dict.cart.quickAddTo, { name: localize(product.name, locale) }) }
        }
        photoTags={
          <>
            {/* Luggage tag (owner): Linen card, leather edge, inner stitch, brass eyelet
                and a jute cord, tucked into the corner so it never covers the face. */}
            {discount > 0 && <DiscountTag percent={discount} />}
            {(rank !== undefined || badge) && (
              <span className="absolute inset-e-10 top-10 flex flex-col items-end gap-6">
                {/* Best sellers: the rank as a small Slate seal. */}
                {rank !== undefined && (
                  <span className="flex size-32 items-center justify-center rounded-full border border-accent bg-brand font-numeric text-xs font-semibold text-on-brand shadow-soft">
                    #{rank}
                  </span>
                )}
                {badge && (
                  <span className="rounded-full bg-surface/90 px-10 py-3 text-2xs font-semibold whitespace-nowrap text-danger shadow-soft">
                    {badge}
                  </span>
                )}
              </span>
            )}
          </>
        }
        price={
          <Price
            price={product.price}
            compareAt={product.compare_at_price}
            className="text-sm font-semibold text-ink"
          />
        }
        extra={
          showSavings &&
          product.compare_at_price &&
          discount > 0 && (
            <Savings
              template={dict.offers.savings}
              saved={{
                usd: amountSaved(product.price.usd, product.compare_at_price.usd),
                syp: amountSaved(product.price.syp, product.compare_at_price.syp),
              }}
            />
          )
        }
      />
      {/* Hand-sewn edge: a Champagne running stitch just inside the card (owner);
          on hover it runs like a sewing machine (motion.css → .card-stitch). */}
      <svg aria-hidden="true" className="pointer-events-none absolute inset-5 z-[5] h-[calc(100%-10px)] w-[calc(100%-10px)] overflow-visible">
        <rect
          x="0.5"
          y="0.5"
          rx="7"
          className="card-stitch"
          style={{ width: "calc(100% - 1px)", height: "calc(100% - 1px)" }}
          fill="none"
          stroke="var(--color-accent)"
          strokeDasharray="6 5"
        />
      </svg>
    </Card>
  );
}

/**
 * The discount as a luggage tag: the shape, stitch, eyelet and cord are one SVG
 * (drawn LTR, mirrored in RTL); the percentage is real text laid over it.
 */
function DiscountTag({ percent }: { percent: number }) {
  return (
    <span className="absolute inset-s-8 top-10 block h-34 w-72 -rotate-12 drop-shadow-[0_3px_4px_color-mix(in_oklab,var(--color-ink)_28%,transparent)] rtl:rotate-12">
      <svg aria-hidden="true" viewBox="0 0 72 34" className="absolute inset-0 size-full overflow-visible rtl:-scale-x-100">
        {/* Jute cord: two twisted strands from the eyelet up past the card edge. */}
        <path d="M14 17C9 10 6 2 3-14" fill="none" stroke="var(--color-jute-deep)" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M14 17C12 8 12 0 10-14" fill="none" stroke="var(--color-jute-deep)" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M14 17C9 10 6 2 3-14M14 17C12 8 12 0 10-14" fill="none" stroke="var(--color-jute)" strokeWidth="1.1" strokeDasharray="2 1.4" />
        {/* Leather edge, Linen card, inner running stitch. */}
        <path d="M18 1H68a3 3 0 0 1 3 3V30a3 3 0 0 1-3 3H18L7 24V10Z" fill="var(--color-jute-deep)" />
        <path d="M18.6 3H67.5a1.5 1.5 0 0 1 1.5 1.5V29.5a1.5 1.5 0 0 1-1.5 1.5H18.6L9 23V11Z" fill="var(--color-surface)" />
        <path d="M19.5 5.5H66.5V28.5H19.5L11.5 22V12Z" fill="none" stroke="var(--color-jute-deep)" strokeWidth="0.7" strokeDasharray="2 1.5" />
        {/* Brass eyelet. */}
        <circle cx="14" cy="17" r="3.6" fill="var(--color-accent)" stroke="var(--color-jute-deep)" strokeWidth="0.8" />
        <circle cx="14" cy="17" r="1.7" fill="var(--color-jute-deep)" />
      </svg>
      <span className="absolute inset-y-0 inset-s-20 inset-e-4 flex items-center justify-center font-numeric text-xs font-bold text-ink">
        {/* dir="ltr" stays on the inner text: on the outer span it would flip inset-s. */}
        <bdi dir="ltr">-{percent}%</bdi>
      </span>
    </span>
  );
}

/** "Save $6" chip: the amount is a <Price>, so it follows the chosen currency. */
function Savings({ template, saved }: { template: string; saved: PriceDto }) {
  const [before, after = ""] = template.split("{amount}");
  return (
    <span className="inline-flex w-fit items-center gap-4 rounded-full bg-brand-soft px-10 py-3 text-xs font-semibold text-brand">
      {before}
      <Price price={saved} className="font-numeric" />
      {after}
    </span>
  );
}
