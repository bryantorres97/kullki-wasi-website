import type { NewsCategory } from "@/types/domain/news";

/**
 * Filtro y paginación del listado de noticias (`/noticias?categoria=evento&pagina=2`).
 * Funciones puras: las usan la página y los tests.
 */

export const NEWS_FILTERS: readonly { value: NewsCategory | null; label: string }[] = [
  { value: null, label: "Todas" },
  { value: "noticia", label: "Noticias" },
  { value: "comunicado", label: "Comunicados" },
  { value: "campana", label: "Campañas" },
  { value: "evento", label: "Eventos" },
];

const CATEGORIES = new Set(NEWS_FILTERS.flatMap((f) => (f.value ? [f.value] : [])));

type Search = Record<string, string | string[] | undefined>;
const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

export function parseNewsSearch(search: Search): { category?: NewsCategory; page: number } {
  const raw = first(search.categoria);
  const category = raw && CATEGORIES.has(raw as NewsCategory) ? (raw as NewsCategory) : undefined;
  const n = Number(first(search.pagina));
  return { category, page: Number.isInteger(n) && n > 1 ? n : 1 };
}

/** Enlace a un estado del listado; omite los valores por defecto para URLs limpias. */
export function newsListHref({
  category,
  page = 1,
}: {
  category?: NewsCategory | null;
  page?: number;
}) {
  const params = new URLSearchParams();
  if (category) params.set("categoria", category);
  if (page > 1) params.set("pagina", String(page));
  const query = params.toString();
  return query ? `/noticias?${query}` : "/noticias";
}

/**
 * Páginas a mostrar en la paginación: siempre la primera, la última y las vecinas de la
 * actual; los saltos se marcan con `null` («1 … 4 5 6 … 12»).
 */
export function pageWindow(current: number, total: number): (number | null)[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1);
  const pages = new Set([1, total, current - 1, current, current + 1]);
  const sorted = [...pages].filter((p) => p >= 1 && p <= total).sort((a, b) => a - b);
  const out: (number | null)[] = [];
  sorted.forEach((p, i) => {
    if (i > 0 && p - sorted[i - 1]! > 1) out.push(null);
    out.push(p);
  });
  return out;
}
