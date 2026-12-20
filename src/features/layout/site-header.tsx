import { containerClass } from "@/components/ui/container";
import { IconLink } from "@/components/ui/icon-button";
import { cx } from "@/lib/cx";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { CartBagLink } from "@/features/cart/cart-bag-link";
import { CartDrawer } from "@/features/cart/cart-drawer";
import { CheckoutDialog } from "@/features/cart/checkout-dialog";
import { LuckyWheel } from "@/features/lucky-wheel/lucky-wheel";
import { sanitizeSegments } from "@/lib/domain/lucky-wheel";
import { QuickAdd } from "@/features/cart/quick-add";
import { SearchButton, SearchPanel } from "@/features/search/search-panel";
import { localize } from "@/lib/domain/localize";
import { getPublicSettings } from "@/lib/repositories/settings";
import { DesktopNav } from "./desktop-nav";
import { HeartIcon } from "./header-icons";
import { HeaderLogo } from "./header-logo";
import { MenuButton, MenuPanel } from "./mobile-menu";
import { getNavLinks } from "./nav-links";
import { SiteSwitches } from "./site-switches";
import { TabBar } from "./tab-bar";

type Props = {
  /** The home hero shows the large animated logo, so the header shows none there. */
  showLogo?: boolean;
};

/** Phones: full-width bar + floating tab bar. Laptops: sticky floating beige capsule. */
export async function SiteHeader({ showLogo = true }: Props) {
  const [locale, dict, settings] = await Promise.all([getLocale(), getDictionary(), getPublicSettings()]);
  const links = getNavLinks(locale, dict);

  return (
    <>
      <header className="sticky top-0 z-40 text-ink lg:pointer-events-none">
        {/* Phones and tablets (owner): a floating rounded bar — logo at the reading
            start, search and menu in round frames at the end. It slides away once
            the page scrolls and the bottom tab bar (which also opens the menu)
            takes over (motion.css → .nav-bar-wrap / .tab-bar). */}
        <div className="nav-bar-wrap px-12 pt-8 lg:hidden">
          <div className="nav-bar flex h-56 items-center justify-between gap-12 rounded-full ps-18 pe-6">
            <HeaderLogo href={`/${locale}`} label={dict.brand.homeLabel} className="h-44 w-76" />
            <div className="flex items-center gap-6">
              <SearchButton label={dict.search.open} className="border border-accent/60 bg-surface" />
              <MenuButton label={dict.nav.openMenu} className="border border-accent/60 bg-surface" />
            </div>
          </div>
        </div>

        {/* Laptops: floating capsule — logo · nav · tools, with equal space between the
            three groups; the transparent strip around it lets clicks through. Home has
            no logo (the hero writes it). Below xl the nav moves into the menu. */}
        <div className={cx(containerClass, "hidden py-12 lg:block")}>
          <div
            className={cx(
              "nav-capsule pointer-events-auto flex h-56 items-center justify-between gap-16 rounded-full pe-6 xl:h-60",
              showLogo ? "ps-20" : "ps-10 max-xl:ms-auto max-xl:w-fit max-xl:ps-6",
            )}
          >
            {showLogo && (
              <HeaderLogo href={`/${locale}`} label={dict.brand.homeLabel} className="h-40 w-68" />
            )}

            <DesktopNav links={links} label={dict.nav.label} />

            {/* Tools: [language · currency] | search · wishlist · bag (outer edge; the
                fly-to-bag target on laptops). Below xl the switches move into the menu. */}
            <div className="flex items-center justify-end gap-2">
              <div className="hidden items-center gap-8 xl:flex">
                <SiteSwitches compact />
              </div>
              <span aria-hidden="true" className="mx-8 hidden h-20 w-px bg-line-strong/40 xl:block" />
              <SearchButton label={dict.search.open} />
              <IconLink href={`/${locale}/wishlist`} aria-label={dict.actions.wishlist}>
                <HeartIcon />
              </IconLink>
              <CartBagLink
                labels={{ bag: dict.actions.cart, bagWithCount: dict.cart.bagWithCount, bagWithOne: dict.cart.bagWithOne }}
              />
              <MenuButton label={dict.nav.openMenu} className="xl:hidden" />
            </div>
          </div>
        </div>
      </header>

      <MenuPanel
        links={links}
        labels={{ close: dict.nav.closeMenu, nav: dict.nav.label }}
        switches={<SiteSwitches />}
        home={{ href: `/${locale}`, label: dict.brand.homeLabel }}
      />
      <TabBar
        locale={locale}
        labels={{
          nav: dict.nav.tabsLabel,
          search: dict.actions.search,
          products: dict.nav.products,
          offers: dict.nav.offers,
          wishlist: dict.actions.wishlist,
          bag: dict.actions.cart,
          menu: dict.nav.menu,
        }}
      />
      <SearchPanel
        locale={locale}
        labels={dict.search}
        popular={settings.popular_searches.map((term) => localize(term, locale))}
        sypSuffix={dict.money.sypSuffix}
      />
      <CartDrawer locale={locale} labels={dict.cart} sypSuffix={dict.money.sypSuffix} />
      <CheckoutDialog
        title={dict.checkout.title}
        closeLabel={dict.checkout.close}
        locale={locale}
        labels={{ cart: dict.cart, checkout: dict.checkout, luckyWheel: dict.luckyWheel }}
        sypSuffix={dict.money.sypSuffix}
        settings={{
          fulfillment_methods: settings.fulfillment_methods,
          payment_methods: settings.payment_methods,
          delivery_fees: settings.delivery_fees,
          pickup_location: settings.pickup_location ? localize(settings.pickup_location, locale) : null,
          lucky_wheel: {
            enabled: settings.lucky_wheel.enabled,
            exclude_offer_items: settings.lucky_wheel.exclude_offer_items,
          },
        }}
      />
      {/* Lucky wheel (D-013): shown only when the dashboard enables it. */}
      <LuckyWheel
        segments={settings.lucky_wheel.enabled ? sanitizeSegments(settings.lucky_wheel.segments) : []}
        validHours={settings.lucky_wheel.valid_hours}
        autoOpenAfterSeconds={settings.lucky_wheel.auto_open_after_seconds}
        excludeOfferItems={settings.lucky_wheel.exclude_offer_items}
        labels={dict.luckyWheel}
      />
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
