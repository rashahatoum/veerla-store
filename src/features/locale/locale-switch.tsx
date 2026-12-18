"use client";
// Client island: needs the current pathname to link to the same page in the other language.

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/i18n/config";
import { cx } from "@/lib/cx";

type Props = {
  target: Locale;
  /** Full name of the other language ("English" / "العربية"). */
  label: string;
  /** Abbreviation shown in the compact header button ("EN" / "ع"). */
  shortLabel: string;
  groupLabel: string;
  /** Header: a round button with the abbreviation. Menu: a pill with the full name. */
  compact?: boolean;
};

export function LocaleSwitch({ target, label, shortLabel, groupLabel, compact = false }: Props) {
  const pathname = usePathname();
  const rest = pathname.split("/").slice(2).join("/");
  const href = `/${target}${rest ? `/${rest}` : ""}`;

  return (
    <Link
      href={href}
      hrefLang={target}
      lang={target}
      aria-label={`${groupLabel}: ${label}`}
      title={compact ? label : undefined}
      className={cx(
        "flex items-center justify-center rounded-full border border-line-strong/50 font-medium text-ink transition-[background-color,color,border-color] duration-300 hover:border-brand hover:bg-brand hover:text-on-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
        compact ? "size-36 text-[12px] [&:lang(ar)]:text-base" : "min-h-44 px-16 text-sm",
      )}
    >
      {compact ? shortLabel : label}
    </Link>
  );
}
