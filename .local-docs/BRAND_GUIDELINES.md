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
| Slate | `#35566B` | Primary: buttons, links, footer, selected states |
| Dusty | `#8EA9BC` | Secondary: decoration only (never text) |
| Chalk | `#F4F2ED` | Page background |
| Graphite | `#22292F` | Text |
| Champagne | `#B39B76` | Accent: hairlines, small badges, dots. Use sparingly. |
| White | `#FFFFFF` | Surfaces: cards, panels, fields |

### Semantic tokens

Components use semantic tokens only (`bg-canvas`, `text-ink`, `bg-brand` …). No hex, `rgb()` or font names in components. Product colors (swatches) and product photos come from data and are not brand tokens.

| Token | Value | Use | Contrast |
|---|---|---|---|
| `canvas` | `#f4f2ed` | Page background | — |
| `surface` | `#ffffff` | Cards, drawers, fields | — |
| `surface-muted` | `#e6edf2` | Alternate section band (cool) | — |
| `surface-sunken` | `#e9e6df` | Skeletons, image placeholders | — |
| `ink` | `#22292f` | Body text and headings | 13.16 on canvas · 14.72 on surface |
| `ink-muted` | `#545d66` | Secondary text | 5.99 on canvas · 5.67 on surface-muted |
| `brand` | `#35566b` | Primary actions, links | 6.97 on canvas |
| `brand-hover` / `brand-active` | `#2a4556` / `#1f3442` | Interaction states | white on hover 10.08 |
| `brand-soft` | `#dfe7ec` | Selected backgrounds, icon tiles | brand text on it ≈ 6.2 |
| `on-brand` | `#ffffff` | Text on brand | 7.79 |
| `on-brand-muted` | `#c9d6df` | Secondary text on brand (footer) | 5.26 |
| `secondary` | `#8ea9bc` | Decoration only | 2.19 on canvas, never text |
| `accent` | `#b39b76` | Hairlines, dots, badge backgrounds | 2.39 on canvas, never text on light backgrounds; `ink` on it 5.52 |
| `accent-ink` | `#7a6546` | Champagne-toned text on light backgrounds (eyebrows, stars) | 4.97 on canvas |
| `accent-soft` | `#d8c6a6` | Champagne text on brand (footer headings), pen glow | 4.66 on brand |
| `line` | `#ddd9d0` | Hairline borders | decorative |
| `line-strong` | `#7d858c` | Field and control borders | 3.35 on canvas (non-text ≥ 3) |
| `focus` | `#35566b` | Focus ring | 6.97 on canvas |
| `danger` / `success` / `warning` (+ `-soft` backgrounds) | `#b42318` / `#2b7a4b` / `#8a5300` | States | 6.57 / 5.27 / 6.33 on white |
| `disabled` / `on-disabled` | `#e4e2dc` / `#8c939a` | Disabled controls | 2.40 (WCAG exempts disabled controls) |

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

### Scale (fluid, `@theme inline` in `globals.css`)

| Token | Size | Arabic line height | English line height / tracking |
|---|---|---|---|
| `text-display` | clamp 36 → 68px | 1.3 | 1.08 / −0.02em |
| `text-h1` | clamp 30 → 44px | 1.35 | 1.15 / −0.01em |
| `text-h2` | clamp 26 → 36px | 1.4 | 1.2 / −0.01em |
| `text-h3` | clamp 19 → 24px | 1.5 | 1.3 |
| `text-lead` | clamp 17 → 20px | 1.85 | 1.65 |
| body | 16px | 1.85 | 1.65 |
| small (`text-sm`/`xs`) | 14 / 12px | 1.75 | 1.55 |

Rules:
- **Arabic gets no letter-spacing and no uppercase.** Line heights are taller because Arabic has ascenders and descenders.
- `.eyebrow`: 12px, 600, uppercase, tracking 0.18em in English. In Arabic it is 13px with no tracking and no uppercase. Latin eyebrows inside Arabic pages use `dir="ltr"` so they keep the English treatment.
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
- **Backgrounds:** chalk, white or slate. The one exception is the home hero: the logo sits over the brand fabric photo (`hero-fabric.webp`, slate to champagne folds) under the `.hero-scrim` slate veil. No other photos, busy textures or champagne backgrounds.
- **Contrast note:** the logo's copper (≈ `#C69777`) is warmer than the Champagne token, and on chalk it reaches only about 2.3:1. Logos are exempt from WCAG, but the brand name must also exist as accessible text (`alt` / `aria-label`). *Open point for the designer:* align the copper with Champagne, or supply a darker variant for light backgrounds.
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

- Editorial, real fabric and fit, natural light, neutral or chalk-toned backgrounds. No heavy filters.
- Product photos are 3:4 portrait (1500×2000 WebP) with no logo or watermark (D-007).
- **Home hero (owner, 2026-12-18):** a full-bleed fabric photo (`public/assets/imgs/veerla/hero-fabric.webp`, slate to champagne folds, decorative) with no product photo. The logo spans the width (up to 960px, capped by the viewport height) and the white text is centered. `.hero-scrim` is a vertical slate veil, 25% at the top and 80% from about 83% down, which keeps the text at 4.5:1 or more over the light folds. The trade-off is that the champagne at the bottom reads darker than in the original photo.
- The About photo (`about-studio.webp`, 1122×1402, 4:5) is a studio scene in the brand palette: navy and sand garments, flat sketches, swatches, a sewing machine.
- *Gap:* current mock product photos are women's homewear on a pink-nude background. Replace them when the new collection is photographed.

## 8. UI principles

- **Shapes:** buttons are pills (`rounded-btn` 999px), cards are 12px (`rounded-card`), fields are 10px (`rounded-field`).
- **Cards:** white surface with a hairline border. Elevation (`shadow-lift`) appears on hover only, so the page stays flat and editorial.
- **Buttons** (`src/components/ui/button.tsx`): `primary` (slate), `outline`, and on slate or dark photos `light` (white, slate text) and `outline-light`. One primary action per view.
- **Layout:** light header on chalk with a slate announcement bar, and a slate footer. Sections alternate `canvas` and `surface-muted` and `surface` bands; they are not separated by heavy dividers.
- **Accents:** a short champagne hairline next to an eyebrow, or dots between announcements. No ornaments (diamonds, silk waves, velvet, butterflies).
- **Motion:** CSS only, subtle (fade and rise, `sectionReveal`), always disabled with `prefers-reduced-motion`. Content is visible without JS.

## 9. Accessibility checklist

- AA contrast per §2. Visible focus ring (`focus` token) on every control.
- Arabic RTL and English LTR use logical properties (`ms/me`, `ps/pe`, `inset-s/e`).
- Touch targets ≥ 44px (`Button` md = 44px, lg = 52px).
- Icon-only buttons have translated accessible names. Decorative SVGs carry `aria-hidden`.
- Checkout steps use `aria-current="step"`, focus moves to the step heading, and errors move focus to the first invalid field.
