import { ReviewCard, Stars } from "@/components/commerce/review-card";
import { Section } from "@/components/ui/section";
import { SectionHeading } from "@/components/ui/section-heading";
import { format, getDictionary } from "@/i18n/get-dictionary";
import type { ProductDetail } from "@/types/catalog";
import type { Review } from "@/types/content";

/** Approved reviews of this product (anchor #reviews from the rating link), on a quiet Dusty Blue band. */
export async function ProductReviews({ product, reviews }: { product: ProductDetail; reviews: Review[] }) {
  const dict = await getDictionary();
  const t = dict.productPage;

  return (
    <Section id="reviews" aria-labelledby="product-reviews-title" tone="muted">
        <div className="flex flex-wrap items-end justify-between gap-x-16">
          <SectionHeading id="product-reviews-title" eyebrow="REVIEWS" title={dict.reviews.title} />
          {product.rating && (
            <div className="mb-28 flex items-center gap-10">
              <span dir="ltr" className="font-numeric text-2xl font-semibold text-ink">
                {product.rating.average.toFixed(1)}
              </span>
              <Stars rating={product.rating.average} label={format(dict.reviews.rating, { rating: product.rating.average })} size={18} />
              <span className="text-sm text-ink-muted">{format(t.reviewsCount, { count: product.rating.count })}</span>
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
          <p className="rounded-card border border-line bg-surface px-24 py-40 text-center text-ink-muted">{t.noReviews}</p>
        )}
    </Section>
  );
}
