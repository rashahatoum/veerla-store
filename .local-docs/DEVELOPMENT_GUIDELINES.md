# VEERLA — Development Guidelines

Last updated: 2026-12-18

## Workflow
- Explain approach + affected files → wait for owner approval → implement the whole agreed feature → verify → report (changed files, summary, 2–4 learning points, manual checks, docs updated).
- Before using any version-sensitive Next.js API, read `node_modules/next/dist/docs/`. Do not rely on memory of older Next.js versions (e.g. `middleware` is now `proxy`).
- No new dependency without owner approval.
- Never commit/push unless asked.

## Code conventions
- TypeScript strict; no `any`. Import alias `@/` → `src/`.
- Files: `kebab-case.tsx`; components `PascalCase`; hooks `useX`; one exported component per file when practical.
- Server Components by default. `'use client'` only on the smallest interactive island; document why in a one-line comment at the top.
- Prefer native HTML (forms, `<dialog>`, `popover`, `<details>`, radios) before JavaScript. Avoid `useEffect` for derived state.
- URL search params hold shareable state (filters, sort, page, selected color).
- UI never imports mocks; data goes through `lib/repositories`.
- Business/formatting logic lives in pure functions under `lib/domain`.

## i18n
- No hardcoded UI strings. Every label comes from `src/i18n/dictionaries/{ar,en}.json` (same keys in both).
- Use logical spacing/positioning utilities (`ms/me`, `ps/pe`, `inset-s/inset-e`, `text-start`) — never `ml/mr/left/right` for direction-dependent layout. (Tailwind 4.3 canonical names: `inset-s-*` instead of `start-*`.)
- Icons that imply direction (arrows, chevrons) flip in RTL.
- Numbers always Latin digits: format with `Intl.NumberFormat` using a Latin numbering system (`ar-u-nu-latn` / `en`).

## Money
- Never compute authoritative totals, profit or stock in the frontend. Display what the API returns.
- Money values are integers (USD cents, whole SYP). Never use floats for arithmetic; format only for display.
- Prices render both currencies; visibility is controlled by `<html data-currency>`.

## Styling
- **Single source for brand values:** colors, radii and font roles live only in the `@theme` blocks of `src/app/globals.css`; font files are loaded in `src/app/fonts.ts`. No raw hex, `rgb()` or font names in components or `motion.css` (use tokens, and `color-mix()` for tints). Brand rules: `BRAND_GUIDELINES.md`.
- **Semantic tokens only** (`bg-canvas`, `text-ink`, `bg-brand text-on-brand`, `text-accent-ink`, `border-line` …). The Tailwind default palette is disabled (`--color-*: initial`), so `bg-gray-100` and similar do not exist.
- **Type scale:** `text-display` / `text-h1` / `text-h2` / `text-h3` / `text-lead` carry their own per-locale line height and tracking. Do not add `tracking-*` or `uppercase` to Arabic text. Use `.eyebrow` for small labels, `font-numeric` / `data-price` for numbers, and `font-brand` only for the word "VEERLA".
- **Spacing unit is 1px** (`--spacing: 1px`): `p-16` = 16px, `gap-24` = 24px, `size-44` = 44px, `max-w-1360` = 1360px. Write the pixel value directly; avoid `[..px]` arbitrary values for spacing/sizing. Named sizes (`max-w-6xl`, `w-full`, `h-px`) are unaffected.
- Local CSS files are imported from TS (`import "@/styles/motion.css"` in the root layout), not with CSS `@import` — the `@tailwindcss/turbopack` loader fails to resolve them in dev.
- Mobile-first; verify at 360px.
- Respect `prefers-reduced-motion`.

## Accessibility
- Every interactive element reachable and operable by keyboard with visible focus.
- Icon-only buttons have accessible names (translated).
- Availability/state never conveyed by color alone.
- Images have meaningful `alt` (translated) or `alt=""` when decorative.

## Verification (every feature)
```
npm run lint
npx tsc --noEmit
npm run build
```
Manual: 360px mobile, desktop, `/ar` RTL and `/en` LTR, keyboard navigation, currency switch, plus feature-specific checks. Report failures truthfully.

Unit tests for `lib/domain` pure functions: test runner to be proposed when the first non-trivial pure function lands (needs approval as a dev dependency).

## Documentation
- Update `PROJECT_STATUS.md` after each feature.
- Anything that affects the API or business rules → update `BACKEND_REQUIREMENTS.md` + its Changelog in the same change.
- Only real owner decisions go in `DECISIONS.md`.
