# VEERLA — Project Status

Last updated: 2026-12-18 · Overall frontend progress: **47%** (see `ROADMAP.md`)

## Done
- **Brand redesign (D-010, not committed yet):** new identity per `BRAND_GUIDELINES.md`: Slate/Chalk/Graphite/Champagne semantic tokens (WCAG AA checked), Alexandria + Manrope + Cinzel, the designer's layered logo with the writing animation, an editorial hero, the "Your idea" WhatsApp section, neutral Modern Standard Arabic copy, a step-by-step checkout ending in a WhatsApp explainer, and a new favicon, app icon and social image. Velvet, silk, gold, plum and feather-icon assets were removed.
- **Foundation (Phase 1):** `/ar` (RTL, default) + `/en`, JSON dictionaries, `proxy.ts`, dual-currency display (USD default, SYP switch), typed DTOs + mock repositories behind the future API interfaces, Cache Components (static/PPR pages).
- **Theme & UI:** single theme in `src/app/globals.css` (1px spacing, semantic color, radius, shadow and per-locale type-scale tokens); fonts in `src/app/fonts.ts`; shared primitives in `src/components/ui/` (Button, IconButton, Card, SectionHeading, Carousel).
- **Layout:** light header on chalk (slate announcement bar; centered logo, actions at the end on desktop; logo at the top of the mobile menu); slate footer driven by public settings (D-006).
- **Home:** hero (full-bleed fabric background with a slate veil, feather writes the logo across the width, click to replay, centered slogan and calls to action) → values (4 pillars) → offers grid → best sellers slider → new arrivals slider → about (owner image + text) → your idea (`#ideas`, WhatsApp) → how your order works → reviews slider. All curated sections are owner-managed via `HomeContent` (D-005).
- **Products listing** `/[lang]/products`: all products or `?tag=offers`, sort chips, skeleton (filters still to do).
- **Product page** `/[lang]/products/[slug]` (D-007): one-screen desktop view, swipeable gallery with arrows + thumbnails, color in `?color=`, size radios with stock states, size guide popover (sample chart), fit note, accordions, trust row, reviews band, related slider, sticky add-to-bag bar on phones.
- **Product cards:** color swatches swap the photo and the link.
- **Mock catalog (4 products):** crossover-hood-set, rose-set, royal-collar-set, wave-hood-set (owner's regenerated photos, 2 colors each, no logo on photos). Photos in `public/assets/imgs/products/<product>/<color>-NN.webp` (1500×2000).
- **Sliders** stay inside the content width (no card bleeding past the edges).
- **Cart & WhatsApp checkout (Phase 4, D-008):** bag in localStorage (`src/features/cart/cart-store.ts`, ids + quantities only), header count, mini bag drawer after "Add to bag", `/[lang]/cart` = bag + checkout form on one page, prices re-validated by a Server Action (`POST /cart/validate` mock), checkout intent via Server Action (`POST /checkout-intents` mock, idempotent) → WhatsApp button with the ready message. Product cards: bag button → quick size window (`features/cart/quick-add.tsx`, sizes via Server Action `getQuickAddOptions`). Checkout in 4 steps (contact → delivery → payment → review and send, with a WhatsApp explainer; D-010), still one form, the same validation and the same Server Action. Header bag icon opens the drawer (pop-up, light dismiss); added photos fly into the bag (`features/cart/fly-to-bag.ts`); popovers animate with CSS (`.slide-panel` / `.pop-panel` in `motion.css`). Nav starts with "Home". Pure rules in `src/lib/domain/{cart,checkout,whatsapp-order}.ts`.
- **Search (Phase 5, D-009):** header search panel (`features/search/search-panel.tsx`) with debounced suggestions (`use-search-suggestions.ts`: 350 ms, ≥ 2 letters, abort + per-page cache) from the GET Route Handler `/api/search/suggest` (forwards to the catalog repository). Results on `/[lang]/products?q=` (relevance sort, matched-color cards, no-results recovery). Pure rules in `src/lib/domain/search.ts`; sample types/materials/tags/synonyms in `src/mocks/search.ts`, popular searches in settings.

## Next step
To be chosen by the owner: finish Phase 2 (catalog filters — can reuse the new type/material/tag lists) or start the dashboard (Phase 6).

## Waiting on the owner
- Real size chart(s) and real prices for the mock products.
- More products/photos when ready (offers grid currently shows one mock product).
- Real product types, materials, style tags, search synonyms and popular searches (samples in `src/mocks/search.ts` / `src/mocks/settings.ts`).
- Market address for pickup (placeholder text in `src/mocks/settings.ts`), returns conditions (deferred), hosting/domains — `BACKEND_REQUIREMENTS.md` §13.

## Known issues / notes
- `NEXT_PUBLIC_SITE_URL` is not set, so `metadataBase` is missing and `og:image` URLs point to localhost. Set it once the domain exists.
- Favicon, app icon and social image are temporary renders from the logo PNG; the designer still needs to supply a flat vector mark. The logo's copper (≈ `#C69777`) differs from the Champagne token (open point in BRAND_GUIDELINES §4).
- Mock product photos are women's homewear on a pink-nude background and need replacing to match the gender-neutral direction (the About photo was replaced on 2026-12-18 with `about-studio.webp`). Mock search synonyms and alt texts still mention homewear (product data, intentionally untouched).
- `/[lang]/wishlist` is not built yet (404).
- Search result pages (`/products?q=`) share the listing's metadata; no separate title/noindex per query yet (would need request data outside Suspense).
- The success screen after checkout is not kept on reload (the bag is already emptied; the WhatsApp message would need to be prepared again from a new bag).
- Mock checkout intents live in server memory only (lost on restart) — fine until the Laravel API exists.
- Unknown product slugs render the not-found UI with `noindex` but HTTP 200 (streaming).
- wave-hood beige-burgundy-01 and a few other photos not regenerated by the owner are still the background-removed versions from 2026-11-28.
- Mock exchange rate 150 SYP/USD and mock reviews are placeholders.
- Dev machine is a mechanical HDD: Turbopack dev FS cache disabled; verify visuals with `next build && next start`.
