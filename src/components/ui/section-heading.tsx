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
  className?: string;
};

/** Title row shared by every home section. */
export function SectionHeading({ id, title, eyebrow, subtitle, action, align = "start", className }: Props) {
  const centered = align === "center";

  return (
    <div
      className={cx(
        "mb-32 flex flex-wrap gap-16 md:mb-40",
        centered ? "justify-center text-center" : "items-end justify-between",
        className,
      )}
    >
      <div className={cx("flex flex-col gap-8", centered && "items-center")}>
        {eyebrow && <Eyebrow align={centered ? "center" : "start"}>{eyebrow}</Eyebrow>}
        <h2 id={id} className="text-h2 text-ink">
          {title}
        </h2>
        {subtitle && <p className="max-w-560 text-base text-ink-muted">{subtitle}</p>}
      </div>
      {action && !centered && (
        <Link
          href={action.href}
          className="group/action inline-flex min-h-44 items-center gap-8 rounded-btn px-4 text-sm font-medium text-brand underline-offset-6 transition-colors hover:text-brand-hover hover:underline focus-visible:outline-2 focus-visible:outline-focus"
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
