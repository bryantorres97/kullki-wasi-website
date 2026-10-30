import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { readOklchTokens } from "@/lib/utils/color";
import { BRAND_HEX, BRAND_OKLCH } from "./brand-colors";

const tokens = readOklchTokens(
  readFileSync(join(process.cwd(), "src", "styles", "tokens.css"), "utf8"),
);

describe("brand-colors", () => {
  for (const [name, value] of Object.entries(BRAND_OKLCH)) {
    it(`${name} coincide con tokens.css`, () => {
      expect(tokens[name]).toEqual(value);
    });
  }

  it("convierte a hex de 6 dígitos", () => {
    for (const hex of Object.values(BRAND_HEX)) expect(hex).toMatch(/^#[0-9a-f]{6}$/);
  });
});
