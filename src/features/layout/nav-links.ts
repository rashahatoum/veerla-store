import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";

export type NavLink = { href: string; label: string; highlight?: boolean };

/** Main navigation, shared by the desktop bar and the mobile menu. */
export function getNavLinks(locale: Locale, dict: Dictionary): NavLink[] {
  const products = `/${locale}/products`;
  return [
    { href: `/${locale}`, label: dict.nav.home },
    { href: products, label: dict.nav.products },
    { href: `${products}?tag=offers`, label: dict.nav.offers, highlight: true },
    { href: `${products}?sort=best_selling`, label: dict.nav.bestSellers },
    { href: `${products}?sort=newest`, label: dict.nav.newArrivals },
    { href: `/${locale}#about`, label: dict.nav.about },
  ];
}
