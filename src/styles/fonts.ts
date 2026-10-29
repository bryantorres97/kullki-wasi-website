import { Jost, Manrope } from "next/font/google";

/** Display: títulos, cifras, menú. Variable: cubre 600/700/800. */
export const jost = Jost({
  subsets: ["latin"],
  variable: "--font-jost",
  display: "swap",
});

/** Texto. Variable: cubre 400/500/600. */
export const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});
