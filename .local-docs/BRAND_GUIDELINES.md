# VEERLA — Brand Guidelines

Last updated: 2026-12-18 · Decision: `DECISIONS.md` → D-010

This is the single reference for the VEERLA look, voice and brand assets. It supersedes the visual parts of `HOME_SPEC.md`, `design-reference/*` and the plum/gold/velvet rules in D-004 to D-007. Code is the implementation: tokens in `src/app/globals.css`, fonts in `src/app/fonts.ts`, motion in `src/styles/motion.css`.

## 1. Positioning

- **VEERLA** is a gender-neutral contemporary fashion brand: original in-house designs, selected materials, attention to detail. Customer ideas may inspire future collections.
- **Store name in titles, metadata and sharing:** "Veerla Store", so the business is clear. "VEERLA" (uppercase, Cinzel) is the brand mark inside the page.
- **Visual direction:** Modern Fashion Editorial — calm light backgrounds, generous whitespace, big confident type, photography first, one deep brand color, champagne used sparingly.
- **Never promise** guaranteed manufacture of a customer idea, made-to-measure or custom tailoring. The wording is "may become", "قد تصبح".

## 2. Color

### Brand palette

| Name | Hex | Role |
|---|---|---|
| Slate | `#35566B` | Primary: buttons, links, selected states, footer, offers band |
| Dusty | `#8EA9BC` | Secondary: decoration only (never text) |
| Graphite | `#22292F` | Text |
| Champagne | `#B39B76` | Accent: hairlines, small badges, the nav capsule edge. Use sparingly. |
| Sand / Linen / Parchment / Oat | `#EFE9DF` / `#F7F3EC` / `#EAE3D7` / `#E5DCCD` | The beige surface family (owner, "studio" direction, 2026-12-18). It replaced Chalk and White: there is no pure white surface. |

### Semantic tokens

Components use semantic tokens only (`bg-canvas`, `text-ink`, `bg-brand` …). No hex, `rgb()` or font names in components. Product colors (swatches) and product photos come from data and are not brand tokens.

| Token | Value | Use | Contrast |
|---|---|---|---|
| `canvas` | `#efe9df` Sand | Page background | — |
| `surface` | `#f7f3ec` Linen | Cards, drawers, fields, nav capsule | — |
| `surface-muted` | `#eae3d7` Parchment | Alternate section band | — |
| `surface-sunken` | `#e5dccd` Oat | Photo frames, skeletons (no small text) | — |
| `ink` | `#22292f` | Body text and headings | 12.2 on Sand |
| `ink-muted` | `#545d66` | Secondary text | ≥ 5.3 on every beige and on Mist |
| `brand` | `#35566b` | Primary actions, links | 7.0 on Sand |
| `brand-hover` / `brand-active` | `#2a4556` / `#1f3442` | Interaction states; Navy end of `bg-deep` | — |
| `brand-soft` (Mist) | `#dfe7ec` | Selected backgrounds, savings chip, blue end of `bg-rise` / `bg-fall` | brand text on it 6.2 |
| `on-brand` / `on-brand-muted` | `#ffffff` / `#c9d6df` | Text on Slate | 7.8 / 5.3 |
| `secondary` | `#8ea9bc` | Decoration only | never text |
| `accent` | `#b39b76` | Hairlines, dots, discount badge (with `ink` text, 5.5), capsule edge | never text on light backgrounds |
| `accent-ink` | `#6f5b3e` | Champagne-toned text on light backgrounds | ≥ 4.5 on Parchment, 5.1 on Mist |
| `accent-soft` | `#d8c6a6` | Champagne text on Slate (eyebrows) | 4.7 on brand |
| `line` | `#d9cfbf` | Hairline borders | decorative |
| `line-strong` | `#757d84` | Field and control borders | ≥ 3.2 on every beige |
| `focus` | `#35566b` | Focus ring | 7.0 |
| `danger` / `success` / `warning` (+ `-soft`) | `#b42318` / `#256a41` / `#8a5300` | States | ≥ 5.4 on Sand |
| `disabled` / `on-disabled` | `#e2dace` / `#8c939a` | Disabled controls | WCAG exempt |

### Band gradients (utilities in `globals.css`, used through `<Section tone>`)

| Utility / tone | Gradient | Use |
|---|---|---|
| `bg-rise` / `rise` | Sand → Mist (top to bottom) | First band of a pair (best sellers, your idea) |
| `bg-fall` / `fall` | Mist → Sand | The band right below a `rise` (new arrivals, how to order): the two read as one soft wave |
| `bg-deep` / `deep` | Slate → Navy, 135° | Offers band; sets `on-brand` text |

Contrast was checked at both ends of every gradient (values in the token table).

Rules:
- WCAG AA: body text ≥ 4.5:1, large text and UI borders ≥ 3:1. Check new pairs before you add them.
- State is never shown by color alone. Pair it with an icon, text or a ring.
- Champagne is an accent, not a theme. Give it at most one or two touches per screen.

## 3. Typography

Loaded with `next/font/google` as CSS variables (`src/app/fonts.ts`). No other font families.

| Font | Use | Weights |
|---|---|---|
| **Alexandria** | Arabic (the whole UI in `/ar`) | 400 body · 500 nav/buttons · 600 headings · 700 hero |
| **Manrope** | English (the whole UI in `/en`) and all prices/numbers (`[data-price]`, `font-numeric`, tabular figures) | 400 · 500 · 600 prices/headings · 700 |
| **Cinzel** Medium (500) | Only when the name "VEERLA" appears as text (e.g. the product-page eyebrow). Not preloaded. | 500 |

Roles: `font-sans` follows the locale (Alexandria first in Arabic, Manrope first in English), `font-numeric` is Manrope, and `font-brand` is Cinzel.

### Scale (`@theme inline` in `globals.css`)

These are the **only** font sizes in the project. No one-off `text-[13px]` values.

| Token | Size | Use |
|---|---|---|
| `text-numeral` | clamp 56 → 104px, line height 1 | The big offer figure |
| `text-display` | clamp 32 → 64px | Slogan band (row 1; row 2 is 0.6em, light) |
| `text-h1` | clamp 30 → 44px | Page titles and the hero title |
| `text-h2` | clamp 26 → 36px | Section titles |
| `text-h3` | clamp 19 → 24px | Card and panel titles |
| `text-lead` | clamp 17 → 20px | Intro paragraphs |
| `text-2xl` / `text-xl` | 24 / 20px | Prices (product page, totals) |
| `text-lg` / `text-base` | 18 / 16px | Body; product names and review text on cards are 16 |
| `text-sm` | 14px | UI text, nav links, buttons, Arabic eyebrows |
| `text-xs` | 12px | Latin eyebrows, compact switches, notes |
| `text-2xs` | 11px | Counters and tiny badges only |

Line heights switch per locale (Arabic: display 1.3, h1 1.35, h2 1.4, h3 1.5, body 1.85, small 1.75; English: 1.08 / 1.15 / 1.2 / 1.3 / 1.65 / 1.55, with −0.02em on display and −0.01em on headings).

Rules:
- **Arabic gets no letter-spacing and no uppercase.** Line heights are taller because Arabic has ascenders and descenders.
- `.eyebrow`: `text-xs`, 600, uppercase, tracking 0.18em in English. In Arabic it is `text-sm` with no tracking and no uppercase. Latin eyebrows inside Arabic pages use `dir="ltr"` (the `Eyebrow` component does it) so they keep the English treatment.
- Headings use weight 600; the hero title uses 700.

## 4. Logo

Supplied by the designer; **never rebuild it with text or CSS**. Every file shares one 1000×588 canvas, so the layers line up exactly.

| File | Content |
|---|---|
| `public/assets/imgs/veerla/veerla-logo.webp` | Full logo (header, menu, footer, sheen mask) |
| `public/assets/imgs/veerla/veerla-logo-feather.webp` | Feather layer (intro animation) |
| `public/assets/imgs/veerla/veerla-logo-words.webp` | Words layer (intro animation) |
| `docs/brand/veerla-logo.png` | Original master |

- **Animation (hero intro):** the feather writes the words, a pen glow follows, then a sheen passes over the logo. Pure CSS in `motion.css`, driven by `<html data-intro>` (pending/play/seen). It plays once per session, clicking the logo replays it, and it is skipped with `prefers-reduced-motion`. The stage has a fixed `aspect-ratio: 1000 / 588`, so it causes no layout shift.
- **Minimum height:** 48px on screen.
- **Clear space:** at least the height of the feather's tip around the logo. Nothing overlaps the logo.
- **Backgrounds:** Sand, Linen or Slate. The one exception is the brand fabric photo (`hero-fabric.webp`, slate to champagne folds): behind the home hero (`.hero-scrim`) and, since 2026-12-20 (owner), behind every dark band (offers band, your idea, footer) via `FabricBackdrop` / `Section tone="fabric"` with the `.fabric-veil` Slate veil. No other photos, busy textures or champagne backgrounds.
- **Contrast note:** the logo's copper (≈ `#C69777`) is warmer than the Champagne token, and on Sand it reaches only about 2.3:1. Logos are exempt from WCAG, but the brand name must also exist as accessible text (`alt` / `aria-label`). *Open point for the designer:* align the copper with Champagne, or supply a darker variant for light backgrounds.
- **Favicon / app icon:** `src/app/icon.png` (512) and `apple-icon.png` (180) are the feather on a slate rounded square. They are temporary renders until the designer supplies a flat vector mark.
- **Social sharing image:** `public/assets/imgs/veerla/og-image.png` (1200×630, logo on chalk with a slate band). It is referenced from `openGraph.images` in `src/app/[lang]/layout.tsx`. Product pages use their main product photo instead.

## 5. Messaging

| Use | Arabic | English |
|---|---|---|
| Main slogan (hero, titles) | لا نكرّر نبتكر (no full stops, owner) | Beyond the Ordinary |
| Difference | الاختلاف من تصميمنا | Different by Design |
| Craft | من الفكرة إلى أدق التفاصيل | From Concept to Creation |
| Ideas | فكرتك قد تصبح تصميمنا القادم | Your Idea. Our Next Creation. |
| Collection | تصاميم تحمل بصمتنا | Our Signature Designs |
| Call to action | اكتشفوا الاختلاف | Discover the Difference |

The About text is the owner's approved text (`src/mocks/home-content.ts`, owner-editable from the dashboard later).

## 6. Voice and tone

- Confident, calm and precise. Short sentences, no exclamation marks, no hype ("best ever", "unbeatable").
- **Arabic is Modern Standard (فصحى) and gender-neutral:**
  - Controls and buttons use verbal nouns (مصدر): «إضافة إلى الحقيبة», «متابعة», «تأكيد الطلب».
  - Explanations speak as «نحن»: «نرسل لكم…», «نتواصل معكم…».
  - Marketing calls address the reader in the plural: «اكتشفوا الاختلاف».
  - An unvowelled «ك» (e.g. «فكرتك») is acceptable; it reads for every gender.
- English mirrors the meaning, not the words. Title Case for slogans, sentence case for UI.
- **WhatsApp honesty:** the site always says that opening WhatsApp is not a confirmed order, and that the owner confirms the order afterwards.

## 7. Photography

- Editorial, real fabric and fit, natural light, neutral or beige-toned backgrounds. No heavy filters.
- Product photos are 3:4 portrait (1500×2000 WebP) with no logo or watermark (D-007).
- **Home hero (owner, 2026-12-18):** a full-bleed fabric photo (`public/assets/imgs/veerla/hero-fabric.webp`, slate to champagne folds, decorative) with no product photo. The logo is the focal point (owner, 2026-12-20): it spans the width (up to 1120px, capped by the viewport height) and clearly outweighs the text; the slogan is `text-h2`, the line under it is small, and the buttons use the default size. The white text is centered, and on laptops the hero fills the screen with the nav capsule floating over it. `.hero-scrim` is a vertical slate veil, 25% at the top and 80% from about 83% down, which keeps the text at 4.5:1 or more over the light folds. The trade-off is that the champagne at the bottom reads darker than in the original photo.
- The About photo (`about-studio.webp`, 1122×1402, 4:5) is a studio scene in the brand palette: navy and sand garments, flat sketches, swatches, a sewing machine.
- *Gap:* current mock product photos are women's homewear on a pink-nude background. Replace them when the new collection is photographed.

## 8. UI principles

- **Shapes:** buttons are pills (`rounded-btn` 999px), cards are 12px (`rounded-card`), fields are 10px (`rounded-field`).
- **Cards:** Linen surface, hairline border, dark text even inside Slate bands. Elevation (`shadow-lift`) appears on hover only.
- **Buttons** (`src/components/ui/button.tsx`): `primary` (slate), `outline`, and on slate or photos `light` (Linen, slate text) and `outline-light`. One primary action per view. Icon buttons: `plain`, `light`, `on-brand`, `danger` (red trash icon to remove from the bag).
- **Shared layout components** (`src/components/ui/`): `Container` (max 1440px, gutters 20 / 48 / 80px), `Section` (tone, 80px rhythm, `fill`), `SectionHeading` (start or centered), `Eyebrow`, `Carousel` (`tone="on-brand"` on Slate). Use them instead of styling bands by hand.
- **Header (owner, 2026-12-19):** no announcement bar. A sticky **floating capsule**: Linen → Sand, a Champagne 1px edge and a soft Slate shadow, no glass (glass hid the words). Order: logo · nav · tools, with equal space between the three groups. Nav (14px) mirrors the home sections: Products · Offers · Best sellers · New arrivals · Your idea · About (the logo goes home); the section in view is a Slate pill. Tools: language as an abbreviation (EN / ع), currency toggle, a hairline, search, wishlist, bag at the edge. Home has no logo: the nav starts the row and the capsule floats over the hero. The capsule gets slimmer on scroll (CSS scroll timeline). The capsule is laptop only (≥ 1024px).
- **Mobile and tablet nav (owner, 2026-12-20):** a floating rounded top bar (Linen → Sand, Champagne edge): logo at the reading start, search and menu in round framed buttons at the end. Once the page scrolls (60 → 180px) it slides away and the floating Slate **tab bar** slides in (CSS scroll timeline; without support both stay): Home · Products · Offers · Wishlist · Bag (with count) · Menu; the current page is a Linen pill. The product page keeps the top bar and has no tab bar (its sticky buy bar takes the place). The menu opens full screen with numbered links (01–06), language and currency at the bottom.
- **Rhythm (owner, 2026-12-20):** 80px of empty space between the content of two bands (`py-40` each). On laptops and up (≥ 1024px) the hero and every main band fill one screen under the capsule: offers, best sellers, new arrivals, about, your idea, reviews. Photos (About, a single offer) size from `--fill-h` (screen − 84px nav − 80px padding); slider cards are a full quarter of the row (owner), so on short laptop screens a band runs longer than one screen. The short bands (values, how to order, slogan band) keep their natural height. On screens shorter than ~800px a band can still run a few dozen pixels longer.
- **Bands:** pairs of `rise` / `fall` gradients, Parchment for About, Slate → Navy for offers. No heavy dividers.
- **Why VEERLA band (owner, 2026-12-20):** the first band under the hero. A Mist → Sand band, so it flows out of the Slate hero (the slogan marquee was removed by the owner). Pillars are compact Linen cards: an icon in a Mist disc, a Champagne-ink number (01–04), title and one line; one column on phones (icon beside the text), two on tablets, four in a row from lg. Hover lifts the card and turns the disc Slate.
- **Product card — "hang tag" (owner, 2026-12-20):** 3:4 photo with the tilt and satin light. The bag button hangs off the lower edge of the photo (Linen ring, like a tag eyelet). A Champagne running stitch just inside the card edge (runs on hover), lace trim under the photo and a woven body (see Atelier details). On the photo: the discount as a small **luggage tag** (Linen card, jute-deep leather edge, inner running stitch, brass eyelet, jute cord running off the card edge), tilted in the start corner so it never covers the face; the best-seller rank as a Slate seal and the stock note at the end corner. Body: the name (2 lines on phones, 1 from md, fixed so every card is the same height), then one row with the price and small color dots (up to 4, then "+N"). Offers add the "Save $X" chip under that row.
- **Offers band (owner, 2026-12-20):** on the fabric. Intro: eyebrow, title with a Champagne "up to N%" pill, the "limited time" chip and subtitle, "all offers". **One offer:** the screen splits in half (intro | one large card). **Two or more:** the intro is a title row and the cards are a slider, a full quarter of the row each on laptops. Every card shows "Save $X". No countdown (offers have no public end date).
- **Your idea:** a builder (garment, fabric color, short note, live sketch) that writes the WhatsApp message. It never promises manufacture.
- **Accents:** a short Champagne hairline, the capsule edge, the running stitch. Other ornaments stay out (diamonds, silk waves, velvet, butterflies), except the atelier details below.
- **Atelier details (D-012, owner 2026-12-20):** textile touches, CSS / inline SVG only, decoration only.
  - Tokens: `jute` #b8976a, `jute-deep` #8b6b43, `lace` #fffdf8, `kraft` #ead9bb. Kraft is the only one that carries text (ink 10.6, brand 5.6, ink-muted 4.8).
  - `.weave` faint linen weave (product card body) · `.burlap` coarse jute (idea backdrop) · `.twine` twisted jute cord (hero and footer hems, slider progress, idea sheet) · `.lace-edge` scalloped lace (under card photos) · `.bow-mark` Champagne bow (before every eyebrow; jute bow on the idea sheet) · `.arabesque-frame` one-color Champagne tile border (About image only).
  - Product card: the running stitch inside the edge runs while hovered (off with reduced motion); the discount is a luggage tag on a jute cord; the lace under the photo is fine and low (6px scallops, 85% lace) so it stays a quiet, not frilly, detail.
- **Motion:** CSS only and subtle: logo writing, hero rise, slider progress thread, About parallax and reading fill, photo tilt and satin light (mouse only), capsule settle. All disabled with `prefers-reduced-motion`; content is visible without JS.

## 9. Accessibility checklist

- AA contrast per §2. Visible focus ring (`focus` token) on every control.
- Arabic RTL and English LTR use logical properties (`ms/me`, `ps/pe`, `inset-s/e`).
- Touch targets ≥ 44px (`Button` md = 44px, lg = 52px).
- Icon-only buttons have translated accessible names. Decorative SVGs carry `aria-hidden`.
- Checkout steps use `aria-current="step"`, focus moves to the step heading, and errors move focus to the first invalid field.
