import { formatMonths, formatUsd } from "@/lib/format";

/**
 * Lógica pura de `/contacto`: qué consulta trae la URL y qué partes de un canal del CMS se
 * pueden pulsar (teléfonos y correos).
 */

/** Valor de «Sin preferencia» en el selector de agencia: Radix no admite un valor vacío. */
export const NO_AGENCY = "ninguna";

/** `?producto=` del simulador de inversión, que no corresponde a un producto concreto. */
export const INVESTMENT_REQUEST = "inversion";

type Search = { get(name: string): string | null };

/** Entero positivo de la URL, o `undefined` si falta, no es un número o es absurdo. */
function positive(search: Search, key: string, max: number): number | undefined {
  const n = Number(search.get(key));
  return Number.isFinite(n) && n >= 1 && n <= max ? Math.round(n) : undefined;
}

/**
 * «Credi Consumo · USD 5.000 · 24 meses» a partir de `?producto&monto&plazo&dias`. Sin un
 * producto conocido no hay consulta: la URL la puede escribir cualquiera y no se repite.
 */
export function contactRequest(
  search: Search,
  products: readonly { slug: string; name: string }[],
): string | undefined {
  const slug = search.get("producto");
  const name =
    products.find((p) => p.slug === slug)?.name ??
    (slug === INVESTMENT_REQUEST ? "Inversión a plazo fijo" : undefined);
  if (!name) return undefined;

  const amount = positive(search, "monto", 10_000_000);
  const months = positive(search, "plazo", 600);
  const days = positive(search, "dias", 3_650);
  return [
    name,
    amount && formatUsd(amount),
    months && formatMonths(months),
    days && `${days} ${days === 1 ? "día" : "días"}`,
  ]
    .filter(Boolean)
    .join(" · ");
}

export interface TextPart {
  text: string;
  href?: string;
}

/** Correo, fijo con código de área —«(03) 373 1100»— o celular —«099 913 2123»—. */
const LINKABLE =
  /[\w.+-]+@[\w-]+(?:\.[\w-]+)+|\(0[2-7]\)\s?\d{3}[\s-]?\d{4}|\b09\d[\s-]?\d{3}[\s-]?\d{4}\b/g;

/** Separa un texto en partes y da `mailto:`/`tel:` a los correos y teléfonos ecuatorianos. */
export function linkifyContact(text: string): TextPart[] {
  const parts: TextPart[] = [];
  let last = 0;
  for (const match of text.matchAll(LINKABLE)) {
    const value = match[0];
    if (match.index > last) parts.push({ text: text.slice(last, match.index) });
    parts.push({
      text: value,
      href: value.includes("@")
        ? `mailto:${value}`
        : `tel:+593${value.replace(/\D/g, "").replace(/^0/, "")}`,
    });
    last = match.index + value.length;
  }
  if (last < text.length) parts.push({ text: text.slice(last) });
  return parts;
}
