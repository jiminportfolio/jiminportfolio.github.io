import { Zilla_Slab } from "next/font/google";

/**
 * The only place the typeface is chosen. To replace it, swap this import
 * (or use next/font/local) and keep the `variable` name; the fallback stack
 * lives in globals.css under --font-sans. Every component reads --font-sans,
 * so nothing else depends on the font.
 *
 * Weights are kept to 400 (regular), 500 (medium) and 600 (semibold).
 */
export const fontSans = Zilla_Slab({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-body",
  display: "swap",
});
