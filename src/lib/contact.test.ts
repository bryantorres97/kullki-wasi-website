import { describe, expect, it } from "vitest";
import { contactRequest, linkifyContact } from "./contact";
import { isLegalDraft } from "./legal";
import { headings, plainText } from "./markdown";

const products = [{ slug: "consumo", name: "Credi Consumo" }];
const request = (query: string) => contactRequest(new URLSearchParams(query), products);

describe("contactRequest", () => {
  it("resume lo que viene del simulador de crédito", () => {
    expect(request("producto=consumo&monto=5000&plazo=24")).toMatch(
      /^Credi Consumo · .*5\.000.* · 24 meses$/,
    );
  });

  it("el simulador de inversión envía días", () => {
    expect(request("producto=inversion&monto=10000&dias=181")).toMatch(
      /^Inversión a plazo fijo · .*10\.000.* · 181 días$/,
    );
  });

  it("solo el producto, si no hay cifras o no tienen sentido", () => {
    expect(request("producto=consumo")).toBe("Credi Consumo");
    expect(request("producto=consumo&monto=-5&plazo=abc&dias=1e99")).toBe("Credi Consumo");
  });

  it("no repite un producto desconocido escrito en la URL", () => {
    expect(request("producto=llama-al-099&monto=5000")).toBeUndefined();
    expect(request("")).toBeUndefined();
  });
});

describe("linkifyContact", () => {
  it("enlaza teléfonos y correos, y conserva el resto del texto", () => {
    expect(linkifyContact("Llámanos: (03) 3731100.")).toEqual([
      { text: "Llámanos: " },
      { text: "(03) 3731100", href: "tel:+59333731100" },
      { text: "." },
    ]);
    expect(linkifyContact("099 913 2123")[0]!.href).toBe("tel:+593999132123");
    expect(linkifyContact("info@kullkiwasi.com.ec")).toEqual([
      { text: "info@kullkiwasi.com.ec", href: "mailto:info@kullkiwasi.com.ec" },
    ]);
  });

  it("no confunde las opciones de un menú con teléfonos", () => {
    const text = "1: Información · 2: Consulta · 24 horas, 365 días";
    expect(linkifyContact(text)).toEqual([{ text }]);
  });
});

describe("documentos legales", () => {
  it("un texto vacío o provisional no se publica", () => {
    expect(isLegalDraft("")).toBe(true);
    expect(isLegalDraft("**TODO-CONTENIDO:** pendiente")).toBe(true);
    expect(isLegalDraft("## Objeto\n\nTexto.")).toBe(false);
  });

  it("el índice da un ancla única a cada título de nivel 2", () => {
    const source = "Intro\n\n## **Tus** datos\n\n### No va\n\n## Tus datos\n";
    expect(headings(source)).toEqual([
      { id: "tus-datos", title: "Tus datos", line: 3 },
      { id: "tus-datos-2", title: "Tus datos", line: 7 },
    ]);
  });

  it("plainText quita la sintaxis Markdown", () => {
    expect(plainText("Visita [tu agencia](/agencias) con:\n\n- **Cédula**\n- Planilla")).toBe(
      "Visita tu agencia con: Cédula Planilla",
    );
  });
});
