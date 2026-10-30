import { env } from "@/config/env";
import type { Image } from "@/types/domain/shared";

/**
 * Media de Strapi → valores listos para `next/image`.
 *
 * Vivía en `services/home.service.ts`, desde donde la importaban los mappers: una utilidad
 * genérica de URLs colgando del servicio de la portada invertía la dirección de las capas
 * y hacía imposible tocar ese servicio sin arrastrar medio proyecto.
 */

/**
 * Campos de media que pide cada `populate`. `width`/`height` van siempre: sin ellos
 * `next/image` no puede reservar el hueco y la página salta al cargar.
 */
export const mediaFields = ["url", "alternativeText", "width", "height", "mime", "ext", "caption"];

/** Forma mínima de un media de Strapi que entienden estas funciones. */
export interface MediaLike {
  url: string;
  alternativeText?: string | null;
  width?: number | null;
  height?: number | null;
  mime?: string | null;
}

/**
 * Convierte una ruta de media de Strapi en una URL absoluta. S3 ya la devuelve absoluta;
 * el provider local devuelve `/uploads/…`.
 *
 * `startsWith` y no `includes`: con `includes`, una ruta relativa que llevara `http://`
 * dentro de un parámetro —`/uploads/redirect?to=http://…`— se tomaba por absoluta y se
 * servía sin el host del CMS.
 */
export const toAbsoluteMediaUrl = (url: string): string => {
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${env.strapiUrl}${url.startsWith("/") ? "" : "/"}${url}`;
};

/** URL absoluta de un media, o `undefined` si el campo llegó vacío. */
export function mediaUrl(media: MediaLike | null | undefined): string | undefined {
  const url = media?.url?.trim();
  return url ? toAbsoluteMediaUrl(url) : undefined;
}

const positive = (n: number | null | undefined): number | undefined =>
  typeof n === "number" && Number.isFinite(n) && n > 0 ? n : undefined;

/**
 * Media → `Image` de dominio. El `alt` del panel manda; si el editor lo dejó vacío se usa
 * `fallbackAlt` (normalmente el título de la entrada), y si tampoco hay, `""`: una imagen
 * sin texto alternativo útil es decorativa, y `alt=""` es la forma correcta de decirlo.
 */
export function toImage(media: MediaLike | null | undefined, fallbackAlt = ""): Image | undefined {
  const src = mediaUrl(media);
  if (!media || !src) return undefined;
  return {
    src,
    alt: media.alternativeText?.trim() || fallbackAlt,
    width: positive(media.width),
    height: positive(media.height),
    mime: media.mime ?? undefined,
  };
}

/** Lista de media → imágenes, descartando las vacías. */
export function toImages(
  media: readonly MediaLike[] | null | undefined,
  fallbackAlt = "",
): Image[] {
  return (media ?? []).flatMap((m) => toImage(m, fallbackAlt) ?? []);
}
