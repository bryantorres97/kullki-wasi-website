import { investmentDayBandLabel, type InvestmentBands } from "@/lib/finance/rates-config";
import { formatPercent, formatRate, formatUsd } from "@/lib/format";
import type { Product, ProductAudience, ProductKind } from "@/types/domain/product";

/**
 * Lógica pura del catálogo de productos: filtros, cifras derivadas y enlaces. Las páginas
 * solo pintan lo que sale de aquí, y aquí no hay ninguna cifra escrita a mano.
 */

// ───────────────────────────── Filtro por audiencia ─────────────────────────────

export type AudienceFilter = "todos" | "personas" | "ninos" | "negocios";

export const AUDIENCE_FILTERS: readonly { key: AudienceFilter; label: string }[] = [
  { key: "todos", label: "Todos" },
  { key: "personas", label: "Personas" },
  { key: "ninos", label: "Niños y jóvenes" },
  { key: "negocios", label: "Negocios" },
];

/** `?para=` de la URL → filtro. Cualquier valor desconocido equivale a «todos». */
export function parseAudience(value: string | null | undefined): AudienceFilter {
  return AUDIENCE_FILTERS.some((f) => f.key === value) ? (value as AudienceFilter) : "todos";
}

const AUDIENCE_OF: Record<Exclude<AudienceFilter, "todos">, ProductAudience> = {
  personas: "personas",
  ninos: "ninos",
  negocios: "empresas",
};

/** Un producto para «todos» aparece en cualquier filtro. */
export function matchesAudience(audience: ProductAudience, filter: AudienceFilter): boolean {
  return filter === "todos" || audience === "todos" || audience === AUDIENCE_OF[filter];
}

export const audienceHref = (filter: AudienceFilter) =>
  filter === "todos" ? "/productos" : `/productos?para=${filter}`;

// ───────────────────────────── Cifras ─────────────────────────────

export interface Figure {
  value: string;
  suffix?: string;
  label: string;
}

/** Cifra del sello de un producto: la del editor (`figure`) o, en créditos, su tasa. */
/**
 * Nombre de la transición que lleva el título de una tarjeta de producto al H1 de su ficha.
 * Sale de la URL, única entre categorías, y solo usa caracteres válidos en un `<custom-ident>`.
 */
export const productTitleTransition = (href: string) =>
  `product-title${href.replace(/[^a-z0-9]+/gi, "-")}`;

export function productFigure(product: Product): Figure | undefined {
  if (product.figure) {
    const match = /^\s*([\d.,]+)\s*(%|USD)?\s*$/.exec(product.figure);
    return {
      value: match ? match[1]! : product.figure,
      suffix: match?.[2],
      label: product.figureLabel ?? (product.kind === "credit" ? "Tasa nominal anual" : ""),
    };
  }
  if (product.creditTerms) {
    return {
      value: formatRate(product.creditTerms.annualRate),
      suffix: "%",
      label: "Tasa nominal anual",
    };
  }
  if (product.savingsTerms?.annualRate !== undefined) {
    return {
      value: formatRate(product.savingsTerms.annualRate),
      suffix: "%",
      label: "Tasa de interés anual",
    };
  }
  return undefined;
}

export interface CreditSummary {
  minRate: number;
  maxAmount: number;
  maxTermMonths: number;
}

/** Cabecera de `/productos/creditos`: tasa desde, monto hasta y plazo hasta. */
export function creditSummary(products: readonly Product[]): CreditSummary | undefined {
  const terms = products.flatMap((p) => (p.creditTerms ? [p.creditTerms] : []));
  if (terms.length === 0) return undefined;
  return {
    minRate: Math.min(...terms.map((t) => t.annualRate)),
    maxAmount: Math.max(...terms.map((t) => t.maxAmount)),
    maxTermMonths: Math.max(...terms.map((t) => t.maxTermMonths)),
  };
}

export interface KeyFact {
  label: string;
  value: string;
}

/**
 * Condiciones resumidas de un producto, solo las que el CMS publica. En ahorros, un costo de
 * mantenimiento 0 SÍ se muestra («USD 0,00» es información útil para el socio).
 */
export function keyFacts(product: Product): KeyFact[] {
  const facts: KeyFact[] = [...product.facts];
  const c = product.creditTerms;
  if (c) {
    facts.push({ label: "Tasa nominal anual", value: formatPercent(c.annualRate) });
    facts.push({ label: "Monto", value: `${formatUsd(c.minAmount)} – ${formatUsd(c.maxAmount)}` });
    facts.push({
      label: "Plazo",
      value:
        c.minTermMonths === c.maxTermMonths
          ? `${c.maxTermMonths} meses`
          : `${c.minTermMonths} a ${c.maxTermMonths} meses`,
    });
    if (c.guarantee) facts.push({ label: "Garantía", value: c.guarantee });
  }
  const s = product.savingsTerms;
  if (s) {
    if (s.openingAmount !== undefined)
      facts.push({ label: "Apertura desde", value: formatUsd(s.openingAmount, true) });
    if (s.maintenanceFee !== undefined)
      facts.push({ label: "Costo de mantenimiento", value: formatUsd(s.maintenanceFee, true) });
    if (s.annualRate !== undefined)
      facts.push({ label: "Tasa de interés anual", value: formatPercent(s.annualRate) });
    if (s.minBalance !== undefined)
      facts.push({ label: "Saldo mínimo", value: formatUsd(s.minBalance, true) });
    if (s.withdrawalsPerMonth !== undefined)
      facts.push({ label: "Retiros al mes", value: String(s.withdrawalsPerMonth) });
  }
  return facts;
}

/** Fecha de vigencia de las condiciones mostradas, si el CMS la publica. */
export const termsEffectiveFrom = (product: Product) =>
  product.creditTerms?.effectiveFrom ?? product.savingsTerms?.effectiveFrom;

// ───────────────────────────── Acciones ─────────────────────────────

export interface ProductAction {
  label: string;
  href: string;
}

/** Acción principal de la ficha según el tipo de producto. */
export function primaryAction(product: Product): ProductAction {
  if (product.kind === "credit" && product.simulable)
    return { label: "Simular mi crédito", href: simulatorHref({ producto: product.slug }) };
  if (product.kind === "investment")
    return { label: "Simular mi inversión", href: simulatorHref({ tab: "inversion" }) };
  if (product.kind === "savings")
    return { label: "Abrir esta cuenta", href: `/contacto?producto=${product.slug}` };
  return { label: "Solicitar información", href: `/contacto?producto=${product.slug}` };
}

/** `/simuladores` con parámetros en el orden que espera la página de simuladores (fase 7). */
export function simulatorHref(params: Record<string, string | number>): string {
  const query = new URLSearchParams(
    Object.entries(params).map(([k, v]) => [k, String(v)]),
  ).toString();
  return query ? `/simuladores?${query}` : "/simuladores";
}

/** Otros productos de la misma familia: primero los destacados, luego por orden del CMS. */
export function relatedProducts(all: readonly Product[], product: Product, limit = 3): Product[] {
  return all
    .filter((p) => p.kind === product.kind && p.slug !== product.slug)
    .sort((a, b) => Number(b.featured) - Number(a.featured))
    .slice(0, limit);
}

export const KIND_LABEL: Record<ProductKind, { plural: string; path: string }> = {
  savings: { plural: "Ahorros", path: "/productos/ahorros" },
  credit: { plural: "Créditos", path: "/productos/creditos" },
  investment: { plural: "Inversiones", path: "/productos/inversiones" },
};

// ───────────────────────────── Matriz de inversión ─────────────────────────────

/** «USD 3.001 – 10.000» o «USD 100.001 en adelante». */
export function capitalBandLabel(bands: InvestmentBands, index: number): string {
  const from = bands.capitalFrom[index];
  const next = bands.capitalFrom[index + 1];
  if (from === undefined) return "";
  return next === undefined
    ? `${formatUsd(from)} en adelante`
    : `${formatUsd(from)} – ${formatUsd(Math.ceil(next) - 1).replace("USD ", "")}`;
}

export interface MatrixCell {
  rate: number;
  capital: number;
  days: number;
  /** «USD 10.001 – 20.000 · 91 – 120 días · 6,00 %». */
  description: string;
  href: string;
}

/**
 * Celda de la matriz con el enlace al simulador en su cota inferior (el primer monto y
 * plazo que la banda cubre). Si la matriz está incompleta, `undefined`.
 */
export function matrixCell(
  bands: InvestmentBands,
  row: number,
  col: number,
): MatrixCell | undefined {
  const rate = bands.rateMatrix[row]?.[col];
  const capital = bands.capitalFrom[row];
  const days = bands.daysFrom[col];
  if (rate === undefined || capital === undefined || days === undefined) return undefined;
  return {
    rate,
    capital,
    days,
    description: `${capitalBandLabel(bands, row)} · ${investmentDayBandLabel(bands, col)} · ${formatPercent(rate)}`,
    href: simulatorHref({ tab: "inversion", monto: Math.ceil(capital), dias: days }),
  };
}

// ───────────────────────────── Servicios ─────────────────────────────

export type ServiceKind = "remittances" | "payments" | "app" | "generic";

/** Qué diseño corresponde a cada servicio, por palabras de su slug. */
export function serviceKind(slug: string): ServiceKind {
  if (/giro|remesa/.test(slug)) return "remittances";
  if (/app|movil|banca/.test(slug)) return "app";
  if (/pago|recarga|recaud/.test(slug)) return "payments";
  return "generic";
}

/**
 * Si la descripción de un servicio es (casi) solo una lista de viñetas, la devuelve como
 * lista para pintarla como rejilla de categorías; el párrafo final («**Aliado:** …») queda
 * como `rest`. Si no hay viñetas, `undefined` y se pinta como Markdown.
 */
export function splitBulletList(
  markdown: string | undefined,
): { lead?: string; items: string[]; rest?: string } | undefined {
  if (!markdown) return undefined;
  const lines = markdown.split(/\r?\n/);
  const first = lines.findIndex((l) => /^\s*[-*]\s+/.test(l));
  if (first === -1) return undefined;
  let last = first;
  while (last + 1 < lines.length && /^\s*[-*]\s+/.test(lines[last + 1]!)) last++;
  const items = lines.slice(first, last + 1).map((l) => l.replace(/^\s*[-*]\s+/, "").trim());
  const lead = lines.slice(0, first).join("\n").trim() || undefined;
  const rest =
    lines
      .slice(last + 1)
      .join("\n")
      .trim() || undefined;
  return { lead, items, rest };
}
