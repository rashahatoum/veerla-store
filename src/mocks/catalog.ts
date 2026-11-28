import type {
  Color,
  Localized,
  Price,
  ProductImage,
  ProductSummary,
} from "@/types/catalog";

// Mock data shaped exactly like the planned API. Prices and the exchange
// rate are illustrative only.
//
// Photos: public/assets/imgs/products/<product-slug>/<color-slug>-NN.<ext>
// NN = position in the gallery; 01 is the main photo shown on cards.

/** Mock USD→SYP rate (new Syrian pound). Owner-managed in the real system. */
const MOCK_USD_TO_SYP = 150;
/** Mirrors Laravel's `syp_rounding_step` setting. */
const SYP_ROUNDING_STEP = 10;

/** Simulates the API: USD price is the source, SYP is derived and rounded. */
function price(usdCents: number): Price {
  const syp =
    Math.round((usdCents * MOCK_USD_TO_SYP) / 100 / SYP_ROUNDING_STEP) *
    SYP_ROUNDING_STEP;
  return {
    usd: { amount: usdCents, currency: "USD" },
    syp: { amount: syp, currency: "SYP" },
  };
}

/** Simulates an active offer: `price` = offer price, `compare_at_price` = regular price. */
function offer(regularCents: number, offerCents: number) {
  return { price: price(offerCents), compare_at_price: price(regularCents) };
}

const regular = (usdCents: number) => ({ price: price(usdCents), compare_at_price: null });

const colors = {
  black: { id: 1, slug: "black", name: { ar: "أسود", en: "Black" }, hex: "#111111" },
  cream: { id: 2, slug: "cream", name: { ar: "كريمي", en: "Cream" }, hex: "#E9DCC9" },
  navy: { id: 3, slug: "navy", name: { ar: "كحلي", en: "Navy" }, hex: "#1C2340" },
  cocoa: { id: 4, slug: "cocoa", name: { ar: "بني كاكاو", en: "Cocoa" }, hex: "#4A2318" },
  beige: { id: 5, slug: "beige", name: { ar: "بيج", en: "Beige" }, hex: "#C9AE90" },
  rosePink: { id: 6, slug: "rose-pink", name: { ar: "وردي", en: "Rose pink" }, hex: "#D27A8C" },
  whiteGold: { id: 7, slug: "white-gold", name: { ar: "أبيض بذهبي", en: "White & gold" }, hex: "#F4EEE3" },
  blackGold: { id: 8, slug: "black-gold", name: { ar: "أسود بذهبي", en: "Black & gold" }, hex: "#141012" },
  brownGold: { id: 9, slug: "brown-gold", name: { ar: "بني بذهبي", en: "Brown & gold" }, hex: "#4A2A1E" },
  beigeBurgundy: { id: 10, slug: "beige-burgundy", name: { ar: "بيج بخمري", en: "Beige & burgundy" }, hex: "#DCC3A8" },
  skyBlueWhite: { id: 11, slug: "sky-blue-white", name: { ar: "سماوي بأبيض", en: "Sky blue & white" }, hex: "#8DB1D8" },
} satisfies Record<string, Color>;

const loungeSets = {
  slug: "lounge-sets",
  name: { ar: "أطقم بيت", en: "Lounge sets" },
};

type Shot = { alt: Localized; role?: ProductImage["role"] };

let nextImageId = 1;

/** Builds a color's ordered gallery from the folder convention above. */
function gallery(
  productSlug: string,
  colorSlug: string,
  shots: Shot[],
  { ext = "webp", width = 1500, height = 2000 } = {},
): ProductImage[] {
  return shots.map((shot, index) => ({
    id: nextImageId++,
    url: `/assets/imgs/products/${productSlug}/${colorSlug}-${String(index + 1).padStart(2, "0")}.${ext}`,
    width,
    height,
    alt: shot.alt,
    role: shot.role ?? (index === 0 ? "main" : "detail"),
  }));
}

/** Old single-collage mocks (960×1280 JPG) until the owner sends separate photos. */
const collage = (productSlug: string, colorSlug: string, alt: Localized) =>
  gallery(productSlug, colorSlug, [{ alt }], { ext: "jpg", width: 960, height: 1280 });

/** product id → color slug → ordered gallery. Detail pages use all of it, cards use [0]. */
export const mockGalleries: Record<number, Record<string, ProductImage[]>> = {
  2: {
    cream: collage("winter-deer-set", "cream", {
      ar: "طقم كريمي مطرّز بغزال وأشجار شتوية",
      en: "Cream set embroidered with a deer and winter trees",
    }),
  },
  3: {
    navy: gallery("crossover-hood-set", "navy", [
      { alt: { ar: "طقم هودي كحلي بياقة متقاطعة وبنطلون واسع، صورة كاملة", en: "Navy crossover-neck hoodie and flared pants, full look" } },
      { alt: { ar: "تفصيل كم الهودي الكحلي والجيبة", en: "Close-up of the navy hoodie cuff and pocket" } },
      { alt: { ar: "خصر البنطلون الكحلي المطاطي مع الجيبة", en: "Elastic waistband and pocket of the navy pants" } },
      { alt: { ar: "جيبة الكنغر والحبال المجدولة بالهودي الكحلي", en: "Kangaroo pocket and braided cords of the navy hoodie" } },
    ]),
    beige: gallery("crossover-hood-set", "beige", [
      { alt: { ar: "طقم هودي بيج بياقة متقاطعة وبنطلون واسع، صورة كاملة", en: "Beige crossover-neck hoodie and flared pants, full look" } },
      { alt: { ar: "الياقة المتقاطعة مع حبال مجدولة وحلقات معدنية", en: "Crossover neckline with braided cords and metal eyelets" } },
      { alt: { ar: "جيبة الكنغر وكم الهودي البيج", en: "Kangaroo pocket and sleeve of the beige hoodie" } },
      { alt: { ar: "خصر البنطلون البيج المطاطي مع الجيبة", en: "Elastic waistband and pocket of the beige pants" } },
      { alt: { ar: "البنطلون البيج الواسع من تحت بطوله الكامل", en: "The beige flared pants, full length" }, role: "other" },
    ]),
  },
  4: {
    cocoa: collage("cocoa-velvet-set", "cocoa", {
      ar: "طقم مخمل بني بتطريز ذهبي",
      en: "Brown velvet set with gold embroidery",
    }),
  },
  5: {
    "rose-pink": gallery("rose-set", "rose-pink", [
      { alt: { ar: "طقم جاكيت بسحاب وبنطلون واسع وردي بخطوط فضية، صورة كاملة", en: "Rose pink zip jacket and wide-leg pants with silver piping, full look" } },
      { alt: { ar: "الجاكيت الوردي من قدّام مع ورد على الجيوب", en: "Front of the rose pink jacket with flower pocket details" } },
      { alt: { ar: "الخطوط الفضية المنحنية وجيبة الوردة", en: "Curved silver piping and flower pocket" } },
      { alt: { ar: "خصر البنطلون الوردي المطاطي", en: "Elastic waistband of the rose pink pants" } },
      { alt: { ar: "البنطلون الوردي الواسع بطوله الكامل", en: "The rose pink wide-leg pants, full length" }, role: "other" },
    ]),
    "white-gold": gallery("rose-set", "white-gold", [
      { alt: { ar: "طقم جاكيت بسحاب وبنطلون أبيض بخطوط ذهبية، صورة كاملة", en: "White zip jacket and pants with gold piping, full look" } },
      { alt: { ar: "الجاكيت الأبيض بياقة عالية وسحاب ذهبي", en: "White jacket with a stand collar and gold zip" } },
      { alt: { ar: "كم منفوخ وجيبة بوردة ذهبية", en: "Puff sleeve and pocket with a gold-edged flower" } },
      { alt: { ar: "خصر البنطلون الأبيض وطرف الجاكيت", en: "Waistband of the white pants and jacket hem" } },
      { alt: { ar: "البنطلون الأبيض الواسع بخطوط ذهبية بطوله الكامل", en: "The white wide-leg pants with gold piping, full length" }, role: "other" },
    ]),
  },
  6: {
    "black-gold": gallery("royal-collar-set", "black-gold", [
      { alt: { ar: "طقم جاكيت أسود بياقة عالية وبنطلون واسع بخطوط ذهبية، صورة كاملة", en: "Black stand-collar jacket and wide-leg pants with gold piping, full look" } },
      { alt: { ar: "الياقة العالية بحافة ذهبية وسحاب ذهبي", en: "Stand collar with gold edging and a gold zip" } },
      { alt: { ar: "الخط الذهبي على كم الجاكيت الأسود", en: "Gold piping along the black jacket sleeve" } },
      { alt: { ar: "خصر البنطلون الأسود المطاطي مع الخط الذهبي", en: "Elastic waistband of the black pants with gold piping" } },
      { alt: { ar: "البنطلون الأسود الواسع بخط ذهبي جانبي", en: "The black wide-leg pants with a gold side stripe" }, role: "other" },
    ]),
    "brown-gold": gallery("royal-collar-set", "brown-gold", [
      { alt: { ar: "طقم جاكيت بني بياقة عالية وبنطلون واسع بخطوط ذهبية، صورة كاملة", en: "Brown stand-collar jacket and wide-leg pants with gold piping, full look" } },
      { alt: { ar: "الياقة العالية البنية بحافة ذهبية وسحاب ذهبي", en: "Brown stand collar with gold edging and a gold zip" } },
      { alt: { ar: "جيبة منحنية بحافة ذهبية وزر ذهبي", en: "Curved pocket with gold edging and a gold button" } },
      { alt: { ar: "خصر البنطلون البني المطاطي مع الخط الذهبي", en: "Elastic waistband of the brown pants with gold piping" } },
      { alt: { ar: "البنطلون البني الواسع بخط ذهبي جانبي", en: "The brown wide-leg pants with a gold side stripe" }, role: "other" },
      { alt: { ar: "الطقم البني من ورا", en: "The brown set from the back" }, role: "back" },
      { alt: { ar: "الخط الذهبي على الكم البني", en: "Gold piping along the brown sleeve" } },
    ]),
  },
  7: {
    "beige-burgundy": gallery("wave-hood-set", "beige-burgundy", [
      { alt: { ar: "طقم هودي بيج بخطوط خمرية متموجة وبنطلون واسع، صورة كاملة", en: "Beige hoodie and flared pants with wavy burgundy piping, full look" } },
      { alt: { ar: "قبعة الهودي ببطانة خمرية وحبال خمرية بأطراف ذهبية", en: "Hood with burgundy lining and burgundy cords with gold tips" } },
      { alt: { ar: "الخط الخمري المتموج على الكم والإسوارة الخمرية", en: "Wavy burgundy piping on the sleeve and burgundy cuff" } },
      { alt: { ar: "خصر البنطلون البيج المطاطي مع الخط الخمري", en: "Elastic waistband of the beige pants with burgundy piping" } },
      { alt: { ar: "البنطلون البيج الواسع بخط خمري متموج", en: "The beige flared pants with a wavy burgundy stripe" }, role: "other" },
      { alt: { ar: "الطقم البيج من ورا", en: "The beige set from the back" }, role: "back" },
    ]),
    "sky-blue-white": gallery("wave-hood-set", "sky-blue-white", [
      { alt: { ar: "طقم هودي سماوي بخطوط بيضا متموجة وبنطلون واسع، صورة كاملة", en: "Sky blue hoodie and flared pants with wavy white piping, full look" } },
      { alt: { ar: "قبعة الهودي ببطانة بيضا وحبال بيضا بأطراف ذهبية", en: "Hood with white lining and white cords with gold tips" } },
      { alt: { ar: "الخط الأبيض المتموج على الكم والإسوارة البيضا", en: "Wavy white piping on the sleeve and white cuff" } },
      { alt: { ar: "خصر البنطلون السماوي المطاطي مع الجيبة", en: "Elastic waistband and pocket of the sky blue pants" } },
      { alt: { ar: "البنطلون السماوي الواسع بخط أبيض متموج", en: "The sky blue flared pants with a wavy white stripe" }, role: "other" },
      { alt: { ar: "الطقم السماوي من ورا", en: "The sky blue set from the back" }, role: "back" },
    ]),
  },
};

/** Card colors: each color with its main photo, in gallery order. */
function cardColors(productId: number, list: Color[]) {
  return list.map((color) => ({ color, image: mockGalleries[productId][color.slug][0] }));
}

export const mockProducts: ProductSummary[] = [
  {
    id: 2,
    slug: "winter-deer-set",
    name: { ar: "طقم غزال الشتاء", en: "Winter Deer Set" },
    category: loungeSets,
    ...regular(2800),
    colors: cardColors(2, [colors.cream]),
    availability: "low_stock",
    is_new: true,
  },
  {
    id: 3,
    slug: "crossover-hood-set",
    name: { ar: "طقم الهودي المتقاطع", en: "Crossover Hood Set" },
    category: loungeSets,
    ...regular(2500),
    colors: cardColors(3, [colors.navy, colors.beige]),
    availability: "in_stock",
    is_new: true,
  },
  {
    id: 4,
    slug: "cocoa-velvet-set",
    name: { ar: "طقم كاكاو المخمل المطرّز", en: "Cocoa Velvet Set" },
    category: loungeSets,
    ...offer(3800, 3000),
    colors: cardColors(4, [colors.cocoa]),
    availability: "in_stock",
    is_new: true,
  },
  {
    id: 5,
    slug: "rose-set",
    name: { ar: "طقم روز", en: "Rose Set" },
    category: loungeSets,
    ...regular(3400),
    colors: cardColors(5, [colors.rosePink, colors.whiteGold]),
    availability: "in_stock",
    is_new: true,
  },
  {
    id: 6,
    slug: "royal-collar-set",
    name: { ar: "طقم الياقة الملكية", en: "Royal Collar Set" },
    category: loungeSets,
    ...regular(3600),
    colors: cardColors(6, [colors.blackGold, colors.brownGold]),
    availability: "in_stock",
    is_new: true,
  },
  {
    id: 7,
    slug: "wave-hood-set",
    name: { ar: "طقم الهودي المموّج", en: "Wave Hood Set" },
    category: loungeSets,
    ...offer(3400, 2800),
    colors: cardColors(7, [colors.beigeBurgundy, colors.skyBlueWhite]),
    availability: "in_stock",
    is_new: true,
  },
];
