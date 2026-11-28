import { ReviewCard, Stars } from "@/components/commerce/review-card";
import { SilkWave } from "@/components/silk-wave";
import { SectionHeading } from "@/components/ui/section-heading";
import { format, getDictionary } from "@/i18n/get-dictionary";
import type { ProductDetail } from "@/types/catalog";
import type { Review } from "@/types/content";

/** Approved reviews of this product (anchor #reviews from the rating link), on a nude band with the silk edge. */
export async function ProductReviews({ product, reviews }: { product: ProductDetail; reviews: Review[] }) {
  const dict = await getDictionary();
  const t = dict.productPage;

  return (
    <section
      id="reviews"
      aria-labelledby="product-reviews-title"
      className="relative scroll-mt-96 bg-nude-100 pt-96 pb-64 md:pb-80"
    >
      <SilkWave position="top" color="var(--color-ivory)" backOpacity={0.45} />
      <div className="mx-auto w-full max-w-1360 px-16 md:px-32">
        <div className="flex flex-wrap items-end justify-between gap-x-16">
          <SectionHeading id="product-reviews-title" eyebrow="REVIEWS" title={dict.reviews.title} />
          {product.rating && (
            <div className="mb-28 flex items-center gap-10">
              <span dir="ltr" className="text-2xl font-bold text-plum-900">
                {product.rating.average.toFixed(1)}
              </span>
              <Stars rating={product.rating.average} label={format(dict.reviews.rating, { rating: product.rating.average })} size={18} />
              <span className="text-sm text-mauve-600">{format(t.reviewsCount, { count: product.rating.count })}</span>
            </div>
          )}
        </div>

        {reviews.length > 0 ? (
          <ul className="grid gap-16 md:grid-cols-2 lg:grid-cols-3">
            {reviews.map((review) => (
              <li key={review.id}>
                <ReviewCard review={review} showProduct={false} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-card bg-card px-24 py-40 text-center text-mauve-600 shadow-soft">{t.noReviews}</p>
        )}
      </div>
    </section>
  );
}
