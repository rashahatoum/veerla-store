import { containerClass } from "@/components/ui/container";
import { IconLink } from "@/components/ui/icon-button";
import { cx } from "@/lib/cx";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { CartBagLink } from "@/features/cart/cart-bag-link";
import { CartDrawer } from "@/features/cart/cart-drawer";
import { QuickAdd } from "@/features/cart/quick-add";
import { SearchButton, SearchPanel } from "@/features/search/search-panel";
import { localize } from "@/lib/domain/localize";
import { getPublicSettings } from "@/lib/repositories/settings";
import { DesktopNav } from "./desktop-nav";
import { HeartIcon } from "./header-icons";
import { HeaderLogo } from "./header-logo";
import { MobileMenu } from "./mobile-menu";
import { getNavLinks } from "./nav-links";
import { SiteSwitches } from "./site-switches";

type Props = {
  /** The home hero shows the large animated logo, so the header shows none there. */
  showLogo?: boolean;
};

/** Sticky floating capsule (beige, champagne edge): logo · nav · tools. */
export async function SiteHeader({ showLogo = true }: Props) {
  const [locale, dict, settings] = await Promise.all([getLocale(), getDictionary(), getPublicSettings()]);
  const links = getNavLinks(locale, dict);

  return (
    <>
      {/* Floating capsule (owner): logo · nav · tools, spread with equal space between
          the three groups. Sticky, so it floats over the page; the transparent strip
          around it lets clicks through. Home has no logo (the hero writes it): nav
          starts the row, tools end it; below xl the capsule hugs the tools. */}
      <header className={cx(containerClass, "pointer-events-none sticky top-0 z-40 py-12 text-ink")}>
        <div
          className={cx(
            "nav-capsule pointer-events-auto flex h-56 items-center justify-between gap-16 rounded-full pe-6 xl:h-60",
            showLogo ? "ps-20" : "ps-6 max-xl:ms-auto max-xl:w-fit xl:ps-10",
          )}
        >
          {showLogo && (
            <HeaderLogo href={`/${locale}`} label={dict.brand.homeLabel} className="h-40 w-68" />
          )}

          <DesktopNav links={links} label={dict.nav.label} />

          {/* Tools: [language · currency] | search · wishlist · bag (outer edge; also the
              fly-to-bag target). Below xl the switches move into the menu. */}
          <div className="flex items-center justify-end gap-2">
            <div className="hidden items-center gap-8 xl:flex">
              <SiteSwitches compact />
            </div>
            <span aria-hidden="true" className="mx-8 hidden h-20 w-px bg-line-strong/40 xl:block" />
            <SearchButton label={dict.search.open} />
            {/* Hidden on the narrowest phones to keep the row uncrowded. */}
            <IconLink href={`/${locale}/wishlist`} aria-label={dict.actions.wishlist} className="max-sm:hidden">
              <HeartIcon />
            </IconLink>
            <CartBagLink
              labels={{ bag: dict.actions.cart, bagWithCount: dict.cart.bagWithCount, bagWithOne: dict.cart.bagWithOne }}
            />
            <div className="xl:hidden">
              <MobileMenu
                links={links}
                labels={{
                  open: dict.nav.openMenu,
                  close: dict.nav.closeMenu,
                  nav: dict.nav.label,
                }}
                switches={<SiteSwitches />}
                home={{ href: `/${locale}`, label: dict.brand.homeLabel }}
              />
            </div>
          </div>
        </div>
      </header>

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
    </>
  );
}
