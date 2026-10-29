import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import {
  REQUIRED_CONTRAST_PAIRS,
  contrastRatio,
  isInSrgbGamut,
  oklchToLinearRgb,
  readOklchTokens,
} from "@/lib/utils/color";

const SRC = join(process.cwd(), "src");
const tokens = readOklchTokens(readFileSync(join(SRC, "styles", "tokens.css"), "utf8"));

describe("tokens.css", () => {
  it("define la paleta completa", () => {
    for (const name of ["kw-green-500", "kw-yellow-500", "kw-ink", "kw-white", "kw-danger"]) {
      expect(tokens, name).toHaveProperty(name);
    }
  });

  for (const [name, value] of Object.entries(tokens)) {
    it(`${name} está dentro del gamut sRGB`, () => {
      expect(isInSrgbGamut(oklchToLinearRgb(value))).toBe(true);
    });
  }

  for (const pair of REQUIRED_CONTRAST_PAIRS) {
    it(`${pair.fg} sobre ${pair.bg} ≥ ${pair.min}:1 (${pair.use})`, () => {
      const fg = tokens[pair.fg];
      const bg = tokens[pair.bg];
      expect(fg && bg, "token inexistente").toBeTruthy();
      expect(contrastRatio(oklchToLinearRgb(fg!), oklchToLinearRgb(bg!))).toBeGreaterThanOrEqual(
        pair.min,
      );
    });
  }
});

function files(dir: string, ext: RegExp): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    if (statSync(full).isDirectory()) return files(full, ext);
    return ext.test(name) ? [full] : [];
  });
}

describe("sin colores literales fuera de tokens.css", () => {
  /**
   * Un hex, rgb() u oklch() escrito en un componente es un color que el sistema no controla:
   * no pasa por la verificación de contraste de arriba. Las piezas SVG de marca usan
   * `currentColor` o variables.
   */
  const LITERAL = /#[0-9a-f]{6}\b|#[0-9a-f]{3}\b(?![\w-])|\brgba?\(|\boklch\(|\bhsla?\(/i;
  const candidates = files(SRC, /\.(tsx?|css)$/).filter(
    (f) => !/tokens\.css$|color\.ts$|\.test\.tsx?$/.test(f),
  );

  for (const file of candidates) {
    it(relative(SRC, file).replace(/\\/g, "/"), () => {
      const offenders = readFileSync(file, "utf8")
        .split("\n")
        .map((line, i) => ({ line: line.trim(), n: i + 1 }))
        .filter(({ line }) => !line.startsWith("//") && !line.startsWith("*"))
        .filter(({ line }) => LITERAL.test(line))
        .map(({ line, n }) => `  ${n}: ${line.slice(0, 100)}`);
      expect(offenders, `Colores literales:\n${offenders.join("\n")}`).toEqual([]);
    });
  }
});
