import Link from "next/link";
import { cx } from "@/lib/cx";
import { ForwardArrow } from "./button";
import { Eyebrow } from "./eyebrow";

type Props = {
  /** Must match the section's aria-labelledby. */
  id: string;
  title: string;
  /** Small Latin label above the title, e.g. "NEW IN". */
  eyebrow?: string;
  subtitle?: string;
  /** Optional "view all" link shown at the end of the row (start-aligned headings only). */
  action?: { href: string; label: string };
  /** "start" (default): title at the reading start, action at the end. "center": stacked and centered. */
  align?: "start" | "center";
  /** "dark": on Slate / fabric bands (light text). */
  tone?: "light" | "dark";
  className?: string;
};

/** Title row shared by every home section. */
export function SectionHeading({ id, title, eyebrow, subtitle, action, align = "start", tone = "light", className }: Props) {
  const centered = align === "center";
  const dark = tone === "dark";

  return (
    <div
      className={cx(
        "mb-32 flex flex-wrap gap-16",
        centered ? "justify-center text-center" : "items-end justify-between",
        className,
      )}
    >
      <div className={cx("flex flex-col gap-8", centered && "items-center")}>
        {eyebrow && <Eyebrow align={centered ? "center" : "start"} className={dark ? "text-accent-soft" : undefined}>{eyebrow}</Eyebrow>}
        <h2 id={id} className={cx("text-h2", dark ? "text-on-brand" : "text-ink")}>
          {title}
        </h2>
        {subtitle && <p className={cx("max-w-560 text-base lg:max-w-720", dark ? "text-on-brand-muted" : "text-ink-muted")}>{subtitle}</p>}
      </div>
      {action && !centered && (
        <Link
          href={action.href}
          className="group/action inline-flex min-h-44 items-center gap-8 rounded-btn bg-brand-soft px-18 text-sm font-medium text-brand transition-colors hover:bg-brand hover:text-on-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
        >
          {action.label}
          <span className="transition-transform duration-300 group-hover/action:-translate-x-3 ltr:group-hover/action:translate-x-3">
            <ForwardArrow />
          </span>
        </Link>
      )}
    </div>
  );
}
