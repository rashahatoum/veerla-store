# VEERLA — Backend Requirements (Laravel REST API)

> **Living document.** Owned by the frontend team, read by the backend developer.
> Every change is logged in the [Changelog](#changelog) at the bottom. Check it before each work session.

Last updated: 2026-11-19

## How to read this document

Each requirement is tagged:

| Tag | Meaning |
|---|---|
| **[CONFIRMED]** | Approved by the owner. Build it. |
| **[PROPOSED]** | Frontend proposal. Backend developer may suggest changes — discuss before building differently. |
| **[OPEN]** | Waiting for an owner decision. Do not build yet. |

When the backend developer implements or changes an endpoint, the final shape goes to `.local-docs/API-CONTRACT.md` (confirmed contracts only). This file is the *requirements*; `API-CONTRACT.md` is the *agreed truth*.

---

## 1. System overview

- **[CONFIRMED]** Two applications:
  - **Next.js app** — public storefront + private owner dashboard (UI only).
  - **Laravel REST API + MySQL** — the single source of truth for all business data, authentication, inventory, orders and financial calculations.
- **[CONFIRMED]** Next.js does not have its own database. It never calculates authoritative prices, stock or profit.
- **[CONFIRMED]** The frontend is being built first against typed mock data that follows this document. The closer the API matches, the cheaper the switch.
- **[CONFIRMED]** One admin user (the owner) at launch. Design auth/roles so marketer accounts can be added later without restructuring (e.g. a `role` column), but do not build marketer login now.

## 2. General API conventions [PROPOSED]

- Base path: `/api/v1`. JSON only. `snake_case` keys.
- **Money:** integers in minor units + currency code, never floats.
  ```json
  { "amount": 2500, "currency": "USD" }
  ```
  Use `DECIMAL`/integer columns in MySQL, never `FLOAT`/`DOUBLE`. Dual-currency rules: see §4 "Currency".
- **Numbers** are displayed with Latin digits (123) **[CONFIRMED]** — formatting is the frontend's job; the API returns raw numbers.
- **Dates:** ISO 8601 in UTC (`2026-11-19T18:30:00Z`).
- **Bilingual content [CONFIRMED: Arabic + English from day one]:** translatable fields are returned as objects:
  ```json
  { "name": { "ar": "طقم نوار المذهّب", "en": "Noir Gilded Set" } }
  ```
  Both languages in one response (simpler caching). Arabic is required; English may be `null` until filled.
- **Pagination:**
  ```json
  { "data": [ ... ], "meta": { "page": 1, "per_page": 24, "total": 87, "last_page": 4 } }
  ```
- **Errors:** consistent shape; Laravel validation errors keep the standard `errors` map.
  ```json
  { "message": "Human readable", "code": "VARIANT_OUT_OF_STOCK", "errors": { "field": ["..."] } }
  ```
  Use stable machine `code` values — the frontend translates them.
- **IDs:** public URLs use `slug`; internal references use numeric `id` (or ULID — backend's choice, keep it consistent).

## 3. Authentication & security

- **[PROPOSED]** Laravel Sanctum **API tokens**. Next.js server stores the token in an httpOnly cookie and calls Laravel with `Authorization: Bearer`. The browser never talks to admin endpoints directly.
  - This works whether or not both apps share a parent domain. Final choice depends on hosting (§13).
- **[CONFIRMED]** Every `/admin/*` endpoint requires auth and authorization server-side. Hidden URLs are not security.
- Rate-limit login and public write endpoints (`/checkout-intents`).
- Validate every input server-side; never trust prices, totals or stock sent by the client.
- Secrets in `.env` only.

## 4. Data model [PROPOSED unless marked]

Column names are suggestions; relationships and rules are the requirement.

### Currency [CONFIRMED: SYP + USD]
- Selling prices are **set in USD** by the owner. Prices in Syrian pounds (SYP) are **derived** from a USD→SYP exchange rate that the owner updates manually from the dashboard; when the rate changes, all SYP prices change automatically.
- **exchange_rates** — append-only history: `id, usd_to_syp, set_by, created_at`. The latest row is the current rate. Never overwrite old rows (needed for historical reports).
- **[CONFIRMED]** SYP means the **new redenominated Syrian pound** (Jan 2026, two zeros removed). Currency code `SYP`; minor units are not used for SYP (store whole pounds).
- **[CONFIRMED]** Derived SYP prices are **rounded to the nearest 10 new SYP** (= 1,000 old). Make the step a setting (`syp_rounding_step`, default `10`). Round each unit price, then multiply by quantity (line totals must equal the sum of displayed unit prices).
- **[CONFIRMED]** The **dashboard works entirely in USD**: selling prices, purchase lot costs, expenses, capital, commissions, delivery fees and reports. SYP exists only for shopper display and in order snapshots.
- **[CONFIRMED]** The shopper chooses the display currency in the storefront; **default is USD**, switchable to SYP. The choice is a frontend concern. The API always returns both:
  ```json
  { "price": { "usd": { "amount": 2500, "currency": "USD" }, "syp": { "amount": 3750, "currency": "SYP" } }, "exchange_rate": 150 }
  ```
  (USD in cents; SYP in whole new pounds, already rounded.)
- **Snapshot on confirmation:** each order stores the `exchange_rate` used plus line prices and totals in **both** USD and SYP, and the shopper's selected display currency. Later rate changes must not alter past orders or reports.

### Catalog
- **categories** — `id, slug, name{ar,en}, parent_id (nullable), sort_order, is_active, image`.
- **products** — `id, slug, name{ar,en}, description{ar,en}, fit_note{ar,en} (e.g. "runs small"), fabric{ar,en}, care{ar,en}, category_id, product_type_id (nullable), material_id (nullable), base_price, compare_at_price (nullable), size_chart_id (nullable), status (draft|active|archived), is_featured, created_at`.
- **product_types**, **materials**, **style_tags** **[CONFIRMED 2026-12-03]** — owner-managed lists, each `id, slug, name{ar,en}, sort_order, is_active`; pivot `product_style_tags (product_id, style_tag_id)`. Examples: types "طقم هودي / Hoodie set", "طقم جاكيت / Jacket set"; materials "قطن تركي / Turkish cotton", "فليس تركي / Turkish fleece"; tags "شتوي / Winter", "بقبعة / Hooded". The owner picks them per product in the dashboard (no free typing), so they feed search **and** the future filters. `fabric{ar,en}` stays as the descriptive text shown on the product page.
- **colors** — `id, name{ar,en}, hex, slug` (shared palette, e.g. "plum", "navy").
- **product_colors** — `product_id, color_id, sort_order` — a product's available colors. **Images belong here (per product + color).**
- **sizes** — `id, label, system (letter|numeric), sort_order`. **[CONFIRMED]** Both systems can exist at the same time (e.g. S/M/L and 38/40/42); a product uses one or both.
- **size_charts** — per product (or reusable template): rows of measurements in cm.
- **variants** (SKU) — `id, product_id, color_id, size_id, sku (unique), price_override (nullable), is_active`. One row per color × size. **Stock is per variant.**
- **product_images** — `id, product_id, color_id, path, width, height, alt{ar,en}, role (main|back|detail|other), sort_order`.
- **search_synonyms** — groups of interchangeable words or short phrases, editable from the dashboard: `id, terms[]` (any member finds the others, e.g. `["بيجاما","بيجامة","بيجامات","pajamas","أطقم بيت"]`, `["كحلي","نيفي","navy"]`). The sample groups used by the mocks are in `src/mocks/search.ts`.

### Offers (sale price) [CONFIRMED 2026-11-23]
- On `products`: `offer_price (nullable, USD)`, `offer_ends_at (nullable datetime)`. An offer is **active** when `offer_price` is set, lower than `base_price`, and `offer_ends_at` is null or in the future.
- While active, public endpoints return `price` = the offer price (SYP derived and rounded as usual) and `compare_at_price` = the regular price (both currencies), so the storefront can show the old price struck through and a discount badge. When it expires, `compare_at_price` becomes `null` automatically.
- The order line snapshots the price actually charged (rule §5.3 snapshots), so ending an offer never changes past orders.

### Storefront content (owner-managed home page) [CONFIRMED 2026-11-23]
Single-row settings-like table (or JSON setting) edited from the dashboard:
- `hero_background` — one uploaded image (**landscape, full-bleed behind the logo and text, recommended ≥ 2400×1350, WebP**) + `alt{ar,en}` (may be empty = decorative). Text is overlaid with a slate veil, so a calm texture works best.
- Three **hand-picked, ordered product lists**, each with an `enabled` switch:
  - `offers` — products shown in the Offers slider. If disabled **or** empty (after filtering), the storefront hides the section entirely.
  - `best_sellers` — chosen by the owner, **not computed from sales** (the owner wants trending pieces to stay visible).
  - `new_arrivals` — also chosen by hand, same reason.
  - Storage: pivot `home_section_products (section, product_id, sort_order)`.
  - Archived/draft products are silently skipped in the public response.
- `about` — `enabled`, `image` (one uploaded image, **portrait 4:5, recommended 1200×1500**, WebP, with `alt{ar,en}` describing it), `title{ar,en}`, `lead{ar,en}`, `body[]{ar,en}` (paragraphs), `closing{ar,en}`. Plain text only (no HTML) — the storefront handles the styling. Default text is in `src/mocks/home-content.ts`.

### Customer reviews [CONFIRMED 2026-11-23]
- **reviews** — `id, product_id, order_id, customer_display_name (e.g. first name + city initial), rating (1–5), body (plain text, max ~600 chars), status (pending|approved|rejected), created_at, approved_at`.
- Only for a **confirmed order** that contains the product: after confirmation the owner can send the customer a one-time review link (signed token, expires e.g. 30 days, one review per order line). No customer accounts needed.
- Nothing is public until the owner **approves** it in the dashboard. Never expose phone numbers or full names.
- Public product data gains `rating_average` and `rating_count` (approved reviews only).
- Home: the owner picks approved reviews for the home slider → `home_section_reviews (review_id, sort_order)` and `reviews: {enabled, items[]}` in `GET /storefront/home`.

### Inventory & cost
- **[CONFIRMED]** There is **no fixed cost per product/variant**. Each purchased piece/batch has its own cost.
- **purchase_lots** — `id, variant_id, quantity_received, quantity_remaining, unit_cost, supplier (nullable), purchased_at, note`.
- **stock_movements** — append-only ledger: `variant_id, type (purchase|sale|return|adjustment|cancel_restock), quantity (+/-), lot_id (nullable), order_line_id (nullable), reason, created_by, created_at`.
- Available stock = sum of `quantity_remaining` of the variant's lots (or a maintained counter verified against the ledger).
- **[CONFIRMED] FIFO by lot:** on order confirmation, units are consumed from the variant's oldest lot with remaining quantity first (by `purchased_at`, then `id`); a line may span several lots. Each consumed lot + quantity + `unit_cost` is recorded (e.g. `order_line_lots` pivot), and the line's total cost is snapshotted. Cancellation/return restocks into the same lots. Lot costs are in **USD**.

### Customers & orders
- **customers** — `id, name, phone, city, address (nullable), notes`. Private data: never exposed publicly.
- **checkout_intents** — created by the storefront when the shopper sends the WhatsApp message. `id, reference (human-friendly, e.g. VR-24117), lines[], customer info, fulfillment method, status (pending|converted|expired|rejected), created_at`. **An intent is NOT a sale and does NOT reserve stock** **[CONFIRMED]**.
- **orders** — `id, number, source (whatsapp_intent|manual), checkout_intent_id (nullable), customer_id, sale_type (direct|marketer), marketer_id (nullable), fulfillment_method, delivery_fee_charged, delivery_cost_paid, discount, status, payment_status, confirmed_at, cancelled_at, notes`.
- **order_lines** — `order_id, variant_id, quantity, unit_price (snapshot), unit_cost (snapshot from lot), commission_amount (snapshot), product_name_snapshot{ar,en}, color/size snapshot`.
  **[CONFIRMED]** Snapshots are mandatory: later catalog/price/cost/commission edits must never change past orders or profit.

### Marketers
- **marketers** — `id, name, phone, commission_amount, is_active, notes`.
- **[CONFIRMED]** Commission is a **fixed amount per piece sold**, set by the owner per marketer (not a percentage). Order commission = `commission_amount × total quantity` of the order lines. The applied per-piece amount is snapshotted on each order line.

### Finance
- **capital_contributions** — `id, amount, contributed_at, contributor, note`. **[CONFIRMED]** Capital is never revenue or profit.
- **expenses** — `id, category (delivery|packaging|marketing|rent|other), amount, spent_at, note, order_id (nullable)`.
- **refunds/returns** — linked to order lines; returned items create `return` stock movements (restock only if sellable).

## 5. Business rules

1. **[CONFIRMED]** Opening WhatsApp ≠ order. The flow is: storefront creates a `checkout_intent` → shopper sends the WhatsApp message → owner confirms in the dashboard → intent becomes an `order`.
2. **[CONFIRMED]** Stock is deducted **only when the owner confirms the order**. Confirmation runs in a DB transaction with row locks (`lockForUpdate`) on the variants/lots; if any line lacks stock, the whole confirmation fails with `VARIANT_OUT_OF_STOCK` and the affected lines listed.
3. Confirmation must be idempotent (double click / retry must not deduct twice).
4. Cancelling a confirmed order restocks via `cancel_restock` movements back to the original lots.
5. **Fulfillment [CONFIRMED]** — three methods:
   - `pickup` — from the market (fixed location; address configured in settings).
   - `home_delivery` — to the customer's house.
   - `shipping` — via a shipping company.
6. **Delivery money [CONFIRMED]:** the fee charged to the customer is **variable and may be 0 (free)**; the owner pays the delivery company separately. Store `delivery_fee_charged` and `delivery_cost_paid` as **two separate fields**.
   - **[CONFIRMED]** No zones/cities table. Each method has a **default fee in settings (USD, like everything in the dashboard)**, and the owner can **override the fee manually on any order**:
     | Method | Owner's example (old SYP) | Default fee in USD |
     |---|---|---|
     | `pickup` | 0 | 0 |
     | `home_delivery` | 15,000 (≈ 150 new SYP) | **1.00** |
     | `shipping` | ~35,000 (≈ 350 new SYP) | **2.50** (estimate) |
   - The storefront shows the default fee for the chosen method in the shopper's currency; for `shipping` it is labelled as an estimate confirmed by the owner. The final fee is the one saved on the confirmed order.
7. **Payment [CONFIRMED]** — no online payment processing. The shopper picks a payment method on the site; it is included in the WhatsApp message and stored on the intent/order.
   - Methods: `sham_cash` (Sham Cash wallet transfer, done by the shopper outside the site) and `cash_on_delivery` (cash on delivery or on pickup).
   - The owner can **enable/disable each method** from the dashboard settings; the storefront only shows enabled methods (at least one must stay enabled).
   - `payment_status`: `unpaid | paid` — set manually by the owner **[PROPOSED]**. Payment status is independent of order confirmation.
8. Profit formula (reporting only, computed in Laravel):
   ```
   net operating profit = recognized sales − discounts/refunds
                        + delivery fees charged − delivery costs paid
                        − cost of goods sold (lot costs) − marketer commissions
                        − other operating expenses
   ```
   Capital contributions are excluded. Reports must state the period and that figures are management estimates, not audited accounts.

## 6. Search, filters & recommendations [PROPOSED]

### Search [CONFIRMED 2026-12-03 — implemented on mocks, reference: `src/lib/domain/search.ts`]
- Maintain a normalized `search_text` per product built from **weighted fields** (ar + en): name ×3, product type ×3, category ×2, material ×2, each color name ×2, style tags ×1, fabric text + description ×0.5.
- Arabic normalization (apply to stored text **and** the query): `أ إ آ ٱ → ا`, `ة → ه`, `ى → ي`, `ؤ → و`, `ئ → ي`, remove tashkeel and tatweel (ـ), Arabic-Indic digits → Latin, lowercase Latin, punctuation → space.
- Query: max 80 characters; split into words (1-letter words dropped, max 6). Each word is expanded with its synonym group and also tried without a leading `ال` (words longer than 4 letters).
- **Every word must match** some field (AND): "بيجامة كحلي قطن" returns only navy cotton pajamas.
- Ranking per word: exact word 3 > word prefix 2 > inside a word 1, times the field weight; sum over words. Ties: in stock before sold out, then newest.
- **Matched color:** when a query word matches a color name, return that color's slug as `matched_color` on the product summary (search responses only) so the card opens on that color.
- Queries shorter than 2 letters after normalization return nothing.
- MySQL FULLTEXT ignores tokens shorter than 3 chars → fall back to `LIKE` for short queries.
- No external search service (Algolia/Elastic) unless the catalog grows into thousands of products.

### Filters
`category`, `size[]` (multi), `color[]` (multi), `price_min`, `price_max`, `in_stock`, `tag` (`offers` = only products with an active offer — used by the "Offers" nav link), `sort` (`newest|best_selling|price_asc|price_desc`). Return **facet counts** so the UI can show "(12)" next to each option and hide empty ones.

### Recommendations (`/products/{slug}/related`)
Deterministic score; never invent attributes or stock:
```
hard filter: active, has stock (in the requested size if given), not the current product
score = 40 same category + 25 shared style tag + 20 same color (if requested) + 15 price within ±25%
```
Return a `reasons` array per item (`same_category`, `same_color`, `size_available`, `similar_price`) so the UI can label results honestly.

### Availability tiers
Public endpoints never expose raw stock counts. Return `availability: in_stock | low_stock | out_of_stock` per variant. Low-stock threshold **[PROPOSED]**: ≤ 2, configurable in settings.

## 7. Images [PROPOSED — pending owner image spec agreement]

- Upload accepts JPEG/PNG/WebP, max 10 MB, validate real MIME (not just extension), reject anything else.
- Convert and store as **WebP** (quality ~82), strip EXIF/GPS metadata.
- **Aspect ratio 3:4 (portrait)**, recommended upload ≥ 1500×2000 px. Reject < 900×1200.
- Store original dimensions (`width`, `height`) — Next.js `<Image>` needs them to avoid layout shift.
- Images are attached to **product + color**; a gallery is ordered by `sort_order`, first image = main.
- **[CONFIRMED 2026-11-28]** Owner photo spec: 1500×2000 px (3:4), WebP/JPG, 3–6 photos per color in this order: full look (main) → close details (neckline, pockets, waistband) → full-length pants. Same background and light per color. **The photo must fill the whole 3:4 frame — no padding bars added to reach the size** (seen in the 2026-11-28 batch). The admin upload should warn when an image is not 3:4 or has flat bands on its edges, and offer a crop.
- **[CONFIRMED 2026-11-28] Unified background for whole-body shots:** fronts, backs and full-length pants are shown on the brand's flat nude `#F3E4D8` with a soft floor shadow; close-up detail photos keep their natural background. Background removal was done offline for the current mocks (local ONNX model); for future uploads either the owner supplies photos already on this background, or the admin offers an optional "remove background" step (to be agreed with the backend developer — it is heavy to run on the server and needs a manual review step, because light garments on a light background can lose edges). The frontend mocks mirror this as `public/assets/imgs/products/<product-slug>/<color-slug>-NN.webp`; Laravel may store files however it likes as long as the API returns the ordered gallery per color with `width`, `height` and `alt{ar,en}`.
- Serve from a stable public URL (local `storage` + CDN or S3-compatible). Next.js handles responsive resizing on delivery; Laravel only stores the converted original.

## 8. Cache invalidation [PROPOSED]

The storefront caches catalog data. When products, variants, prices, images, categories or stock change, Laravel sends:
```
POST {NEXT_URL}/api/revalidate
Header: X-Revalidate-Secret: <shared secret>
Body: { "tags": ["products", "product:rose-set", "category:sets"] }
```
Fire-and-forget (queue it); failure must not break the admin action.

Saving the home content (hero, section picks, about text) sends `{ "tags": ["home-content"] }`.

## 9. Endpoints — Public [PROPOSED]

| Method | Path | Purpose |
|---|---|---|
| GET | `/categories` | Category tree |
| GET | `/products` | List + filters + sort + pagination + facets |
| GET | `/products/{slug}` | Product detail: `description`, `fabric`, `care`, `fit_note` (all `{ar,en}`, nullable except description), `product_type` and `material` (`{slug, name{ar,en}}`, nullable), `style_tags[]` (`{slug, name{ar,en}}`), `colors[] {color, images[]}` (ordered gallery per color, first = main), `sizes[]`, `variants[] {id, color_id, size_id, availability}`, `size_chart {measurements[]{ar,en}, rows[]{size, values[] cm}}` (nullable), `rating {average, count}` (approved reviews, null if none), plus all `ProductSummary` fields. Shape: `ProductDetail` in `src/types/catalog.ts`. 404 when not published |
| GET | `/products/{slug}/related?color=&size=` | Recommendations (§6) |
| GET | `/search/suggest?q=&limit=5` | Search panel: `{query, products: ProductSummary[] (best `limit`, each with `matched_color`), total}`. Shape: `SearchSuggestions` in `src/types/catalog.ts`. Called after the shopper stops typing (350 ms debounce, ≥ 2 letters); cacheable (`Cache-Control: public, max-age=60`) |
| GET | `/products?q=` | Full search results: same as the listing; with `q` and **no** `sort`, results are ordered by relevance (§6); `sort`/`tag` still apply. Each item carries `matched_color` |
| POST | `/cart/validate` | Body: `[{variant_id, quantity}]` → `ValidatedCart` (§9.1). Shape: `src/types/cart.ts` |
| POST | `/checkout-intents` | Creates a pending intent → `CheckoutIntent` (§9.1). Rate-limited, idempotent |
| GET | `/settings/public` | `whatsapp_number` (E.164 without "+"), `contact_email` (nullable; public address shown in the footer, null = hidden), `social {instagram, facebook, tiktok}` (nullable URLs), enabled `payment_methods[]`, enabled `fulfillment_methods[]`, `delivery_fees {pickup, home_delivery, shipping}` (Price), `pickup_location {ar,en}` (nullable), `popular_searches[] {ar,en}` (owner-picked search shortcuts shown in the search panel and on "no results"), `returns_window_hours` (null = no returns). Shape: `src/types/settings.ts`. Revalidation tag: `settings` |
| GET | `/products/{slug}/reviews?page=` | Approved reviews of a product |
| GET | `/reviews/invite/{token}` · POST `/reviews` | Review form data for a valid invite token; submit a review (status `pending`) |
| GET | `/storefront/home` | Home content in one call: `hero.background {url,width,height,alt}`, `offers`, `best_sellers`, `new_arrivals` (each `{enabled, products: ProductSummary[]}` already resolved and ordered), `about {enabled,title,lead,body[],closing}`. Shape: `src/types/content.ts` |

### 9.1 Cart & checkout contract [PROPOSED — implemented in the frontend on mocks, 2026-12-02]

The browser stores only `[{variant_id, quantity}]` (localStorage). Prices, availability, fees and totals always come from the API. Money: USD in cents, SYP in whole new pounds (already rounded per piece; line totals = unit × quantity).

**`POST /cart/validate`** — body `[{variant_id, quantity}]` (max 30 lines). Response `ValidatedCart`:
```
{ lines: [{ variant_id, quantity, product {slug, name{ar,en}}, color (Color), size (label),
            image (main image of that color), unit_price (Price), line_total (Price),
            availability, problem: null | "out_of_stock" | "quantity_capped" | "not_found" }],
  removed: [variant_id…],      // ids that no longer exist / unpublished → the browser drops them
  subtotal: Price,             // sum of orderable lines (not out_of_stock)
  max_quantity: 10 }           // per line [PROPOSED]
```

**`POST /checkout-intents`** — body `CheckoutIntentInput`:
```
{ idempotency_key (uuid, client-generated), locale ("ar"|"en"), display_currency ("USD"|"SYP"),
  lines: [{variant_id, quantity}],
  customer: { name, phone, city|null, address|null },
  fulfillment_method, payment_method, notes|null }
```
- **Required fields [CONFIRMED 2026-12-02]:** `name` and `phone` always; `city` and `address` only for `home_delivery` and `shipping` (null for `pickup`); `notes` optional.
- Validation (frontend mirrors it in `src/lib/domain/checkout.ts`): name ≤ 60, city ≤ 60, address ≤ 200, notes ≤ 300 chars; phone: Arabic-Indic digits converted to Latin, optional leading `+`, 8–15 digits; methods must be among the enabled ones. Strip control and bidi-override characters and collapse whitespace before storing or putting text into the WhatsApp message.
- **Idempotency:** the same `idempotency_key` returns the same intent (double click / retry must not create two).
- Re-validate the lines inside the request. If any line is sold out or removed → `422 { error: "cart_changed", cart: ValidatedCart }`; empty → `422 { error: "cart_empty", cart }`. No stock is reserved.
- Delivery fee = the default fee of the chosen method (`settings.delivery_fees`); the owner may change it when confirming.
- Response `CheckoutIntent`: `{ reference ("VR-xxxxx"), status: "pending", subtotal, delivery_fee, total, whatsapp_message, whatsapp_number }`. The message is built by the API in the shopper's language and display currency; reference format and text layout: see `buildOrderMessage` in `src/lib/domain/whatsapp-order.ts` (title, reference, items "name · color · size × qty — line total", subtotal, delivery (method, "estimate" for shipping), total, customer lines, pickup location for pickup, payment method, notes, closing line).

**`GET /settings/public` additions:** `delivery_fees: { pickup: Price, home_delivery: Price, shipping: Price }` (defaults per method, SYP derived) and `pickup_location: {ar,en} | null` (market address shown at checkout and in the message).

### 9.2 Lucky wheel [PROPOSED — implemented in the frontend on mocks, 2026-12-20, D-013]

**`GET /settings/public` addition — `lucky_wheel`** (edited from the dashboard):
`{ enabled: bool, segments: int[] (percent per slice, clockwise from the top, 2–24 slices, 1–90 each; equal chance per slice), valid_hours: int (48), auto_open_after_seconds: int|null, exclude_offer_items: bool }`. Shape: `src/types/settings.ts`.

**`POST /lucky-wheel/spin`** → `{ token, percent, segment_index, expires_at }` (`src/types/lucky-wheel.ts`).
- The server picks the slice (uniform over `segments`) and signs `{percent, segment_index, expires_at}` into an opaque token. 404/disabled when `enabled = false`.
- One spin per visitor: the storefront keeps the token in an httpOnly cookie (Next.js BFF) and does not call spin again while it holds one; rate-limit the endpoint per IP as well.
- Reference implementation (mock): `src/lib/repositories/mock/lucky-wheel.ts`; pure rules + tests: `src/lib/domain/lucky-wheel.ts`.

**`POST /checkout-intents` addition:** body `lucky_wheel_token: string|null`. The API verifies signature and expiry and that the wheel is still enabled, then:
- `discount` = percent × sum of eligible `line_total` (pieces only, never delivery; leave out lines on offer when `exclude_offer_items`), USD in cents, SYP rounded to `syp_rounding_step`.
- `total = subtotal − discount + delivery_fee`; response adds `discount: Price` and `lucky_wheel_percent: int|null`.
- WhatsApp text adds after the subtotal: "خصم عجلة الحظ من VEERLA (N%): −amount".
- Suggested: one used wheel discount per phone number per campaign (checked on confirmation).

**`POST /cart/validate` addition:** each line returns `on_offer: bool` (the piece has an active offer), so the storefront can show the same estimate.

**Orders / accounting:** store the applied discount on the order (`discount`, plus `discount_source = lucky_wheel`, `discount_percent`) so reports subtract it from recognized sales.

**Admin:** `GET/PUT /admin/settings` includes `lucky_wheel`; optional list of issued/used wheel discounts.

## 10. Endpoints — Admin (auth required) [PROPOSED]

| Area | Endpoints |
|---|---|
| Auth | `POST /admin/login`, `POST /admin/logout`, `GET /admin/me` |
| Catalog | CRUD `/admin/products`, `/admin/categories`, `/admin/colors`, `/admin/sizes`, `/admin/size-charts`, `/admin/search-synonyms` |
| Variants | `GET/PUT /admin/products/{id}/variants` (bulk matrix save) |
| Images | `POST /admin/products/{id}/images` (multipart, `color_id`), `PATCH` (order/alt/role), `DELETE` |
| Inventory | `POST /admin/purchase-lots`, `GET /admin/stock-movements`, `POST /admin/stock-adjustments` |
| Intents | `GET /admin/checkout-intents?status=pending`, `POST /admin/checkout-intents/{id}/convert`, `POST .../reject` |
| Orders | CRUD `/admin/orders`, `POST /admin/orders/{id}/confirm`, `POST .../cancel`, `POST .../refund`, `PATCH .../status` |
| Customers | `GET /admin/customers`, `GET /admin/customers/{id}` |
| Marketers | CRUD `/admin/marketers`, `GET /admin/marketers/{id}/summary?from&to` |
| Finance | CRUD `/admin/capital-contributions`, CRUD `/admin/expenses` |
| Reports | `GET /admin/reports/profit?from&to`, `GET /admin/reports/inventory`, `GET /admin/reports/sales?from&to&group_by=` |
| Reviews | `GET /admin/reviews?status=pending`, `POST /admin/reviews/{id}/approve`, `POST .../reject`, `POST /admin/orders/{id}/review-invite` (creates the signed link to send on WhatsApp) |
| Home content | `GET/PUT /admin/storefront/home` (about text, section switches, ordered product ids per section), `POST /admin/storefront/home/hero-background` and `POST /admin/storefront/home/about-image` (multipart image + `alt{ar,en}`) |
| Settings | `GET/PUT /admin/settings` (WhatsApp number, contact email, social links (Instagram, Facebook, TikTok), returns window in hours, pickup address, low-stock threshold, enabled payment methods, delivery default fees, SYP rounding step) |
| Exchange rate | `GET /admin/exchange-rates` (history), `POST /admin/exchange-rates` (set new USD→SYP rate) |

## 11. Test fixtures the backend should cover

Direct sale · marketer sale · pickup · home delivery · shipping · free delivery · discount · cancellation after confirmation (restock) · refund/return · two lots with different costs (FIFO) · price change after a sale (old order unchanged) · concurrent confirmation of the last unit (one must fail).

## 12. Out of scope (for now)

Online payment gateway, customer accounts/login, marketer login, multi-warehouse, tax calculation, ML/AI search.

## 13. Open questions (owner)

1. **Returns/refund policy** — window: 48 hours (setting `returns_window_hours`). **Deferred by the owner (2026-11-28):** the full policy (start of the window, item conditions, non-returnable items such as underwear) will be decided once the product types are final. Keep the model flexible.
2. **Hosting / domains** — e.g. `veerla.com` (Next.js) + `api.veerla.com` (Laravel)?
3. ~~Required customer fields~~ — answered 2026-12-02 (§9.1).
4. **Pickup location text** — the market address to show at checkout (placeholder in the mocks).
5. **Real product types, materials, style tags, synonyms and popular searches** — sample values in `src/mocks/search.ts` / `src/mocks/settings.ts` until the owner provides the real lists.

---

## Changelog

- **2026-12-20** — §9.2 Lucky wheel (new, D-013): `settings.lucky_wheel`, `POST /lucky-wheel/spin`, `lucky_wheel_token` on `POST /checkout-intents` (response `discount`, `lucky_wheel_percent`), `on_offer` on validated cart lines, order discount source. Checkout is now a pop-up window in the storefront (no API change).

| Date | Change |
|---|---|
| 2026-12-22 | **Contact email:** `GET /settings/public` gains `contact_email` (string, nullable, validated as an email address; null hides it). The storefront shows it in the footer under the WhatsApp number as a `mailto:` link. Editable in `GET/PUT /admin/settings`. Current value in `src/mocks/settings.ts`. |
| 2026-12-20 | **Studio refinements (frontend only, D-011):** no API change. The offers band shows "limited time" without a countdown, so `offer_ends_at` stays optional and is not displayed. "Save $X" is `compare_at_price − price`, computed for display only from fields already in `ProductSummary`. |
| 2026-12-18 | **Brand redesign (frontend only, D-010):** no API change. `hero.background` is unchanged: a full-bleed landscape background (currently a fabric texture, decorative alt). The "Your idea" section uses the existing `whatsapp_number` from `GET /settings/public`. Checkout steps are presentational; the `CheckoutIntent` contract is unchanged. |
| 2026-12-03 | **Search (§6, §9):** owner-managed `product_types`, `materials`, `style_tags` lists (picked per product); `search_synonyms` as groups of terms; weighted search fields, AND over query words, ranking and `matched_color`; `GET /search/suggest` response `SearchSuggestions`; `GET /products?q=` relevance order; `GET /settings/public` gains `popular_searches`. `ProductDetail` gains `product_type`, `material`, `style_tags`. |
| 2026-12-02 | **Cart & checkout contract (§9.1):** `ValidatedCart` and `CheckoutIntent` shapes, required customer fields (name + phone always; city + address for delivery/shipping), validation limits, idempotency key, `cart_changed`/`cart_empty` errors, WhatsApp message layout. `GET /settings/public` gains `delivery_fees` and `pickup_location`. |
| 2026-12-02 | Product photos carry no logo/watermark (owner). |
| 2026-11-28 | Whole-body product photos on a unified nude background (#F3E4D8) with a floor shadow; close-ups keep their own background. Optional admin background-removal step to discuss. |
| 2026-11-28 | Photo spec confirmed with real owner photos (§7): 1500×2000, 3–6 per color, ordered full look → details → full-length. |
| 2026-11-28 | Product detail response specified (`ProductDetail`: gallery per color, variants with availability, size chart in cm, fit note, rating summary). Revalidation tags used by the storefront: `products`, `product:{slug}`, `reviews`. Returns policy details deferred by the owner. |
| 2026-11-23 | Returns: 48 hours from receipt (`returns_window_hours`). `GET /settings/public` now specified (WhatsApp number, social links, enabled payment/fulfillment methods, returns window) with the `settings` revalidation tag; admin settings gain social links + returns window. |
| 2026-11-23 | About section gains an owner-managed `image` (4:5, 1200×1500) with `alt{ar,en}`; upload endpoint `POST /admin/storefront/home/about-image`. |
| 2026-11-23 | `GET /products` gains `tag=offers`. `GET /storefront/home` gains `reviews {enabled, items[]}` (shape: `Review` in `src/types/content.ts`). |
| 2026-11-23 | Added **customer reviews**: per product, only for confirmed orders via a signed invite link, owner approval before publishing, rating aggregates on products, owner-picked reviews on the home page. Public `ProductSummary` now includes `compare_at_price` (null without an active offer). |
| 2026-11-23 | Added **offers** (`offer_price` + optional `offer_ends_at`, public `compare_at_price`) and **owner-managed home content** (hero background, hand-picked offers / best sellers / new arrivals with on/off switches, editable About text) with `GET /storefront/home`, admin endpoints and the `home-content` revalidation tag. |
| 2026-11-19 | Confirmed: SYP rounding to nearest 10 new SYP; delivery defaults 1.00 / 2.50 USD; default shopper display currency USD. |
| 2026-11-19 | Payment: no online gateway; methods `sham_cash` and `cash_on_delivery`, each toggleable in settings; chosen method sent in the WhatsApp message and stored on the order. Added exchange-rate admin endpoints. |
| 2026-11-19 | FIFO by lot confirmed. SYP = new redenominated pound; rounding step setting (default 10 new SYP, pending confirmation). Dashboard entirely in USD (prices, costs, expenses, delivery fees). Shopper picks display currency; API returns both. Delivery defaults moved to USD. |
| 2026-11-19 | Dual currency USD + SYP with owner-managed exchange rate and order snapshots (§4). Commission confirmed per piece. Delivery fees: per-method defaults (0 / 15,000 / 35,000 SYP) with manual override per order, no zone table. |
| 2026-11-19 | Initial version. Confirmed: Laravel+MySQL, single admin, AR+EN content, Latin digits, letter+numeric sizes, stock deducted only on confirmation, per-lot cost (no fixed cost), fixed-amount marketer commission, variable/free delivery fee separate from delivery cost, 3 fulfillment methods (pickup at market, home delivery, shipping). |
