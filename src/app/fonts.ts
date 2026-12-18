import { Alexandria, Cinzel, Manrope } from "next/font/google";

// Font files (BRAND_GUIDELINES.md → Typography). To change which font plays a
// role, edit globals.css (`--font-body-face` and the `@theme inline` block).
// All three are variable fonts: every weight comes from one file, so using
// 400/500/600/700 costs no extra downloads.

/** Arabic text (body 400, nav/buttons 500, headings 600, hero 700). Also carries Latin. */
export const alexandria = Alexandria({
  variable: "--font-alexandria",
  subsets: ["arabic", "latin"],
  display: "swap",
});

/** English text and all prices (body 400, nav/buttons 500, prices/headings 600, hero 700). */
export const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  display: "swap",
});

/**
 * The name VEERLA when it has to be set as text (never headings, never the logo).
 * Rarely on screen, so it is not preloaded.
 */
export const cinzel = Cinzel({
  variable: "--font-cinzel",
  subsets: ["latin"],
  weight: "500",
  display: "swap",
  preload: false,
});

export const fontVariables = [alexandria, manrope, cinzel]
  .map((font) => font.variable)
  .join(" ");
