import { mockProducts } from "@/mocks/catalog";
import { mockProductDetails } from "@/mocks/product-details";
import { placeholderReviews } from "@/mocks/reviews";
import { synonymGroups } from "@/mocks/search";
import { matchProduct, tokenize, type SearchField } from "@/lib/domain/search";
import type { Localized, ProductDetail, ProductSort, ProductSummary } from "@/types/catalog";
import type { CatalogSource } from "../types";

const sorters: Record<ProductSort, (a: ProductSummary, b: ProductSummary) => number> = {
  newest: (a, b) => b.id - a.id,
  best_selling: (a, b) => a.id - b.id,
  price_asc: (a, b) => a.price.usd.amount - b.price.usd.amount,
  price_desc: (a, b) => b.price.usd.amount - a.price.usd.amount,
};

const both = (text: Localized | null | undefined) => (text ? `${text.ar} ${text.en ?? ""}` : "");

/** Stand-in for the API's normalized `search_text` (§6), with field weights. */
function searchFields(product: ProductDetail): SearchField[] {
  return [
    { text: both(product.name), weight: 3 },
    { text: both(product.product_type?.name), weight: 3 },
    { text: both(product.category.name), weight: 2 },
    { text: both(product.material?.name), weight: 2 },
    ...product.colors.map(({ color }) => ({ text: both(color.name), weight: 2, color: color.slug })),
    { text: product.style_tags.map((tag) => both(tag.name)).join(" "), weight: 1 },
    { text: `${both(product.fabric)} ${both(product.description)}`, weight: 0.5 },
  ];
}

const fieldsBySlug = new Map(mockProductDetails.map((product) => [product.slug, searchFields(product)]));

/** Matching products, best first (in-stock before sold out on equal scores). */
function search(q: string, products: ProductSummary[]): ProductSummary[] {
  const tokens = tokenize(q);
  if (tokens.length === 0) return [];
  return products
    .flatMap((product) => {
      const match = matchProduct(tokens, fieldsBySlug.get(product.slug) ?? [], synonymGroups);
      return match ? [{ product: { ...product, matched_color: match.color }, score: match.score }] : [];
    })
    .sort(
      (a, b) =>
        b.score - a.score ||
        Number(a.product.availability === "out_of_stock") - Number(b.product.availability === "out_of_stock") ||
        b.product.id - a.product.id,
    )
    .map(({ product }) => product);
}

export const mockCatalogSource: CatalogSource = {
  async listProducts({ q, sort, tag, limit } = {}) {
    let list = tag === "offers" ? mockProducts.filter((product) => product.compare_at_price !== null) : mockProducts;
    if (q) list = search(q, list);
    // With a query and no explicit sort the relevance order is kept.
    const sorted = sort || !q ? [...list].sort(sorters[sort ?? "newest"]) : list;
    return limit ? sorted.slice(0, limit) : sorted;
  },

  async suggest(q, limit) {
    const matches = search(q, mockProducts);
    return { query: q, products: matches.slice(0, limit), total: matches.length };
  },

  async getProduct(slug) {
    return mockProductDetails.find((product) => product.slug === slug) ?? null;
  },

  // Simplified stand-in for the API's scoring (§6): same category first, then the rest.
  async listRelatedProducts(slug, limit) {
    const current = mockProducts.find((product) => product.slug === slug);
    const others = mockProducts.filter((product) => product.slug !== slug);
    const sameCategory = others.filter((p) => p.category.slug === current?.category.slug);
    const rest = others.filter((p) => p.category.slug !== current?.category.slug);
    return [...sameCategory, ...rest].slice(0, limit);
  },

  async listProductReviews(slug) {
    return placeholderReviews.filter((review) => review.product.slug === slug);
  },
};
