/**
 * Conversión OKLCH → sRGB y contraste WCAG 2.x.
 *
 * Existe para que los tokens de `src/styles/tokens.css` se verifiquen solos: el test de
 * tokens y el `/styleguide` leen el CSS, lo convierten aquí y comprueban gamut y contraste.
 * Así no hay una segunda copia de la paleta que pueda desalinearse.
 */

export interface Oklch {
  l: number;
  c: number;
  h: number;
}

export type LinearRgb = readonly [number, number, number];

const OKLCH_RE = /oklch\(\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\)/;

export function parseOklch(value: string): Oklch | null {
  const m = OKLCH_RE.exec(value);
  if (!m) return null;
  return { l: Number(m[1]), c: Number(m[2]), h: Number(m[3]) };
}

export function oklchToLinearRgb({ l, c, h }: Oklch): LinearRgb {
  const a = c * Math.cos((h * Math.PI) / 180);
  const b = c * Math.sin((h * Math.PI) / 180);
  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.291485548 * b;
  const L = l_ ** 3;
  const M = m_ ** 3;
  const S = s_ ** 3;
  return [
    4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S,
    -1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S,
    -0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S,
  ];
}

/** Tolerancia de redondeo: los valores se escriben con 2–3 decimales. */
const GAMUT_EPSILON = 0.0005;

export function isInSrgbGamut(rgb: LinearRgb): boolean {
  return rgb.every((v) => v >= -GAMUT_EPSILON && v <= 1 + GAMUT_EPSILON);
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const encode = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055);

export function toHex(rgb: LinearRgb): string {
  return (
    "#" +
    rgb
      .map((v) =>
        Math.round(clamp01(encode(clamp01(v))) * 255)
          .toString(16)
          .padStart(2, "0"),
      )
      .join("")
  );
}

export function relativeLuminance(rgb: LinearRgb): number {
  const [r, g, b] = rgb.map(clamp01) as [number, number, number];
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(a: LinearRgb, b: LinearRgb): number {
  const la = relativeLuminance(a);
  const lb = relativeLuminance(b);
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05);
}

/** Extrae `--kw-*: oklch(...)` de una hoja de estilos. Ignora los que son `var(...)`. */
export function readOklchTokens(css: string): Record<string, Oklch> {
  const out: Record<string, Oklch> = {};
  for (const m of css.matchAll(/--(kw-[\w-]+):\s*(oklch\([^)]*\))\s*;/g)) {
    const parsed = parseOklch(m[2]!);
    if (parsed) out[m[1]!] = parsed;
  }
  return out;
}

/**
 * Pares de contraste obligatorios del sistema de diseño (texto ≥ 4.5, UI/texto grande ≥ 3).
 * Fuente única: el test los exige y el `/styleguide` los muestra.
 */
export const REQUIRED_CONTRAST_PAIRS: readonly {
  fg: string;
  bg: string;
  min: number;
  use: string;
}[] = [
  { fg: "kw-white", bg: "kw-green-600", min: 4.5, use: "Texto de botón primario" },
  { fg: "kw-white", bg: "kw-green-700", min: 4.5, use: "Texto en bandas verdes" },
  { fg: "kw-white", bg: "kw-green-900", min: 4.5, use: "Footer, hero" },
  { fg: "kw-white", bg: "kw-green-500", min: 3, use: "Solo texto ≥ 24px / iconos" },
  { fg: "kw-ink", bg: "kw-yellow-500", min: 4.5, use: "Píldora y botón amarillos" },
  { fg: "kw-yellow-500", bg: "kw-green-900", min: 4.5, use: "Cifras en bandas oscuras" },
  { fg: "kw-yellow-500", bg: "kw-green-700", min: 4.5, use: "Cifras en bandas verdes" },
  { fg: "kw-green-700", bg: "kw-green-50", min: 4.5, use: "Texto en fondos tintados" },
  { fg: "kw-green-600", bg: "kw-white", min: 4.5, use: "Enlaces" },
  { fg: "kw-ink-muted", bg: "kw-stone-100", min: 4.5, use: "Texto secundario" },
  { fg: "kw-danger", bg: "kw-white", min: 4.5, use: "Mensajes de error" },
  { fg: "kw-info", bg: "kw-white", min: 4.5, use: "Avisos" },
  { fg: "kw-stone-400", bg: "kw-white", min: 3, use: "Borde de campos de formulario" },
];
