import { describe, expect, it } from "vitest";
import { formatStatNumber, parseStatValue } from "./stat-value";

/**
 * Cada caso de «regresiones» corresponde a un dato que el sitio mostraba mal en
 * producción. Si alguno vuelve a fallar, la cifra que ve el socio es incorrecta.
 */
describe("parseStatValue — regresiones", () => {
  it("no destroza un horario: «24/7» no es un número", () => {
    // Antes: `replace(/[^0-9.]/g, "")` lo convertía en 247, y el sufijo
    // inventado lo dejaba en «247+».
    expect(parseStatValue("24/7")).toEqual({ kind: "literal", text: "24/7" });
  });

  it("lee el punto de millar español como millar, no como decimal", () => {
    // Antes: `parseFloat("20.000")` daba 20.
    const parsed = parseStatValue("20.000");
    expect(parsed).toMatchObject({ kind: "numeric", value: 20000, fractionDigits: 0 });
  });

  it("no inventa un sufijo «+»", () => {
    // Antes: `trimmed.endsWith("+") ? "+" : "+"` se lo ponía a todo.
    expect(parseStatValue("100")).toMatchObject({ suffix: "" });
    expect(parseStatValue("50+")).toMatchObject({ suffix: "+", value: 50 });
  });

  it("conserva la unidad en lugar de recortarla", () => {
    // Antes: «60 meses» se mostraba como «60».
    expect(parseStatValue("60 meses")).toEqual({ kind: "literal", text: "60 meses" });
  });

  it("no trata una sigla como una cifra", () => {
    expect(parseStatValue("SEPS")).toEqual({ kind: "literal", text: "SEPS" });
    expect(parseStatValue("COSEDE")).toEqual({ kind: "literal", text: "COSEDE" });
  });
});

describe("parseStatValue — formas admitidas", () => {
  it("conserva el prefijo de moneda", () => {
    expect(parseStatValue("$300")).toMatchObject({ prefix: "$", value: 300, suffix: "" });
  });

  it("mantiene los decimales de una tasa emitida con toFixed(2)", () => {
    // `${CREDIT_MIN_RATE.toFixed(2)}%` produce «15.50%»: aquí el punto es
    // decimal, no millar, porque no cierra un grupo de tres dígitos.
    expect(parseStatValue("15.50%")).toMatchObject({
      kind: "numeric",
      value: 15.5,
      fractionDigits: 2,
      suffix: "%",
    });
  });

  it("acepta la coma decimal de es-EC", () => {
    expect(parseStatValue("7,25%")).toMatchObject({ value: 7.25, fractionDigits: 2 });
  });

  it("combina millares y decimales", () => {
    expect(parseStatValue("$1.500,50")).toMatchObject({
      prefix: "$",
      value: 1500.5,
      fractionDigits: 2,
    });
  });
});

describe("formatStatNumber", () => {
  it("usa el separador de millar español", () => {
    // Antes: `toLocaleString("en-US")` daba «50,000» en un sitio es-EC.
    expect(formatStatNumber(50000, 0)).toBe("50.000");
  });

  it("respeta los decimales pedidos", () => {
    expect(formatStatNumber(15.5, 2)).toBe("15,50");
  });
});
