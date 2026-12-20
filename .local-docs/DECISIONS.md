# VEERLA — Decisions

Only owner-approved decisions are recorded here. Proposals live in the relevant planning docs until approved.

## D-001 — Backend and database (approved 2026-11-19)

- Frontend: Next.js App Router + TypeScript + Tailwind CSS (storefront + private dashboard).
- Backend: separate Laravel REST API; database: MySQL.
- Laravel owns business data, authentication, inventory, order processing and all financial calculations.
- Next.js must not introduce its own database or a competing backend.
- Until the Laravel API is ready, the frontend uses typed mock repositories behind the same interfaces as the live API client.

Supersedes the "backend not decided" note in `CLAUDE.md` → Architecture and security.

## D-002 — Delivery order of work (approved 2026-11-19)

A separate developer builds the Laravel backend. The frontend (storefront + dashboard UI) is built first against mocks. `.local-docs/BACKEND_REQUIREMENTS.md` is the living handoff document for the backend developer and must be updated whenever a frontend decision affects the API.

## D-003 — Business rules answered by the owner (2026-11-19)

| Topic | Decision |
|---|---|
| Digits | Latin digits (123) everywhere. |
| Sizes | Letter (S/M/L) and numeric sizes may both exist, even on the same product. |
| Stock reservation | None at checkout intent. Stock is deducted only when the owner confirms the order. |
| Item cost | No fixed cost per product/variant; each purchase lot has its own cost. **FIFO by lot** (approved). |
| Marketer commission | Fixed amount **per piece**, set by the owner per marketer (not a percentage). |
| Delivery | No zone table. Per-method defaults in USD: pickup 0, home delivery 1.00, shipping 2.50 (estimate); owner can override manually on every order. Delivery cost paid to the company is recorded separately. |
| Currency | Prices set in USD; SYP (new redenominated pound) derived from an owner-updated USD→SYP rate, recalculated automatically and rounded to the nearest 10 new SYP. Rate snapshotted on every confirmed order. |
| Display currency | Default USD; shopper can switch to SYP. |
| Payment | No online payment. Shopper picks Sham Cash or cash on delivery/pickup on the site; the choice goes in the WhatsApp message. Owner can enable/disable each method. |
| Dashboard scope | Two jobs: (1) manage the website content (products, categories, images, stock, settings); (2) accounting (orders, marketers, costs, expenses, capital, profit). |
| Dashboard currency | Everything in the dashboard is in USD (prices, costs, expenses, commissions, delivery fees, reports). |
| Languages | Arabic + English from the start (Arabic default, RTL; English LTR). |
| Dashboard users | Single owner admin for now; marketer accounts possible later. |
| Images | 3:4 portrait direction agreed in principle; detailed image spec pending owner confirmation. |

## D-004 — Home page design (approved 2026-11-20)

> Visuals (fonts, plum/gold palette) superseded by D-010.

- Home page follows `HOME_SPEC.md` + design-reference + owner screenshot notes; fonts and palette replaced accordingly (Amiri / IBM Plex Sans Arabic / Cinzel / Cormorant; plum–gold–nude tokens). *Fonts superseded by D-005.*
- Header nav: Products · Offers · Best sellers · New arrivals · About us; actions: language, currency, search, wishlist, bag. No customer-account icon (no customer accounts).
- Design copy that conflicts with business decisions is replaced: no "free shipping over X SAR", no installments, prices in USD/SYP only.
- "About us" is a section on the home page (`#about`), not a separate page.
- A compact "How your order works" section stays before the footer (WhatsApp ≠ confirmed order).
- Which home content the owner edits from the dashboard: to be agreed later. → Agreed in D-005.

## D-013 — Lucky wheel discount + checkout window (approved 2026-12-20)

- **Owner rules:** one spin per visitor (device); slices 5 / 10 / 15 % repeated to fill the wheel (equal chance per slice, so repeating a value weights it); the discount is on the pieces' price only (never delivery) and, by default, not on pieces already on offer (dashboard switch `exclude_offer_items`); valid 48 hours; shown and hidden from the dashboard.
- **Security:** the server picks the slice and signs the result (token). The token lives in an httpOnly cookie and travels with the checkout intent; the API re-checks signature, expiry and settings and computes the discount itself. The browser's copy is display only.
- **Message & accounting:** the WhatsApp message gets a "VEERLA lucky wheel discount (N%)" line; the intent returns `discount` and `lucky_wheel_percent`; the confirmed order records it in `discount` with its source, so profit reports stay correct.
- **Checkout window:** "Checkout" in the bag drawer opens checkout as a pop-up window over the page; `/cart` stays for direct links. No change to the checkout rules or the Server Action.
- **Tab bar:** search replaced home (home stays in the logo and the menu).

## D-012 — Atelier details: textile touches (approved 2026-12-20)

Full reference: `BRAND_GUIDELINES.md` §8 → Atelier details.

- **Why:** the owner wants a tailor's-workshop feel (burlap, lace, twine, a bow, a tile border) as a distinctive VEERLA signature, especially on the product card.
- **What:** new decoration tokens `jute`, `jute-deep`, `lace`, `kraft`; CSS / inline-SVG utilities `.weave`, `.burlap`, `.twine`, `.lace-edge`, `.bow-mark`, `.arabesque-frame`. No image files, no dependency.
- **Where:** product card (woven body, lace under the photo, running stitch that runs on hover, discount tag hung on twine from a bow); twine hems (hero, footer) and slider progress; a bow before every eyebrow; the idea sheet as kraft paper tied on burlap; a one-color (Champagne) arabesque frame around the About image only.
- **Limits:** decoration only; no text on jute, burlap or lace (kraft carries ink / ink-muted / brand at 4.8:1 or more). The arabesque frame stays one color and in one place. Reverses the "no ornaments" line of D-010 / D-011 for these touches only.

## D-011 — Studio refinements: beige surfaces, nav capsule, rhythm (approved 2026-12-18 → 2026-12-20)

Full reference: `BRAND_GUIDELINES.md` §2, §3, §8.

- **Surfaces:** calm beige family (Sand, Linen, Parchment, Oat) replaces Chalk and White; blue only in details. Band gradients `rise` / `fall` (Sand ↔ Mist) and `deep` (Slate → Navy).
- **Header:** announcement bar removed. Sticky floating beige capsule with a Champagne edge (glass rejected: it hid the text). Logo · nav · tools with equal spacing; nav mirrors the home sections and jumps to them; language shown as EN / ع. Home keeps the logo hidden (the hero writes it).
- **Hero:** larger logo, smaller text (h1), fills the screen on laptops.
- **Offers:** rebuilt as a Slate band: "limited time" (no countdown, no API change), best discount, shared cards with "Save $X".
- **Best sellers:** "#1" chip in the card body; no big rank numerals.
- **Cart:** remove = red trash icon.
- **Rhythm:** 80px between bands; on laptops each main band fills one screen (values, how to order and the slogan band excluded).
- **Type scale:** one ladder of sizes (`2xs` … `numeral`), no one-off pixel sizes.
- **Rejected experiments:** pattern-paper texture, dashed card outlines, big rank numerals, glass nav, featured split offer card.

## D-010 — Brand identity redesign (approved 2026-12-18)

Full reference: `BRAND_GUIDELINES.md`.

- **Positioning:** VEERLA is now a gender-neutral contemporary fashion brand (original in-house designs; customer ideas may inspire future collections). It is no longer women's homewear and underwear. Never promise guaranteed manufacture or custom tailoring.
- **Name:** "Veerla Store" in titles, metadata and sharing, so the business is clear. "VEERLA" is the in-page brand mark.
- **Palette:** Slate `#35566B` (primary), Dusty `#8EA9BC`, Chalk `#F4F2ED` (background), Graphite `#22292F` (text), Champagne `#B39B76` (sparing accent), White. Implemented as semantic tokens only, at WCAG AA.
- **Fonts:** Alexandria (Arabic), Manrope (English and prices), Cinzel Medium only for the "VEERLA" name as text. Aref Ruqaa, Cairo and Cormorant were removed.
- **Logo:** the designer's layered files (full / feather / words on one 1000×588 canvas). The full writing animation is kept.
- **Look:** Modern Fashion Editorial on light chalk. Light header, slate footer, pills kept for buttons, 12px cards, flat surfaces. Velvet, silk, gold diamonds, the feather icon and plum tokens were removed.
- **Copy:** main slogan «لا نكرّر نبتكر» (no full stops, owner revision) / "Beyond the Ordinary", plus supporting messages. Arabic is Modern Standard and gender-neutral (verbal nouns for controls, «نحن» for explanations, plural address for calls).
- **Home:** hero (owner revision 2026-12-18: full-bleed fabric background with a slate veil, the logo across the width, centered slogan and calls to action, no product photo) → values (4 pillars) → offers → best sellers → new arrivals → about → **Your idea** section (`#ideas`, WhatsApp button with a prefilled message) → how your order works → reviews.
- **Checkout in steps (owner):** contact → delivery → payment → review and send. The last step states that the order details will be sent through WhatsApp and explains the three steps. Its button reads "Confirm order and continue to WhatsApp". The success screen tells the shopper to press "Send" in WhatsApp. The steps are presentational only: one form, the same validation and the same Server Action.
- **Favicon/app icon and social image:** generated from the new logo. They are temporary until the designer supplies a flat vector mark.

Supersedes: the visual parts of D-004, D-005 (fonts, 16px cards, soft shadows), D-006 (velvet footer, gold logo) and D-007 (velvet logo band, gold edges, diamonds, feather eyebrow, silk wave). Their business and content rules stay valid.

## D-009 — Search (approved 2026-12-03)

- **Search panel from the header icon** (drops from the top; Esc / outside click close it). Shows popular searches (owner-picked) until the shopper types, then up to 5 matching products with photo and price, and "See all results (n)".
- **No request per keystroke (owner):** suggestions are requested only after typing pauses for 350 ms and the query has at least 2 letters; equivalent spellings share one result, results are cached for the page view, and a newer query cancels the older request. Enter searches immediately.
- **Product description for search (option A):** each product gets a **product type**, a **material** and **style tags** picked from owner-managed lists, plus **synonym groups** (بيجاما = بيجامات = pajamas …). The same lists will drive the catalog filters. Values in the mocks are samples until the owner sends the real ones.
- Matching folds Arabic spellings, every word must match (e.g. "بيجامة كحلي"), and a color named in the query makes the card open on that color.
- **Results live on the products page (option B rejected):** `/[lang]/products?q=` with a "Best match" sort, the usual filters, and a friendly no-results state (suggested searches + a few best sellers).

## D-008 — Cart and WhatsApp checkout (approved 2026-12-02)

- **Add to bag** opens a mini bag drawer from the side (the bag + "Checkout" and "Keep shopping"); the header bag icon shows the number of pieces.
- **Bag and checkout on one page** (`/[lang]/cart`): lines with quantity/remove, customer details, delivery method (with its default fee), payment method, notes, order summary, then "Prepare my WhatsApp order".
- **Required fields:** name and mobile always; city and full address only for home delivery and shipping; notes optional.
- The bag is stored in the browser as variant ids + quantities only; prices and availability are re-checked by the server every time. Sold-out lines block checkout until removed.
- **Product cards have a bag button** (owner, 2026-12-02): it opens a small window with the colors and sizes of that product (card's color preselected, sold-out sizes struck through); choosing a size and "Add to bag" adds it and opens the bag drawer. Sold-out products show no button.
- **"Choose a size" warning is prominent:** red-tinted box with an icon, the size options ringed in red, a short shake (none with reduced motion), and the same message above the sticky add-to-bag bar on phones.
- **The send button sits at the end of the checkout form** (after notes), large and full width, with the total right above it; the summary box shows totals only (sticky beside the form on desktop, before the form on phones).
- **The bag is a pop-up everywhere** (owner, 2026-12-02): the header bag icon opens the bag drawer instead of navigating; tapping outside it or "Keep shopping" closes it. After adding, the product photo glides into the bag icon (≈0.7s, Web Animations API, skipped with reduced motion), then the drawer slides in. Drawer, mobile menu and quick size window animate in and out with CSS only (popover + `@starting-style`).
- **Nav has a "Home" link first** (owner, 2026-12-02); the footer "Shop" column skips it.
- Submitting creates a pending checkout intent (reference `VR-xxxxx`) and shows a "Send the order on WhatsApp" button with the ready message; the bag is emptied. The page states before and after that WhatsApp does not confirm the order.

## D-007 — Logo band, product gallery and product-page branding (approved 2026-11-28)

> Visual branding (velvet band, gold edges and rings, diamonds, feather, silk wave) superseded by D-010. Gallery, layout and photo rules still apply.

- **Logo on pages other than home:** no longer in the nav row; centered on its own velvet band under the nav, framed by gold lines with small diamonds. The mobile menu shows the gold logo at its top.
- **Product gallery:** same on every screen — one large swipeable photo with a "n / total" counter, previous/next arrows on desktop, and all photos as thumbnails underneath (active one ringed in gold).
- **Product page branding:** purchase panel as an ivory card with a soft gold edge; `VEERLA · <category>` Cinzel eyebrow with the feather; gold diamond dividers; three reassurance icons under "Add to bag" (WhatsApp order, delivery/pickup, returns window); reviews on a nude band with the silk wave; selected color ringed in gold.
- Products, photos, prices, offers, stock and size charts are all managed from the dashboard (Phase 7); mocks mirror the API shape.
- **Product cards:** tapping (or hovering) a color swatch swaps the card photo to that color, and the card opens the product in that color (`?color=`).
- **No logo/watermark on product photos** (owner, 2026-12-02): photos stay clean; the brand shows through the site itself.
- **Sliders stay inside the content width:** no partly visible card bleeding past the section edges (owner, 2026-12-02).
- **Product view fits one screen on desktop:** main photo sized by viewport height (3:4), thumbnails in a column beside it, purchase panel capped at the viewport height (scrolls inside if needed), detail accordions closed by default. Phones keep the stacked layout.

## D-006 — Footer and store contact (approved 2026-11-23)

> Footer look (velvet background, gold logo) superseded by D-010: slate background, full logo. Content rules still apply.

- **Returns:** accepted within **48 hours of receiving the order** (owner). Conditions per item type still to confirm.
- **Contact & social** come from public settings (dashboard): WhatsApp number, Instagram, Facebook (TikTok slot available). No working hours shown.
- **Footer:** velvet background, gold logo + short brand story + social buttons; "Shop" (products, offers, best sellers, new arrivals) and "Help" (how your order works, about, reviews) columns; WhatsApp contact + returns window; the enabled payment (start) and fulfillment (end) methods as plain info lines with icons on one row (not chip/button-like); no language or currency switches in the footer (they live in the header); centered copyright with the credit "by Eng. Rasha". No giant wordmark. No separate delivery page (the how-to-order section covers it).

## D-005 — Home revision: fonts, sections, owner-managed content (approved 2026-11-23)

> Fonts, card radius and shadows superseded by D-010; the home order gained the "Your idea" section. Owner-managed content rules still apply.

- **Fonts:** Arabic headings Aref Ruqaa (hand-written Ruqaa); body/UI Cairo (both languages); English headings Cormorant Garamond; Cinzel stays for small Latin labels. Replaces Amiri / IBM Plex Sans Arabic.
- **Look:** pill buttons, 16px card radius, soft shadows and hover lift; reusable UI primitives in `src/components/ui/` (Button, IconButton, Card, SectionHeading).
- **Hero:** clicking the logo replays the whole intro. Background image is owner-managed.
- **Home sections, in order:** hero → values → Offers (grid) → Best sellers (slider) → New arrivals (slider) → About (`#about`) → How your order works → footer.
- **Owner-managed content (dashboard):** hero background; Offers, Best sellers and New arrivals are **hand-picked ordered lists** with on/off switches (Offers is hidden when off or empty); About text editable, owner's default text supplied.
- **Product layout:** sliders and grids show 2 whole cards per row on phones (more products per glance, consistent with the grid), 3 on tablets, 4 on desktop.
- **Offers rule:** per-product offer price in USD (SYP derived) with optional end date; storefront shows the old price struck through.
- **Removed from HOME_SPEC:** categories, gift section, Golden Feather collection, #veerla_at_home gallery, newsletter. Categories may return as filters/tabs on the products page.
- **Products page** (`/products`) lists all products; reads `?tag=offers` and `?sort=` from the nav links.
- **Customer reviews (approved 2026-11-23):** reviews belong to a product (rating 1–5 + text), can be written only for a confirmed order, and are published only after owner approval. The home page gets a "reviews" slider with owner-picked approved reviews, placed after "How your order works", reusing the shared `Carousel`.
