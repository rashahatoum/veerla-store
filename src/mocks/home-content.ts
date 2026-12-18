import type { HomeContent } from "@/types/content";
import { mockProducts } from "./catalog";
import { placeholderReviews } from "./reviews";

/** Simulates the API resolving the owner's ordered product picks. */
function pick(ids: number[]) {
  return ids.flatMap((id) => mockProducts.filter((product) => product.id === id));
}

/** Default home content — what the dashboard starts with. */
export const mockHomeContent: HomeContent = {
  hero: {
    // Full-bleed hero background (landscape). Owner-managed; decorative here (empty alt).
    background: {
      url: "/assets/imgs/veerla/hero-fabric.webp",
      width: 1672,
      height: 941,
      alt: { ar: "", en: "" },
    },
  },
  offers: { enabled: true, products: pick([7]) },
  best_sellers: { enabled: true, products: pick([6, 3, 5, 7]) },
  new_arrivals: { enabled: true, products: pick([7, 6, 5, 3]) },
  about: {
    enabled: true,
    image: {
      url: "/assets/imgs/veerla/about-studio.webp",
      width: 1122,
      height: 1402,
      alt: {
        ar: "استوديو VEERLA: رسومات تصميم لهودي وجاكيت وبنطال، وعيّنات أقمشة، وماكينة خياطة تدرز قماشاً كحلياً",
        en: "The VEERLA studio: design sketches of a hoodie, a jacket and trousers, fabric swatches, and a sewing machine stitching navy fabric",
      },
    },
    title: { ar: "من نحن", en: "About Us" },
    lead: { ar: "تصاميم تحمل بصمتنا.", en: "Our Signature Designs." },
    body: [
      {
        ar: "في VEERLA، نؤمن أن التفرّد يبدأ بفكرة. نصمّم قطعاً تحمل بصمتنا، ونجمع بين جودة الخامات والاهتمام بالتفاصيل لنقدّم أزياء تعبّر عن شخصيتك. ولأن الإبداع يبدأ أحياناً منك، قد تصبح فكرتك تصميمنا القادم.",
        en: "At VEERLA, we believe individuality begins with an idea. We create original designs that combine quality materials, thoughtful details, and distinctive style. And because creativity sometimes starts with you, your idea could become our next creation.",
      },
    ],
    closing: { ar: "من الفكرة إلى أدق التفاصيل.", en: "From Concept to Creation." },
  },
  reviews: { enabled: true, items: placeholderReviews.slice(0, 4) },
};
