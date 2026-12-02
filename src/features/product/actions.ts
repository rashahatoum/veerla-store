"use server";
// Options for the quick "add to bag" window on product cards. Cards only carry
// summary data, so colors × sizes × variant ids are fetched on demand.

import { getProduct } from "@/lib/repositories/catalog";
import type { Availability, Localized } from "@/types/catalog";

export type QuickAddOptions = {
  slug: string;
  name: Localized;
  colors: {
    slug: string;
    name: Localized;
    hex: string;
    sizes: { label: string; variant_id: number | null; availability: Availability }[];
  }[];
};

export async function getQuickAddOptions(slug: unknown): Promise<QuickAddOptions | null> {
  if (typeof slug !== "string" || !/^[a-z0-9-]{1,120}$/.test(slug)) return null;
  const product = await getProduct(slug);
  if (!product) return null;

  return {
    slug: product.slug,
    name: product.name,
    colors: product.colors.map(({ color }) => ({
      slug: color.slug,
      name: color.name,
      hex: color.hex,
      sizes: product.sizes.map((size) => {
        const variant = product.variants.find((v) => v.color_id === color.id && v.size_id === size.id);
        return {
          label: size.label,
          variant_id: variant?.id ?? null,
          availability: variant?.availability ?? "out_of_stock",
        };
      }),
    })),
  };
}
