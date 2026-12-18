import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Price } from "@/components/commerce/price";
import { ProductsSection } from "@/components/commerce/products-section";
import { Container } from "@/components/ui/container";
import { ProductDetails, ProductHeader, ProductTrust, SizeGuide } from "@/features/product/product-info";
import {
  ProductPurchase,
  ProductPurchaseView,
  type PurchaseColor,
  type PurchaseLabels,
} from "@/features/product/product-purchase";
import { ProductReviews } from "@/features/product/product-reviews";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { localize } from "@/lib/domain/localize";
import { availabilityMatrix, isColorAvailable } from "@/lib/domain/variants";
import {
  getProduct,
  listProductReviews,
  listProducts,
  listRelatedProducts,
} from "@/lib/repositories/catalog";
import { getPublicSettings } from "@/lib/repositories/settings";

/** Prerender every product; new slugs added later render on demand. */
export async function generateStaticParams() {
  const products = await listProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[lang]/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const [locale, product] = await Promise.all([getLocale(), getProduct(slug)]);
  if (!product) return {};
  const main = product.colors[0]?.images[0];
  return {
    title: localize(product.name, locale),
    description: localize(product.description, locale),
    openGraph: main ? { images: [{ url: main.url, width: main.width, height: main.height }] } : undefined,
  };
}

/**
 * The shell stays static; everything that reads `params` streams inside
 * Suspense so client navigations to a product are instant (Cache Components
 * instant-navigation validation). Prerendered slugs still ship full HTML.
 */
export default function ProductPage({ params }: PageProps<"/[lang]/products/[slug]">) {
  return (
    <Suspense fallback={<ProductPageSkeleton />}>
      <ProductContent params={params} />
    </Suspense>
  );
}

function ProductPageSkeleton() {
  return (
    <Container aria-hidden="true" className="animate-pulse pt-20 pb-72 md:pt-28">
      <div className="mb-20 h-14 w-200 rounded-full bg-surface-muted" />
      <div className="grid gap-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,440px)]">
        <div className="aspect-3/4 w-full rounded-card bg-surface-muted lg:mx-auto lg:h-[calc(100dvh-160px)] lg:w-auto" />
        <div className="flex flex-col gap-16 rounded-card bg-surface-sunken/60 p-24">
          <div className="h-12 w-120 rounded-full bg-surface-muted" />
          <div className="h-40 w-240 rounded-full bg-surface-muted" />
          <div className="h-28 w-80 rounded-full bg-surface-muted" />
          <div className="mt-16 flex gap-10">
            <div className="size-44 rounded-full bg-surface-muted" />
            <div className="size-44 rounded-full bg-surface-muted" />
          </div>
          <div className="flex gap-8">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="h-44 w-52 rounded-btn bg-surface-muted" />
            ))}
          </div>
          <div className="mt-8 h-52 w-full rounded-btn bg-surface-muted" />
        </div>
      </div>
    </Container>
  );
}

async function ProductContent({ params }: { params: PageProps<"/[lang]/products/[slug]">["params"] }) {
  const { slug } = await params;
  const [locale, dict, product, settings] = await Promise.all([
    getLocale(),
    getDictionary(),
    getProduct(slug),
    getPublicSettings(),
  ]);
  if (!product) notFound();

  const [reviews, related] = await Promise.all([listProductReviews(slug), listRelatedProducts(slug)]);
  const t = dict.productPage;
  const name = localize(product.name, locale);
  const matrix = availabilityMatrix(product);

  const colors: PurchaseColor[] = product.colors.map(({ color, images }) => ({
    slug: color.slug,
    name: localize(color.name, locale),
    hex: color.hex,
    available: isColorAvailable(matrix, color.slug),
    images: images.map((image) => ({
      url: image.url,
      width: image.width,
      height: image.height,
      alt: localize(image.alt, locale),
    })),
  }));

  const labels: PurchaseLabels = {
    color: t.color,
    size: t.size,
    sizeGuide: t.sizeGuide,
    chooseSize: t.chooseSize,
    addToCart: t.addToCart,
    lowStockSize: t.lowStockSize,
    outOfStock: dict.product.outOfStock,
    gallery: t.gallery,
    thumbnails: t.thumbnails,
    previous: dict.carousel.previous,
    next: dict.carousel.next,
    imageOf: t.imageOf,
  };

  const variantIds: Record<string, Record<string, number>> = {};
  for (const { color } of product.colors) {
    variantIds[color.slug] = {};
    for (const size of product.sizes) {
      const variant = product.variants.find((v) => v.color_id === color.id && v.size_id === size.id);
      if (variant) variantIds[color.slug][size.label] = variant.id;
    }
  }

  const purchase = {
    colors,
    sizes: product.sizes.map((size) => size.label),
    matrix,
    variantIds,
    initialColor: colors.find((c) => c.available)?.slug ?? colors[0].slug,
    hasSizeGuide: product.size_chart !== null,
    labels,
    header: <ProductHeader product={product} />,
    price: <Price price={product.price} />,
    details: <ProductDetails product={product} settings={settings} />,
    trust: <ProductTrust settings={settings} />,
  };

  const crumbSeparator = <li aria-hidden="true" className="h-12 w-px bg-line-strong/50" />;

  // Chalk product area → Dusty Blue reviews band → Chalk related → footer.
  return (
    <>
      <Container className="flex flex-col gap-20 pt-20 pb-72 md:pt-28">
        <nav aria-label={t.breadcrumb}>
          <ol className="flex flex-wrap items-center gap-10 text-sm text-ink-muted">
            <li>
              <Link href={`/${locale}`} className="hover:text-brand">
                {t.home}
              </Link>
            </li>
            {crumbSeparator}
            <li>
              <Link href={`/${locale}/products`} className="hover:text-brand">
                {dict.nav.products}
              </Link>
            </li>
            {crumbSeparator}
            <li aria-current="page" className="font-semibold text-ink">
              {name}
            </li>
          </ol>
        </nav>

        {/* ?color= is read on the client; the prerendered HTML shows the first available color. */}
        <Suspense fallback={<ProductPurchaseView {...purchase} syncUrl={false} />}>
          <ProductPurchase {...purchase} />
        </Suspense>
        <SizeGuide product={product} />
      </Container>

      <ProductReviews product={product} reviews={reviews} />

      {related.length > 0 && (
        <ProductsSection
          id="related"
          eyebrow="YOU MAY ALSO LIKE"
          title={t.related}
          products={related}
          layout="carousel"
        />
      )}
    </>
  );
}
