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
        photoBadge={
          // Only the short discount badge sits on the photo; everything else is in the card body.
          discount > 0 && (
            // dir="ltr" stays on the inner text: on the outer span it would flip inset-s.
            <span className="absolute inset-s-8 top-8 rounded-full bg-accent px-10 py-3 font-numeric text-xs font-semibold text-ink">
              <bdi dir="ltr">-{discount}%</bdi>
            </span>
          )
        }
        chips={
          (rank !== undefined || badge) && (
            <div className="flex flex-wrap items-center gap-6">
              {/* Best sellers: the rank as a small Slate chip in the card body (owner). */}
              {rank !== undefined && (
                <span className="inline-flex h-24 min-w-24 items-center justify-center rounded-full bg-brand px-8 font-numeric text-xs font-semibold text-on-brand">
                  #{rank}
                </span>
              )}
              {badge && (
                <span className="inline-flex h-24 items-center rounded-full bg-danger-soft px-10 text-[11px] font-semibold whitespace-nowrap text-danger">
                  {badge}
                </span>
              )}
            </div>
          )
        }
        price={
          <div className="flex flex-col items-start gap-6">
            <Price
              price={product.price}
              compareAt={product.compare_at_price}
              className="text-sm font-semibold text-ink"
            />
            {showSavings && product.compare_at_price && discount > 0 && (
              <Savings
                template={dict.offers.savings}
                saved={{
                  usd: amountSaved(product.price.usd, product.compare_at_price.usd),
                  syp: amountSaved(product.price.syp, product.compare_at_price.syp),
                }}
              />
            )}
          </div>
        }
      />
    </Card>
  );
}

/** "Save $6" chip: the amount is a <Price>, so it follows the chosen currency. */
function Savings({ template, saved }: { template: string; saved: PriceDto }) {
  const [before, after = ""] = template.split("{amount}");
  return (
    <span className="inline-flex items-center gap-4 rounded-full bg-brand-soft px-10 py-3 text-xs font-semibold text-brand">
      {before}
      <Price price={saved} className="font-numeric" />
      {after}
    </span>
  );
}
