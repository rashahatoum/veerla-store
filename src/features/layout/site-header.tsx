import Image from "next/image";
import Link from "next/link";
import { IconLink } from "@/components/ui/icon-button";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { CartBagLink } from "@/features/cart/cart-bag-link";
import { CartDrawer } from "@/features/cart/cart-drawer";
import { QuickAdd } from "@/features/cart/quick-add";
import { SearchButton, SearchPanel } from "@/features/search/search-panel";
import { localize } from "@/lib/domain/localize";
import { getPublicSettings } from "@/lib/repositories/settings";
import { HeartIcon } from "./header-icons";
import { HeaderLogo } from "./header-logo";
import { MobileMenu } from "./mobile-menu";
import { getNavLinks } from "./nav-links";
import { SiteSwitches } from "./site-switches";

type Props = {
  /** The home hero writes the logo itself, so the header hides it there. */
  showLogo?: boolean;
};

export async function SiteHeader({ showLogo = true }: Props) {
  const [locale, dict, settings] = await Promise.all([getLocale(), getDictionary(), getPublicSettings()]);
  const links = getNavLinks(locale, dict);
  const announcements = [
    dict.announcement.delivery,
    dict.announcement.pickup,
    dict.announcement.whatsapp,
  ];

  const switches = <SiteSwitches />;

  return (
    <header className="relative overflow-hidden border-b border-gold-500/45 bg-plum-900 text-ivory-text">
      <Image
        src="/assets/imgs/veerla/velvet.jpg"
        alt=""
        aria-hidden="true"
        fill
        sizes="100vw"
        className="object-cover object-[center_35%]"
      />
      <div aria-hidden="true" className="absolute inset-0 bg-plum-950/55" />

      {/* Announcement bar */}
      <div className="relative overflow-hidden bg-[rgba(20,4,15,0.55)] py-8 text-[13px] text-gold-ink">
        {/* Phones: all announcements scroll as a CSS ticker (two identical copies
            make the loop seamless; the copy is hidden from assistive tech). */}
        <div className="announce-ticker flex sm:hidden">
          {[false, true].map((isCopy) => (
            <ul
              key={String(isCopy)}
              aria-label={isCopy ? undefined : dict.announcement.label}
              aria-hidden={isCopy || undefined}
              className="flex shrink-0 items-center gap-22 pe-22"
            >
              {announcements.map((text) => (
                <li key={text} className="flex items-center gap-22 whitespace-nowrap">
                  <span aria-hidden="true" className="size-4 rotate-45 bg-gold-500" />
                  {text}
                </li>
              ))}
            </ul>
          ))}
        </div>

        {/* Tablets and up: everything fits, static and centered. */}
        <ul
          aria-label={dict.announcement.label}
          className="hidden flex-wrap items-center justify-center gap-x-22 gap-y-4 px-16 text-center sm:flex"
        >
          {announcements.map((text, index) => (
            <li key={text} className="flex items-center gap-22">
              {index > 0 && (
                <span aria-hidden="true" className="size-4 rotate-45 bg-gold-500" />
              )}
              {text}
            </li>
          ))}
        </ul>
      </div>

      {/* Main row */}
      <div className="relative mx-auto flex min-h-76 max-w-1360 items-center justify-between gap-20 px-16 py-6 md:px-32">
        <div className="flex items-center gap-32">
          <nav aria-label={dict.nav.label} className="hidden lg:block">
            <ul className="flex gap-x-30 text-[15px] font-medium">
              {links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className={`block py-12 transition-colors hover:text-gold-300 ${
                      link.highlight ? "text-gold-300" : "text-ivory-text"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Phones: search / wishlist / bag at the start (right in Arabic), menu at
            the end (left). Desktop: nav, then actions. */}
        <div className="flex items-center gap-8 max-lg:order-first">
          <div className="me-8 hidden items-center gap-8 lg:flex">{switches}</div>
          <SearchButton label={dict.search.open} />
          <IconLink href={`/${locale}/wishlist`} aria-label={dict.actions.wishlist}>
            <HeartIcon />
          </IconLink>
          <CartBagLink
            labels={{ bag: dict.actions.cart, bagWithCount: dict.cart.bagWithCount, bagWithOne: dict.cart.bagWithOne }}
          />
        </div>
        <SearchPanel
          locale={locale}
          labels={dict.search}
          popular={settings.popular_searches.map((term) => localize(term, locale))}
          sypSuffix={dict.money.sypSuffix}
        />
        <CartDrawer locale={locale} labels={dict.cart} sypSuffix={dict.money.sypSuffix} />
        <QuickAdd
          locale={locale}
          labels={{
            title: dict.cart.quickAddTo,
            close: dict.cart.quickAddClose,
            viewDetails: dict.cart.viewDetails,
            color: dict.productPage.color,
            size: dict.productPage.size,
            chooseSize: dict.productPage.chooseSize,
            addToCart: dict.productPage.addToCart,
            lowStockSize: dict.productPage.lowStockSize,
            outOfStock: dict.product.outOfStock,
            loading: dict.cart.loadingSizes,
            loadError: dict.cart.loadError,
          }}
        />

        <div className="flex lg:hidden">
          <MobileMenu
            links={links}
            labels={{
              open: dict.nav.openMenu,
              close: dict.nav.closeMenu,
              nav: dict.nav.label,
            }}
            switches={switches}
            home={{ href: `/${locale}`, label: dict.brand.homeLabel }}
          />
        </div>
      </div>

      {/* Pages other than home: the logo sits centered on its own velvet band
          under the nav, framed by gold lines (owner, D-007). */}
      {showLogo && (
        <div className="relative border-t border-gold-500/25">
          <div className="mx-auto flex max-w-1360 items-center justify-center gap-16 px-16 py-10 md:gap-24 md:py-12">
            <span aria-hidden="true" className="flex flex-1 items-center justify-end gap-6">
              <span className="h-px w-full max-w-160 bg-linear-to-l from-gold-500 to-transparent rtl:bg-linear-to-r" />
              <span className="size-5 shrink-0 rotate-45 bg-gold-500" />
            </span>
            <HeaderLogo
              href={`/${locale}`}
              label={dict.brand.homeLabel}
              className="h-60 w-92 md:h-72 md:w-112"
            />
            <span aria-hidden="true" className="flex flex-1 items-center gap-6">
              <span className="size-5 shrink-0 rotate-45 bg-gold-500" />
              <span className="h-px w-full max-w-160 bg-linear-to-r from-gold-500 to-transparent rtl:bg-linear-to-l" />
            </span>
          </div>
        </div>
      )}
    </header>
  );
}
