import { slugify } from "@/lib/utils/slugify";

/** Texto sin la sintaxis Markdown habitual del CMS: enlaces, énfasis, listas y títulos. */
export const plainText = (markdown: string) =>
  markdown
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\s{0,3}(?:#{1,6}|[-*+]|>)\s+/gm, "")
    .replace(/(\*\*|__|\*|`)/g, "")
    .replace(/\s+/g, " ")
    .trim();

export interface Heading {
  id: string;
  title: string;
  /** Línea en el Markdown (desde 1): identifica el título aunque se repita. */
  line: number;
}

/** Títulos de nivel 2 (`## …`) con un ancla única, para el índice de un documento largo. */
export function headings(markdown: string): Heading[] {
  const seen = new Map<string, number>();
  const out: Heading[] = [];
  markdown.split(/\r?\n/).forEach((text, i) => {
    const match = /^ {0,3}##\s+(.+?)\s*#*\s*$/.exec(text);
    if (!match) return;
    const title = plainText(match[1]!);
    const base = slugify(title) || "seccion";
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    out.push({ id: n === 1 ? base : `${base}-${n}`, title, line: i + 1 });
  });
  return out;
}
