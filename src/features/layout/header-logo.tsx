import Image from "next/image";
import Link from "next/link";
import { cx } from "@/lib/cx";

/** The approved logo (BRAND_GUIDELINES.md → Logo). 1000×588, transparent. */
export const LOGO = { src: "/assets/imgs/veerla/veerla-logo.webp", width: 1000, height: 588 } as const;

type Props = {
  href: string;
  label: string;
  /** Size of the logo box (keep the 1000:588 ratio; min height 48px). */
  className?: string;
};

/** Logo link with a light sweep on hover/focus — pure CSS (.header-logo in motion.css). */
export function HeaderLogo({ href, label, className = "h-64 w-108" }: Props) {
  return (
    <Link
      href={href}
      aria-label={label}
      className={cx(
        "header-logo relative block shrink-0 rounded-field focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus",
        className,
      )}
    >
      <Image src={LOGO.src} alt="" fill sizes="120px" className="object-contain" />
      <Image
        src={LOGO.src}
        alt=""
        aria-hidden="true"
        fill
        sizes="120px"
        className="header-logo-sheen object-contain"
      />
    </Link>
  );
}
