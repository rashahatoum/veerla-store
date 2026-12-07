import type {
  Availability,
  Localized,
  ProductDetail,
  ProductSummary,
  Size,
  SizeChart,
} from "@/types/catalog";
import { mockGalleries, mockProducts } from "./catalog";
import { placeholderReviews } from "./reviews";
import { materials, productTypes, styleTags } from "./search";

// Product detail mocks, built on top of the card data in ./catalog so the two
// never disagree. Texts, measurements and stock are illustrative only.

const letterSizes: Size[] = ["S", "M", "L", "XL"].map((label, index) => ({
  id: index + 1,
  label,
  system: "letter",
  sort_order: index + 1,
}));

/** SAMPLE chart — to be replaced by the owner's real measurements. */
const sampleChart: SizeChart = {
  measurements: [
    { ar: "الصدر", en: "Bust" },
    { ar: "الخصر", en: "Waist" },
    { ar: "الورك", en: "Hips" },
    { ar: "طول البنطلون", en: "Pants length" },
  ],
  rows: [
    { size: "S", values: [88, 70, 94, 100] },
    { size: "M", values: [94, 76, 100, 102] },
    { size: "L", values: [100, 82, 106, 104] },
    { size: "XL", values: [106, 88, 112, 106] },
  ],
};

type Extra = {
  description: Localized;
  product_type: ProductDetail["product_type"];
  material: ProductDetail["material"];
  style_tags: ProductDetail["style_tags"];
  fabric: Localized;
  care: Localized;
  fit_note: Localized | null;
  /** Availability overrides: color slug → size label (default in_stock). */
  stock?: Record<string, Partial<Record<string, Availability>>>;
};

const care: Localized = {
  ar: "غسيل يدوي أو غسالة على برنامج ناعم بمي باردة، بدون مبيّض، ونشر بالظل.",
  en: "Hand wash or gentle machine cycle in cold water, no bleach, dry in the shade.",
};

const extras: Record<number, Extra> = {
  3: {
    description: {
      ar: "طقم هودي بياقة متقاطعة وحبال مجدولة بحلقات معدنية، مع بنطلون واسع من تحت. قصة مريحة ومرتبة لكل اليوم.",
      en: "A crossover-neck hoodie with braided cords and metal eyelets, paired with flared pants — a relaxed, polished fit for all day.",
    },
    // SAMPLE type / material / tags until the owner confirms them.
    product_type: productTypes.hoodieSet,
    material: materials.turkishCotton,
    style_tags: [styleTags.hood, styleTags.wideLeg, styleTags.winter],
    fabric: { ar: "قطن تركي ثقيل وناعم، مبطّن بوبر من جوّا.", en: "Soft heavyweight Turkish cotton, brushed inside." },
    care,
    fit_note: null,
    stock: { navy: { L: "out_of_stock" }, beige: { M: "low_stock" } },
  },
  5: {
    description: {
      ar: "طقم جاكيت بسحاب وبنطلون واسع، بخطوط منحنية بتحدد القصة وورود ناعمة على الجيوب. أنوثة ناعمة لكل يوم.",
      en: "A zip jacket and wide-leg pants with curved piping that shapes the silhouette and soft flower details on the pockets.",
    },
    product_type: productTypes.jacketSet,
    material: materials.turkishCotton,
    style_tags: [styleTags.zip, styleTags.wideLeg],
    fabric: { ar: "قطن تركي ناعم، مبطّن بوبر من جوّا.", en: "Soft Turkish cotton, brushed inside." },
    care,
    fit_note: null,
    stock: { "rose-pink": { S: "low_stock" }, "white-gold": { XL: "out_of_stock" } },
  },
  6: {
    description: {
      ar: "طقم جاكيت بياقة ملكية عالية وسحاب ذهبي، مع خطوط ذهبية على الأكمام وبنطلون واسع. فخامة هادية لإطلالة بيت أنيقة.",
      en: "A royal stand-collar jacket with a gold zip and gold piping on the sleeves, paired with wide-leg pants — quiet luxury at home.",
    },
    product_type: productTypes.jacketSet,
    material: materials.turkishFleece,
    style_tags: [styleTags.zip, styleTags.goldDetails, styleTags.wideLeg, styleTags.winter],
    fabric: { ar: "فليس تركي ناعم ودافي.", en: "Soft, warm Turkish fleece." },
    care,
    fit_note: null,
    stock: { "black-gold": { M: "low_stock" }, "brown-gold": { S: "out_of_stock" } },
  },
  7: {
    description: {
      ar: "طقم هودي ببطانة ملوّنة للقبعة وخطوط متموجة على الأكمام والبنطلون، مع بنطلون واسع من تحت. دفا ولمسة مرحة لكل يوم.",
      en: "A hoodie with a contrast-lined hood and wavy piping on the sleeves and flared pants — warm, with a playful touch.",
    },
    product_type: productTypes.hoodieSet,
    material: materials.turkishFleece,
    style_tags: [styleTags.hood, styleTags.wideLeg, styleTags.winter],
    fabric: { ar: "فليس تركي ناعم ودافي.", en: "Soft, warm Turkish fleece." },
    care,
    fit_note: null,
    stock: { "sky-blue-white": { XL: "low_stock" } },
  },
};

function rating(slug: string): ProductDetail["rating"] {
  const reviews = placeholderReviews.filter((review) => review.product.slug === slug);
  if (reviews.length === 0) return null;
  const average = reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
  return { average: Math.round(average * 10) / 10, count: reviews.length };
}

function toDetail(product: ProductSummary): ProductDetail {
  const extra = extras[product.id];
  const colors = product.colors.map(({ color }) => ({
    color,
    images: mockGalleries[product.id][color.slug],
  }));
  const variants = colors.flatMap(({ color }) =>
    letterSizes.map((size) => ({
      id: product.id * 1000 + color.id * 10 + size.id,
      color_id: color.id,
      size_id: size.id,
      availability: extra.stock?.[color.slug]?.[size.label] ?? ("in_stock" as Availability),
    })),
  );

  return {
    ...product,
    description: extra.description,
    product_type: extra.product_type,
    material: extra.material,
    style_tags: extra.style_tags,
    fabric: extra.fabric,
    care: extra.care,
    fit_note: extra.fit_note,
    colors,
    sizes: letterSizes,
    variants,
    size_chart: sampleChart,
    rating: rating(product.slug),
  };
}

export const mockProductDetails: ProductDetail[] = mockProducts.map(toDetail);
