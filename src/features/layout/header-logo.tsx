import Image from "next/image";
import Link from "next/link";
import { cx } from "@/lib/cx";

type Props = {
  href: string;
  label: string;
  /** Size of the logo box (default h-64 w-100). */
  className?: string;
};

/** Gold logo link with a light sweep on hover/focus — pure CSS (.header-logo in motion.css). */
export function HeaderLogo({ href, label, className = "h-64 w-100" }: Props) {
  return (
    <Link
      href={href}
      aria-label={label}
      className={cx(
        "header-logo relative block shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-300",
        className,
      )}
    >
      <Image
        src="/assets/imgs/veerla/logo-gold.webp"
        alt=""
        fill
        sizes="120px"
        className="object-contain"
      />
      <Image
        src="/assets/imgs/veerla/logo-gold.webp"
        alt=""
        aria-hidden="true"
        fill
        sizes="120px"
        className="header-logo-sheen object-contain"
      />
    </Link>
  );
}
