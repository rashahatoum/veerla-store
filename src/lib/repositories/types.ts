import type { CartLineInput, CheckoutIntentInput, CheckoutIntentResult, ValidatedCart } from "@/types/cart";
import type { ProductDetail, ProductListQuery, ProductSummary, SearchSuggestions } from "@/types/catalog";
import type { HomeContent, Review } from "@/types/content";
import type { LuckyWheelWin } from "@/types/lucky-wheel";
import type { PublicSettings } from "@/types/settings";

/**
 * Contracts shared by the mock sources and the future Laravel HTTP sources.
 * Keep them aligned with BACKEND_REQUIREMENTS.md §9.
 */
export interface CatalogSource {
  listProducts(query: ProductListQuery): Promise<ProductSummary[]>;
  /** GET /search/suggest?q= — best `limit` matches + total count. */
  suggest(q: string, limit: number): Promise<SearchSuggestions>;
  /** null when the slug does not exist or the product is not published. */
  getProduct(slug: string): Promise<ProductDetail | null>;
  /** GET /products/{slug}/related */
  listRelatedProducts(slug: string, limit: number): Promise<ProductSummary[]>;
  /** GET /products/{slug}/reviews (approved only) */
  listProductReviews(slug: string): Promise<Review[]>;
}

/** Cart and checkout (POST /cart/validate, POST /checkout-intents). Never cached. */
export interface CartSource {
  validateCart(lines: CartLineInput[]): Promise<ValidatedCart>;
  createCheckoutIntent(input: CheckoutIntentInput): Promise<CheckoutIntentResult>;
}

/** Lucky wheel (POST /lucky-wheel/spin; the token is checked inside POST /checkout-intents). */
export interface LuckyWheelSource {
  /** null when the wheel is off or has no valid slices. */
  spin(): Promise<LuckyWheelWin | null>;
  /** null when the token is forged or malformed. Expiry is the caller's check. */
  readToken(token: string): Promise<LuckyWheelWin | null>;
}

/** Public store settings (GET /settings/public). */
export interface SettingsSource {
  getPublicSettings(): Promise<PublicSettings>;
}

/** Owner-managed storefront content (GET /storefront/home). */
export interface ContentSource {
  getHomeContent(): Promise<HomeContent>;
}
