import type { Metadata } from "next";
import { CartCheckout } from "@/features/cart/cart-checkout";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { localize } from "@/lib/domain/localize";
import { getPublicSettings } from "@/lib/repositories/settings";

export async function generateMetadata(): Promise<Metadata> {
  const dict = await getDictionary();
  return { title: dict.cart.pageTitle, robots: { index: false, follow: false } };
}

/**
 * Bag + checkout. The page shell is static; the bag itself is read from
 * localStorage and priced through a Server Action inside the client island.
 */
export default async function CartPage() {
  const [locale, dict, settings] = await Promise.all([getLocale(), getDictionary(), getPublicSettings()]);

  return (
    <div className="mx-auto flex w-full max-w-1360 flex-col gap-24 px-16 pt-24 pb-72 md:px-32 md:pt-32">
      <h1 className="text-[clamp(30px,3.2vw,44px)] leading-[1.3] text-plum-900">{dict.cart.pageTitle}</h1>
      <CartCheckout
        locale={locale}
        labels={{ cart: dict.cart, checkout: dict.checkout }}
        sypSuffix={dict.money.sypSuffix}
        settings={{
          fulfillment_methods: settings.fulfillment_methods,
          payment_methods: settings.payment_methods,
          delivery_fees: settings.delivery_fees,
          pickup_location: settings.pickup_location ? localize(settings.pickup_location, locale) : null,
        }}
      />
    </div>
  );
}
