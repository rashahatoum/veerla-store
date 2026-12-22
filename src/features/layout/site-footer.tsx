import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { containerClass } from "@/components/ui/container";
import { FabricBackdrop } from "@/components/ui/fabric-backdrop";
import { IconLink } from "@/components/ui/icon-button";
import { format, getDictionary, getLocale } from "@/i18n/get-dictionary";
import { cx } from "@/lib/cx";
import { emailParts, formatPhone, mailtoUrl, whatsappUrl } from "@/lib/domain/contact";
import { getPublicSettings } from "@/lib/repositories/settings";
import { LOGO } from "./header-logo";
import { FacebookIcon, InstagramIcon, MailIcon, WhatsAppIcon } from "./header-icons";
import { getNavLinks } from "./nav-links";

function Column({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-14">
      <h2 className="text-sm font-semibold text-accent-soft">{title}</h2>
      <ul className="flex flex-col gap-10 text-sm">{children}</ul>
    </div>
  );
}

const footerLink =
  "inline-flex min-h-32 items-center text-on-brand-muted underline-offset-4 transition-colors hover:text-on-brand hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-on-brand";

/** "Payment: Sham Cash · Cash on delivery" — information, not a control. */
function InfoLine({ icon, label, children }: { icon: ReactNode; label: string; children: string[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-10 gap-y-2">
      <dt className="flex items-center gap-10 font-semibold text-on-brand">
        {icon}
        {label}
      </dt>
      <dd className="text-on-brand-muted">
        {children.map((text, index) => (
          <span key={text}>
            {index > 0 && (
              <span aria-hidden="true" className="mx-8 text-accent">
                ·
              </span>
            )}
            {text}
          </span>
        ))}
      </dd>
    </div>
  );
}

function SmallIcon({ children }: { children: ReactNode }) {
  return (
    <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
      {children}
    </svg>
  );
}

const WalletIcon = () => (
  <SmallIcon>
    <path d="M4 7.5A2.5 2.5 0 0 1 6.5 5H18v3" />
    <path d="M4 7.5V18a2 2 0 0 0 2 2h14V8H6.5A2.5 2.5 0 0 1 4 7.5z" />
    <path d="M16.5 14h.01" />
  </SmallIcon>
);

const TruckIcon = () => (
  <SmallIcon>
    <path d="M3 6h11v10H3z" />
    <path d="M14 10h4l3 3v3h-7" />
    <circle cx="7" cy="17.5" r="1.8" />
    <circle cx="17" cy="17.5" r="1.8" />
  </SmallIcon>
);

/** Site footer (D-006, restyled in D-010): one Slate band, logo + brand line, links, contact. */
export async function SiteFooter() {
  const [locale, dict, settings] = await Promise.all([
    getLocale(),
    getDictionary(),
    getPublicSettings(),
  ]);
  const t = dict.footer;
  const shopLinks = getNavLinks(locale, dict).slice(1, 5); // products, offers, best sellers, new (skips home)
  const whatsapp = whatsappUrl(settings.whatsapp_number);
  const email = settings.contact_email;
  const [emailLocal, emailDomain] = email ? emailParts(email) : ["", ""];

  // Only accounts the owner has filled in (null = hidden).
  const socials: { href: string; label: string; icon: ReactNode }[] = [
    { href: settings.social.instagram, label: t.instagram, icon: <InstagramIcon /> },
    { href: settings.social.facebook, label: t.facebook, icon: <FacebookIcon /> },
    { href: whatsapp, label: t.whatsapp, icon: <WhatsAppIcon /> },
  ].flatMap((item) => (item.href ? [{ ...item, href: item.href }] : []));

  return (
    <footer className="site-footer relative isolate mt-auto overflow-hidden bg-brand text-on-brand">
      <FabricBackdrop />
      {/* Jute twine along the top edge of the footer (atelier detail). */}
      <div aria-hidden="true" className={cx(containerClass, "pt-16")}>
        <span className="twine w-full opacity-75" />
      </div>
      <div className={cx(containerClass, "pt-48 pb-28 md:pt-64")}>
        {/* Owner: four equal columns on one top line (2 × 2 on phones). */}
        <div className="grid grid-cols-2 items-start gap-x-24 gap-y-40 md:grid-cols-4 lg:gap-x-48">
          {/* Brand */}
          <div className="flex flex-col items-start gap-14">
            <Link
              href={`/${locale}`}
              aria-label={dict.brand.homeLabel}
              className="relative -mt-8 block h-56 w-96 rounded-field focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-on-brand"
            >
              <Image src={LOGO.src} alt="" fill sizes="96px" className="object-contain object-left rtl:object-right" />
            </Link>
            <p className="text-sm text-on-brand-muted">{t.about}</p>
            <ul className="flex flex-wrap gap-4" aria-label={t.followUs}>
              {socials.map((item) => (
                <li key={item.label}>
                  <IconLink tone="on-brand" href={item.href} aria-label={item.label} target="_blank" rel="noopener noreferrer">
                    {item.icon}
                  </IconLink>
                </li>
              ))}
            </ul>
          </div>

            <Column title={t.shop}>
              {shopLinks.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className={footerLink}>
                    {link.label}
                  </Link>
                </li>
              ))}
            </Column>
            <Column title={t.help}>
              <li>
                <Link href={`/${locale}#how-to-order`} className={footerLink}>
                  {dict.howToOrder.title}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}#about`} className={footerLink}>
                  {dict.nav.about}
                </Link>
              </li>
              <li>
                <Link href={`/${locale}#reviews`} className={footerLink}>
                  {dict.reviews.title}
                </Link>
              </li>
            </Column>

          {/* Contact */}
          <Column title={t.contact}>
            <li>
              <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={`${footerLink} gap-8`}>
                <WhatsAppIcon />
                <span dir="ltr" className="font-numeric">{formatPhone(settings.whatsapp_number)}</span>
              </a>
            </li>
            {email && (
              <li>
                <a href={mailtoUrl(email)} className={`${footerLink} gap-8`}>
                  <span className="shrink-0">
                    <MailIcon />
                  </span>
                  {/* <wbr> lets the address wrap after "@" in the narrow phone column. */}
                  <span dir="ltr" className="font-numeric">
                    {emailLocal}
                    <wbr />
                    {emailDomain}
                  </span>
                </a>
              </li>
            )}
            {settings.returns_window_hours !== null && (
              <li className="text-on-brand-muted">
                {format(t.returns, { hours: settings.returns_window_hours })}
              </li>
            )}
          </Column>
        </div>

        {/* Payment (start) + fulfillment (end) as plain info lines — only what the owner enabled. */}
        <dl className="mt-40 flex flex-col gap-10 border-t border-on-brand/20 pt-24 text-sm md:flex-row md:items-center md:justify-between">
          <InfoLine icon={<WalletIcon />} label={t.paymentLabel}>
            {settings.payment_methods.map((method) => t.paymentMethods[method])}
          </InfoLine>
          <InfoLine icon={<TruckIcon />} label={t.fulfillmentLabel}>
            {settings.fulfillment_methods.map((method) => t.fulfillmentMethods[method])}
          </InfoLine>
        </dl>

        {/* Copyright, centered */}
        <p className="mt-28 border-t border-on-brand/20 pt-20 text-center text-xs text-on-brand-muted">
          © 2026 {dict.brand.name}. {t.rights}
          <span aria-hidden="true" className="mx-8 text-accent">
            ·
          </span>
          <span dir="ltr">{t.credit}</span>
        </p>
      </div>
    </footer>
  );
}
