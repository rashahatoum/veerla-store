import Link from "next/link";
import type { ReactNode } from "react";
import { iconButtonClass } from "@/components/ui/icon-button";
import { ClosePopoverOnLink } from "./close-popover-on-link";
import { CloseIcon, MenuIcon } from "./header-icons";
import { HeaderLogo } from "./header-logo";
import type { NavLink } from "./nav-links";

export const MENU_ID = "site-menu";

/** Opens the menu (phone bar and the laptop capsule below xl). Native Popover API, no JS. */
export function MenuButton({ label, className }: { label: string; className?: string }) {
  return (
    <button type="button" popoverTarget={MENU_ID} aria-label={label} className={iconButtonClass("plain", className)}>
      <MenuIcon />
    </button>
  );
}

type Props = {
  links: NavLink[];
  labels: { close: string; nav: string };
  /** Language + currency switches, at the foot of the menu. */
  switches: ReactNode;
  /** Logo link shown at the top of the menu. */
  home: { href: string; label: string };
};

/**
 * Full-screen menu sheet (rendered once, outside the bars, so both triggers can
 * open it). The home sections as large numbered lines, like a lookbook index.
 */
export function MenuPanel({ links, labels, switches, home }: Props) {
  return (
    <div
      id={MENU_ID}
      popover="auto"
      className="slide-panel m-0 h-dvh max-h-none w-full max-w-none border-0 bg-canvas bg-fall p-0 text-ink inset-0 backdrop:bg-ink/50"
    >
      <div className="mx-auto flex h-full max-w-560 flex-col gap-24 px-20 pt-12 pb-[calc(24px+env(safe-area-inset-bottom))]">
        <ClosePopoverOnLink>
          <div className="flex h-56 items-center justify-between gap-12 border-b border-accent">
            <HeaderLogo href={home.href} label={home.label} className="h-40 w-68" />
            <button
              type="button"
              popoverTarget={MENU_ID}
              popoverTargetAction="hide"
              aria-label={labels.close}
              className={iconButtonClass("plain")}
            >
              <CloseIcon />
            </button>
          </div>
        </ClosePopoverOnLink>

        <ClosePopoverOnLink>
          <nav aria-label={labels.nav}>
            <ol className="flex flex-col">
              {links.map((link, index) => (
                <li key={link.href} className="border-b border-line">
                  <Link
                    href={link.href}
                    className="group flex min-h-64 items-center gap-16 transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-focus"
                  >
                    <span aria-hidden="true" className="w-24 font-numeric text-xs font-semibold text-accent-ink">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span className={`flex-1 text-h3 font-semibold ${link.highlight ? "text-brand" : ""}`}>
                      {link.label}
                    </span>
                    <span
                      aria-hidden="true"
                      className="text-ink-muted transition-transform duration-300 group-hover:-translate-x-4 rtl:-scale-x-100 ltr:group-hover:translate-x-4"
                    >
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M5 12h14M13 6l6 6-6 6" />
                      </svg>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          </nav>
        </ClosePopoverOnLink>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-12 border-t border-accent pt-20">
          {switches}
        </div>
      </div>
    </div>
  );
}
