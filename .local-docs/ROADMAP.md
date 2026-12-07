# VEERLA — Roadmap

Last updated: 2026-12-03. Frontend is built first on mocks; the Laravel developer works from `BACKEND_REQUIREMENTS.md` in parallel.

**Overall frontend progress: 47%** — sum of (phase weight × phase completion). Weights reflect estimated effort; the owner gets the updated figure after every step.

| # | Phase | Scope | Weight | Done | Status |
|---|---|---|---|---|---|
| 0 | Planning | Research, decisions, docs, backend handoff | 5% | 100% | ✅ Done |
| 1 | Foundation + home | i18n (ar/en), theme, fonts, header/footer, currency + locale switch, types, mock repositories, full home page (D-004–D-006) | 12% | 100% | ✅ Done |
| 2 | Catalog | ✅ listing page, sort, offers filter · ⬜ filters (category/size/color/price/availability), applied-filter chips, mobile filter sheet, pagination | 10% | 30% | 🟡 Partly |
| 3 | Product page | ✅ gallery per color, color via URL, size options with availability, size guide, fit note, reviews, related products, sticky add-to-bag bar, real multi-photo galleries with color switching (4 products), one-screen desktop view, branded panel, card color switching (D-007), add to bag · ⬜ real size chart (owner data) | 12% | 95% | ✅ Built |
| 4 | Cart & checkout | ✅ bag in localStorage, header count, mini bag drawer, server re-validation, bag + checkout page, fulfillment + payment methods, checkout intent (mock, idempotent), WhatsApp message + handoff (D-008) · ⬜ live API, real pickup address | 12% | 90% | ✅ Built on mocks |
| 5 | Search | ✅ header search panel with debounced suggestions (350 ms, min 2 letters, abort + cache), Arabic-aware matching on mocks (normalization, synonyms, product type / material / color / tags, AND over words), results on `/products?q=` with relevance sort and matched-color cards, no-results recovery (D-009) · ⬜ live API, owner's real types/materials/synonyms | 5% | 90% | ✅ Built on mocks |
| 6 | Dashboard shell | Login (BFF), layout, navigation, settings (WhatsApp, social, payment methods, delivery fees, exchange rate, returns) | 6% | 0% | Planned |
| 7 | Dashboard — website management | Products, categories, colors/sizes, variant matrix, images, stock/purchase lots, home content (hero, sections, about, reviews) | 14% | 0% | Planned |
| 8 | Dashboard — accounting | Intents → orders confirmation, marketers & per-piece commission, expenses, capital, profit/inventory reports | 12% | 0% | Planned |
| 9 | Live API | Switch repositories from mock to Laravel per area as endpoints are confirmed | 7% | 0% | Depends on backend |
| 10 | Hardening | Accessibility, performance, SEO/JSON-LD, security review, deployment | 5% | 0% | Planned |

Each phase ends with: lint + typecheck + build, manual checks (360px, desktop, RTL/LTR), docs update, and owner review.
