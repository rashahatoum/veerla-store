"use client";
// Client island: marks the current tab (pathname) and shows the bag count.
// Phones and tablets only (lg:hidden); hidden on the product page, where the
// sticky "add to bag" bar takes the bottom edge (CSS in globals.css).

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { Locale } from "@/i18n/config";
import { cx } from "@/lib/cx";
import { countPieces } from "@/lib/domain/cart";
import { CART_DRAWER_ID } from "@/features/cart/cart-drawer";
import { useCart } from "@/features/cart/cart-store";
import { SEARCH_PANEL_ID } from "@/features/search/search-panel";
import { BagIcon, HangerIcon, HeartIcon, MenuIcon, SearchIcon, TagIcon } from "./header-icons";
import { MENU_ID } from "./mobile-menu";

type Props = {
  locale: Locale;
  labels: { nav: string; search: string; products: string; offers: string; wishlist: string; bag: string; menu: string };
};

const item =
  "relative flex h-52 w-full flex-col items-center justify-center gap-2 rounded-full text-2xs font-medium transition-[background-color,color] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-brand";
const idle = "text-on-brand-muted hover:text-on-brand";
const active = "bg-surface text-brand";

/** Floating Slate tab bar at the thumb: search · products · offers · wishlist · bag · menu
 * (owner: search replaced home, which stays in the logo and the menu). */
export function TabBar({ locale, labels }: Props) {
  const pathname = usePathname();
  const count = countPieces(useCart());

  const links: { href: string; label: string; icon: ReactNode; current: boolean }[] = [
    {
      href: `/${locale}/products`,
      label: labels.products,
      icon: <HangerIcon />,
      current: pathname === `/${locale}/products`,
    },
    { href: `/${locale}#offers`, label: labels.offers, icon: <TagIcon />, current: false },
    {
      href: `/${locale}/wishlist`,
      label: labels.wishlist,
      icon: <HeartIcon />,
      current: pathname === `/${locale}/wishlist`,
    },
  ];

  return (
    <nav aria-label={labels.nav} className="tab-bar fixed inset-x-12 bottom-[calc(12px+env(safe-area-inset-bottom))] z-40 lg:hidden">
      <ul className="mx-auto grid max-w-560 grid-cols-6 gap-2 rounded-full border border-accent/70 bg-brand bg-deep p-6 shadow-lift">
        <li>
          <button type="button" popoverTarget={SEARCH_PANEL_ID} aria-haspopup="dialog" className={cx(item, idle)}>
            <SearchIcon />
            {labels.search}
          </button>
        </li>
        {links.map((link) => (
          <li key={link.label}>
            <Link
              href={link.href}
              aria-current={link.current ? "page" : undefined}
              className={cx(item, link.current ? active : idle)}
            >
              {link.icon}
              {link.label}
            </Link>
          </li>
        ))}
        <li>
          {/* The bag opens the bag drawer; on phones it is the fly-to-bag target. */}
          <button
            type="button"
            popoverTarget={CART_DRAWER_ID}
            aria-haspopup="dialog"
            data-bag-target=""
            className={cx(item, idle)}
          >
            <span className="relative">
              <BagIcon />
              {count > 0 && (
                <span
                  aria-hidden="true"
                  className="absolute -top-6 -end-8 flex h-16 min-w-16 items-center justify-center rounded-full bg-accent px-4 font-numeric text-2xs font-semibold text-ink"
                >
                  {count > 99 ? "99+" : count}
                </span>
              )}
            </span>
            {labels.bag}
            {count > 0 && <span className="sr-only"> ({count})</span>}
          </button>
        </li>
        <li>
          {/* The full menu (all sections, language, currency): the top bar is gone once scrolled. */}
          <button type="button" popoverTarget={MENU_ID} aria-haspopup="dialog" className={cx(item, idle)}>
            <MenuIcon />
            {labels.menu}
          </button>
        </li>
      </ul>
    </nav>
  );
}
