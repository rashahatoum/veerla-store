"use client";
// Client island: on the home page it marks the link whose section is in view
// (IntersectionObserver). Elsewhere it is a plain list of links.

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { cx } from "@/lib/cx";
import type { NavLink } from "./nav-links";

type Props = { links: NavLink[]; label: string };

export function DesktopNav({ links, label }: Props) {
  const pathname = usePathname();
  const isHome = pathname.split("/").filter(Boolean).length === 1;
  const isProducts = pathname.endsWith("/products");
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    if (!isHome) return;
    const sections = links
      .map((link) => (link.section ? document.getElementById(link.section) : null))
      .filter((el): el is HTMLElement => el !== null);

    // A section counts as "in view" while it crosses a band just below the header.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: "-30% 0px -60% 0px" },
    );
    sections.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [isHome, links]);

  return (
    <nav aria-label={label} className="hidden xl:block">
      <ul className="flex items-center gap-x-4 text-sm font-medium">
        {links.map((link) => {
          const current = link.section ? isHome && active === link.section : isProducts;
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={current ? (link.section ? "location" : "page") : undefined}
                className={cx(
                  "flex h-36 items-center gap-6 rounded-full px-14 whitespace-nowrap transition-[background-color,color] duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus",
                  current
                    ? "bg-brand text-on-brand"
                    : cx("hover:bg-brand-soft hover:text-brand", link.highlight ? "text-brand" : "text-ink"),
                )}
              >
                {link.highlight && <span aria-hidden="true" className="size-6 rounded-full bg-accent" />}
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
