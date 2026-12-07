import { Card } from "@/components/ui/card";
import { format, getDictionary, getLocale } from "@/i18n/get-dictionary";
import { localize } from "@/lib/domain/localize";
import { discountPercent } from "@/lib/domain/money";
import type { ProductSummary } from "@/types/catalog";
import { Price } from "./price";
import { ProductCardColors } from "./product-card-colors";

type Props = {
  product: ProductSummary;
  /** Card width hint for responsive images. */
  sizes?: string;
  /** Position in a ranked list (Best sellers): shown as a gold numbered badge. */
  rank?: number;
};

/** Product card. Server-rendered; only the photo + color swatches are a client island. */
export async function ProductCard({
  product,
  sizes = "(min-width: 1024px) 25vw, 50vw",
  rank,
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
            <span className="absolute inset-s-8 top-8 rounded-full bg-sale px-10 py-3 text-xs font-bold text-ivory-text shadow-soft">
              <bdi dir="ltr">-{discount}%</bdi>
            </span>
          )
        }
        chips={
          (rank !== undefined || badge) && (
            <div className="flex flex-wrap items-center gap-6">
              {rank !== undefined && (
                <span className="inline-flex h-24 min-w-24 items-center justify-center rounded-full bg-plum-900 px-8 text-xs font-bold text-gold-300 ring-1 ring-gold-500/60">
                  #{rank}
                </span>
              )}
              {badge && (
                <span className="inline-flex h-24 items-center rounded-full bg-sale/10 px-10 text-[11px] font-semibold whitespace-nowrap text-sale">
                  {badge}
                </span>
              )}
            </div>
          )
        }
        price={
          <Price
            price={product.price}
            compareAt={product.compare_at_price}
            className="text-sm font-semibold text-plum-800"
          />
        }
      />
    </Card>
  );
}
