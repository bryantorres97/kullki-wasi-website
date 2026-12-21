import { isRemovedPath } from "@/config/routes";
import { optionalText, text } from "@/lib/strapi/nullable";
import { mediaUrl, toImage } from "@/lib/strapi/media";
import type {
  StrapiAttachment,
  StrapiCtaBand,
  StrapiFaqItem,
  StrapiFeature,
  StrapiLink,
  StrapiPageHeader,
  StrapiPagination,
  StrapiSeo,
  StrapiStat,
  StrapiVideo,
} from "@/lib/strapi/schemas/primitives";
import type {
  CtaBand,
  Document,
  FaqItem,
  Feature,
  Link,
  PageHeader,
  Pagination,
  Seo,
  Stat,
  Video,
} from "@/types/domain/shared";

/**
 * Mappers de los componentes `shared.*`. Ninguno lanza.
 *
 * Los de un elemento que no tiene sentido sin su campo principal (un enlace sin `href`,
 * una pregunta sin respuesta) devuelven `null`, y las listas los descartan con `compact`.
 * Mostrar un botón que no lleva a ninguna parte es peor que no mostrarlo.
 */

type Nullish<T> = T | null | undefined;

/** Mapea una lista descartando los elementos que el mapper rechaza. */
export function compact<R, D>(
  items: Nullish<readonly Nullish<R>[]>,
  map: (raw: R) => D | null,
): D[] {
  const out: D[] = [];
  for (const item of items ?? []) {
    if (item == null) continue;
    const mapped = map(item);
    if (mapped !== null) out.push(mapped);
  }
  return out;
}

/** Destino de un enlace del CMS, o `undefined` si falta o apunta a una sección retirada. */
export function liveHref(raw: Nullish<string>): string | undefined {
  const href = optionalText(raw)?.trim();
  return href && !isRemovedPath(href) ? href : undefined;
}

const ABSOLUTE = /^(https?:)?\/\//i;

export function mapLink(raw: Nullish<StrapiLink>): Link | null {
  const label = optionalText(raw?.label);
  const href = liveHref(raw?.href);
  if (!raw || !label || !href) return null;
  return {
    label,
    href,
    // El check del panel se olvida; una URL absoluta es externa la marquen o no.
    external: raw.isExternal === true || ABSOLUTE.test(href),
    variant: raw.variant ?? "primary",
  };
}

export const mapLinks = (raw: Nullish<readonly Nullish<StrapiLink>[]>): Link[] =>
  compact(raw, mapLink);

export function mapSeo(raw: Nullish<StrapiSeo>): Seo {
  return {
    title: optionalText(raw?.metaTitle),
    description: optionalText(raw?.metaDescription),
    image: toImage(raw?.shareImage),
  };
}

export function mapPageHeader(raw: Nullish<StrapiPageHeader>, fallbackTitle: string): PageHeader {
  const title = text(raw?.title, fallbackTitle);
  return {
    eyebrow: optionalText(raw?.eyebrow),
    title,
    intro: optionalText(raw?.intro),
    poster: toImage(raw?.poster, title),
    links: mapLinks(raw?.links),
  };
}

export function mapFeature(raw: Nullish<StrapiFeature>): Feature | null {
  const title = optionalText(raw?.title);
  if (!raw || !title) return null;
  return {
    title,
    description: optionalText(raw.description),
    icon: optionalText(raw.icon),
    image: toImage(raw.media, title),
  };
}

export const mapFeatures = (raw: Nullish<readonly Nullish<StrapiFeature>[]>): Feature[] =>
  compact(raw, mapFeature);

export function mapStat(raw: Nullish<StrapiStat>): Stat | null {
  const label = optionalText(raw?.label);
  const value = optionalText(raw?.value);
  if (!raw || !label || !value) return null;
  return { label, value, icon: optionalText(raw.icon), source: optionalText(raw.source) };
}

export function mapFaqItem(raw: Nullish<StrapiFaqItem>): FaqItem | null {
  const question = optionalText(raw?.question);
  const answer = optionalText(raw?.answer);
  if (!question || !answer) return null;
  return { question, answer };
}

export const mapFaq = (raw: Nullish<readonly Nullish<StrapiFaqItem>[]>): FaqItem[] =>
  compact(raw, mapFaqItem);

/** Un adjunto sin archivo ni URL externa no es descargable: se descarta. */
/**
 * `fallbackTitle`: el título del adjunto es opcional cuando su contenedor ya lo nombra
 * («Enero 2026» con un único PDF no obliga a escribir «Enero 2026» dos veces).
 */
export function mapAttachment(
  raw: Nullish<StrapiAttachment>,
  fallbackTitle?: string,
): Document | null {
  const title = optionalText(raw?.title) ?? fallbackTitle;
  if (!raw || !title) return null;
  const href = mediaUrl(raw.file);
  if (href) {
    const ext = optionalText(raw.file?.ext)?.replace(/^\./, "").toLowerCase();
    return {
      title,
      date: optionalText(raw.date),
      href,
      ext,
      size: raw.file?.size ?? undefined,
      external: false,
    };
  }
  const externalUrl = optionalText(raw.externalUrl);
  if (!externalUrl) return null;
  return { title, date: optionalText(raw.date), href: externalUrl, external: true };
}

export const mapAttachments = (
  raw: Nullish<readonly Nullish<StrapiAttachment>[]>,
  fallbackTitle?: string,
): Document[] => compact(raw, (item) => mapAttachment(item, fallbackTitle));

export function mapCtaBand(raw: Nullish<StrapiCtaBand>): CtaBand | undefined {
  const title = optionalText(raw?.title);
  if (!raw || !title) return undefined;
  return {
    title,
    text: optionalText(raw.text),
    links: mapLinks(raw.links),
    tone: raw.tone ?? "green",
  };
}

/**
 * Acepta el id (`dQw4w9WgXcQ`) o una URL de YouTube pegada entera, que es lo que hará
 * cualquier editor por mucho que el campo se llame `youtubeId`.
 */
export function youtubeIdFrom(value: Nullish<string>): string | undefined {
  const raw = optionalText(value)?.trim();
  if (!raw) return undefined;
  if (/^[\w-]{11}$/.test(raw)) return raw;
  const match = /(?:youtu\.be\/|[?&]v=|\/embed\/|\/shorts\/|\/live\/)([\w-]{11})/.exec(raw);
  return match?.[1];
}

export function mapVideo(raw: Nullish<StrapiVideo>): Video | undefined {
  const youtubeId = youtubeIdFrom(raw?.youtubeId);
  if (!raw || !youtubeId) return undefined;
  const title = optionalText(raw.title);
  return { title, youtubeId, poster: toImage(raw.poster, title ?? "") };
}

export function mapPagination(raw: Nullish<StrapiPagination>, fallbackSize: number): Pagination {
  return raw
    ? { page: raw.page, pageSize: raw.pageSize, pageCount: raw.pageCount, total: raw.total }
    : { page: 1, pageSize: fallbackSize, pageCount: 1, total: 0 };
}
