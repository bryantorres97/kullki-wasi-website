import { oklchToLinearRgb, toHex, type Oklch } from "@/lib/utils/color";

/**
 * Colores de marca en hex, para los sitios que no leen CSS: `themeColor`, el manifest y las
 * imágenes Open Graph (Satori no entiende variables). Son copia de `tokens.css` en forma
 * numérica; `brand-colors.test.ts` falla si se desalinean.
 */
export const BRAND_OKLCH = {
  "kw-green-500": { l: 0.64, c: 0.17, h: 150 },
  "kw-green-600": { l: 0.53, c: 0.14, h: 150 },
  "kw-green-700": { l: 0.46, c: 0.12, h: 150 },
  "kw-green-900": { l: 0.3, c: 0.08, h: 150 },
  "kw-yellow-500": { l: 0.88, c: 0.18, h: 95 },
  "kw-white": { l: 1, c: 0, h: 0 },
  "kw-ink": { l: 0.22, c: 0.01, h: 150 },
} as const satisfies Record<string, Oklch>;

type BrandToken = keyof typeof BRAND_OKLCH;

export const BRAND_HEX = Object.fromEntries(
  Object.entries(BRAND_OKLCH).map(([name, value]) => [name, toHex(oklchToLinearRgb(value))]),
) as Record<BrandToken, string>;
