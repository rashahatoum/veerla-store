import type { ReactNode } from "react";
import { cx } from "@/lib/cx";

type Props = {
  children: ReactNode;
  /**
   * Latin labels ("NEW IN") keep LTR + the uppercase tracking of `.eyebrow`;
   * in RTL pages they still sit at the reading start (right). Default true.
   */
  latin?: boolean;
  align?: "start" | "center";
  className?: string;
};

/** Small label above a title (`.eyebrow` in globals.css). */
export function Eyebrow({ children, latin = true, align = "start", className }: Props) {
  return (
    <p
      dir={latin ? "ltr" : undefined}
      className={cx("eyebrow", align === "center" ? "text-center" : latin && "rtl:text-end", className)}
    >
      {children}
    </p>
  );
}
