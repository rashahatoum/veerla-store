import type { Metadata, Viewport } from "next";
import { InlineScript } from "@/components/inline-script";
import { CURRENCY_STORAGE_KEY } from "@/features/currency/constants";
import { localeDirection, locales } from "@/i18n/config";
import { getDictionary, getLocale } from "@/i18n/get-dictionary";
import { fontVariables } from "../fonts";
import "../globals.css";
import "@/styles/motion.css";

// Applies the saved display currency before first paint so cached pages
// never flash the wrong price (see ARCHITECTURE.md §4).
const currencyScript = `(function(){try{var c=localStorage.getItem("${CURRENCY_STORAGE_KEY}");if(c==="usd"||c==="syp")document.documentElement.setAttribute("data-currency",c)}catch(e){}})()`;

export function generateStaticParams() {
  return locales.map((lang) => ({ lang }));
}

/** Browser UI matches the Sand header (BRAND_GUIDELINES.md). */
export const viewport: Viewport = {
  themeColor: "#efe9df",
};

export async function generateMetadata(): Promise<Metadata> {
  const [locale, dict] = await Promise.all([getLocale(), getDictionary()]);
  return {
    // Absolute URLs for Open Graph images once the real domain is set.
    metadataBase: process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : undefined,
    title: { default: dict.meta.title, template: `%s | ${dict.brand.name}` },
    description: dict.meta.description,
    applicationName: dict.brand.name,
    alternates: {
      languages: Object.fromEntries(locales.map((l) => [l, `/${l}`])),
    },
    openGraph: {
      type: "website",
      siteName: dict.brand.name,
      title: dict.meta.title,
      description: dict.meta.description,
      locale: locale === "ar" ? "ar_SY" : "en_US",
      // Explicit (not the opengraph-image file convention): under the [lang]
      // root layout the convention generated a "/-/" route and no og:image tag.
      images: [{ url: "/assets/imgs/veerla/og-image.png", width: 1200, height: 630, alt: dict.brand.name }],
    },
  };
}

export default async function RootLayout({ children }: LayoutProps<"/[lang]">) {
  const locale = await getLocale();

  return (
    <html
      lang={locale}
      dir={localeDirection[locale]}
      data-currency="usd"
      className={`${fontVariables} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <InlineScript html={currencyScript} />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
