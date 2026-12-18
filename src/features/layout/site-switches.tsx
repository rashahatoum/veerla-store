import { CurrencySwitch } from "@/features/currency/currency-switch";
import { LocaleSwitch } from "@/features/locale/locale-switch";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";

/**
 * Language + currency switches, shared by the header and the mobile menu.
 * `compact` (header): "EN"/"ع" round button and a slim currency toggle, both 36px tall
 * so they line up with the icons.
 */
export async function SiteSwitches({ compact = false }: { compact?: boolean }) {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);

  return (
    <>
      <LocaleSwitch
        target={locale === "ar" ? "en" : "ar"}
        label={dict.switches.switchTo}
        shortLabel={dict.switches.switchToShort}
        groupLabel={dict.switches.languageLabel}
        compact={compact}
      />
      <CurrencySwitch
        compact={compact}
        labels={{
          group: dict.switches.currencyLabel,
          usd: dict.switches.usd,
          syp: dict.switches.syp,
          usdName: dict.switches.usdName,
          sypName: dict.switches.sypName,
        }}
      />
    </>
  );
}
