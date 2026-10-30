import { describe, expect, it } from "vitest";
import { creditShareText, investmentShareText, shareTitle } from "./share-text";

const url = "https://kullkiwasi.test/simuladores?producto=consumo&monto=5000&plazo=24";

describe("creditShareText", () => {
  it("cuota fija: una sola cifra, referencial y con la URL al final", () => {
    const text = creditShareText({
      productLabel: "Crédito de Consumo",
      amount: 5000,
      term: 24,
      system: "francesa",
      firstPayment: 246.836,
      lastPayment: 246.836,
      url,
    });
    expect(text).toContain("Crédito de Consumo");
    expect(text).toMatch(/USD\s5\.000/);
    expect(text).toContain("24 meses");
    expect(text).toMatch(/cuota fija de USD\s246,84/);
    expect(text).toContain("referencial");
    expect(text.endsWith(url)).toBe(true);
  });

  it("cuota decreciente: primera y última cuota", () => {
    const text = creditShareText({
      productLabel: "Crédito de Consumo",
      amount: 5000,
      term: 1,
      system: "alemana",
      firstPayment: 280.5,
      lastPayment: 211.2,
      url,
    });
    expect(text).toContain("1 mes");
    expect(text).toMatch(/cuota inicial de USD\s280,50 que baja hasta USD\s211,20/);
  });
});

describe("investmentShareText", () => {
  it("incluye monto, días, tasa y total", () => {
    const text = investmentShareText({
      capital: 10_000,
      days: 181,
      rate: 6.25,
      total: 10_309.93,
      url,
    });
    expect(text).toMatch(/USD\s10\.000,00 a 181 días/);
    expect(text).toMatch(/6,25\s?%/);
    expect(text).toMatch(/USD\s10\.309,93/);
    expect(text).toContain("referencial");
  });
});

it("shareTitle por pestaña", () => {
  expect(shareTitle("credito")).toContain("crédito");
  expect(shareTitle("inversion")).toContain("inversión");
});
