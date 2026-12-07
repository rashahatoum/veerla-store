import type { AttributeRef } from "@/types/catalog";
import type { SynonymGroup } from "@/lib/domain/search";

// SAMPLE owner-managed lists (dashboard, Phase 7). The owner will replace the
// values; the structure is what the Laravel API returns.

export const productTypes = {
  hoodieSet: { slug: "hoodie-set", name: { ar: "طقم هودي", en: "Hoodie set" } },
  jacketSet: { slug: "jacket-set", name: { ar: "طقم جاكيت", en: "Jacket set" } },
} satisfies Record<string, AttributeRef>;

export const materials = {
  turkishCotton: { slug: "turkish-cotton", name: { ar: "قطن تركي", en: "Turkish cotton" } },
  turkishFleece: { slug: "turkish-fleece", name: { ar: "فليس تركي", en: "Turkish fleece" } },
} satisfies Record<string, AttributeRef>;

export const styleTags = {
  winter: { slug: "winter", name: { ar: "شتوي", en: "Winter" } },
  hood: { slug: "hood", name: { ar: "بقبعة", en: "Hooded" } },
  zip: { slug: "zip", name: { ar: "بسحاب", en: "Zip-up" } },
  wideLeg: { slug: "wide-leg", name: { ar: "بنطلون واسع", en: "Wide-leg pants" } },
  goldDetails: { slug: "gold-details", name: { ar: "تفاصيل ذهبية", en: "Gold details" } },
} satisfies Record<string, AttributeRef>;

/**
 * search_synonyms: any member finds the others. Phrases are allowed
 * ("أطقم بيت"), so "بيجاما" also finds the lounge-sets category.
 */
export const synonymGroups: SynonymGroup[] = [
  ["بيجاما", "بيجامة", "بجامة", "بيجامات", "بجامات", "pajama", "pajamas", "pyjama", "pyjamas", "أطقم بيت", "طقم بيت", "lounge", "loungewear", "homewear"],
  ["هودي", "هوديز", "هوديات", "hoodie", "hoodies", "hood", "كبوشون", "كابيشون"],
  ["جاكيت", "جاكيتات", "جاكيتة", "jacket", "jackets"],
  ["سحاب", "سحّاب", "زيبر", "سستة", "zip", "zipper"],
  ["فليس", "فلیس", "بولار", "fleece", "polar"],
  ["قطن", "قطني", "قطنية", "cotton"],
  ["تركي", "تركية", "turkish"],
  ["مخمل", "مخملي", "قطيفة", "velvet"],
  ["ساتان", "ستان", "satin"],
  ["شتوي", "شتوية", "شتاء", "شتا", "winter"],
  ["كحلي", "نيفي", "navy"],
  ["وردي", "زهري", "بمبي", "روز", "pink", "rose"],
  ["أسود", "سودا", "black"],
  ["أبيض", "بيضا", "white"],
  ["بيج", "beige"],
  ["بني", "بنّي", "brown"],
  ["سماوي", "أزرق", "زرقا", "blue", "sky"],
  ["خمري", "نبيتي", "عنابي", "burgundy"],
  ["ذهبي", "دهبي", "gold", "golden"],
];
