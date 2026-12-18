import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/get-dictionary";

export type NavLink = {
  href: string;
  label: string;
  /** Id of the home section this link jumps to (used to mark the section in view). */
  section?: string;
  highlight?: boolean;
};

/**
 * Main navigation, shared by the desktop capsule and the mobile menu.
 * Mirrors the home page: same section names, same order. The logo is the way home.
 */
export function getNavLinks(locale: Locale, dict: Dictionary): NavLink[] {
  const home = `/${locale}`;
  const toSection = (section: string, label: string, highlight?: boolean): NavLink => ({
    href: `${home}#${section}`,
    label,
    section,
    highlight,
  });

  return [
    { href: `${home}/products`, label: dict.nav.products },
    toSection("offers", dict.nav.offers, true),
    toSection("best-sellers", dict.nav.bestSellers),
    toSection("new-arrivals", dict.nav.newArrivals),
    toSection("ideas", dict.nav.ideas),
    toSection("about", dict.nav.about),
  ];
}
