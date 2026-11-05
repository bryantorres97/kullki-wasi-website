import { z } from "zod";

/**
 * Bloques de construcción de los esquemas de Strapi.
 *
 * Filosofía: el esquema describe la forma REAL, que es más laxa que la del panel. Todo
 * campo escalar, media, relación o componente es `nullish` aunque en Strapi sea
 * `required`: los borradores, las entradas antiguas y los componentes recién añadidos
 * llegan sin él. Lo único obligatorio es lo que identifica la entrada (`id`,
 * `documentId`) y lo que hace que un objeto sea ese objeto (la `url` de un media).
 *
 * Los objetos son `looseObject` (antes `passthrough`): añadir un campo en Strapi no debe
 * romper el sitio. El contrato se rompe solo cuando cambia el TIPO de algo que ya existe,
 * y ese es exactamente el caso que tiene que fallar en voz alta.
 */

/** Atajo: campo que puede faltar o venir `null`. */
export const opt = <T extends z.ZodType>(schema: T) => schema.nullish();

export const str = opt(z.string());
export const int = opt(z.number().int());
export const float = opt(z.number());
export const bool = opt(z.boolean());
/** Strapi devuelve `richtext` como Markdown. */
export const markdown = str;
/** `date` (`YYYY-MM-DD`) o `datetime` (ISO). Se deja como texto; el mapper decide. */
export const date = str;

/**
 * `decimal` de Strapi. Con Postgres el driver puede devolverlo como texto ("300.00")
 * según la versión de `pg`; hoy llega numérico. Se aceptan ambos para no depender de eso.
 */
export const decimal = opt(
  z.union([
    z.number(),
    z
      .string()
      .trim()
      .regex(/^-?\d+(\.\d+)?$/)
      .transform(Number),
  ]),
);

/** Campo `json` de Strapi: forma libre, la interpreta el mapper con tolerancia. */
export const json = z.unknown().optional();

/** Lista repetible: `null` o ausente cuando no se pobló o está vacía. */
export const list = <T extends z.ZodType>(item: T) => opt(z.array(item));

/** Campos que todo content type devuelve. */
export const entry = {
  id: z.number(),
  documentId: z.string(),
};

/** Campos de un componente (solo `id`, opcional para no depender de él). */
export const component = { id: opt(z.number()) };

export const strapiMedia = z.looseObject({
  url: z.string(),
  alternativeText: str,
  caption: str,
  width: int,
  height: int,
  mime: str,
  ext: str,
  /** En KB. Solo llega si se pide (`ATTACHMENT`). */
  size: z.number().nullish(),
});

export const strapiLink = z.looseObject({
  ...component,
  label: str,
  href: str,
  isExternal: bool,
  variant: opt(z.enum(["primary", "accent", "outline", "link"])),
});

export const strapiListItem = z.looseObject({ ...component, text: str });

export const strapiSeo = z.looseObject({
  ...component,
  metaTitle: str,
  metaDescription: str,
  shareImage: opt(strapiMedia),
});

export const strapiPageHeader = z.looseObject({
  ...component,
  eyebrow: str,
  title: str,
  intro: str,
  poster: opt(strapiMedia),
  links: list(strapiLink),
});

export const strapiFeature = z.looseObject({
  ...component,
  title: str,
  description: str,
  icon: str,
  media: opt(strapiMedia),
});

export const strapiStat = z.looseObject({
  ...component,
  label: str,
  value: str,
  icon: str,
  source: str,
});

export const strapiFaqItem = z.looseObject({ ...component, question: str, answer: markdown });

/** `shared.attachment` (se llama así porque `document` es un nombre reservado en Strapi). */
export const strapiAttachment = z.looseObject({
  ...component,
  title: str,
  date,
  file: opt(strapiMedia),
  externalUrl: str,
});

export const strapiCtaBand = z.looseObject({
  ...component,
  title: str,
  text: str,
  links: list(strapiLink),
  tone: opt(z.enum(["green", "dark", "yellow"])),
});

export const strapiVideo = z.looseObject({
  ...component,
  title: str,
  youtubeId: str,
  poster: opt(strapiMedia),
});

/** `meta.pagination` de las colecciones. */
export const strapiPagination = z.looseObject({
  page: z.number(),
  pageSize: z.number(),
  pageCount: z.number(),
  total: z.number(),
});

export const collectionMeta = z.looseObject({ pagination: opt(strapiPagination) });

export type StrapiMedia = z.infer<typeof strapiMedia>;
export type StrapiLink = z.infer<typeof strapiLink>;
export type StrapiListItem = z.infer<typeof strapiListItem>;
export type StrapiSeo = z.infer<typeof strapiSeo>;
export type StrapiPageHeader = z.infer<typeof strapiPageHeader>;
export type StrapiFeature = z.infer<typeof strapiFeature>;
export type StrapiStat = z.infer<typeof strapiStat>;
export type StrapiFaqItem = z.infer<typeof strapiFaqItem>;
export type StrapiAttachment = z.infer<typeof strapiAttachment>;
export type StrapiCtaBand = z.infer<typeof strapiCtaBand>;
export type StrapiVideo = z.infer<typeof strapiVideo>;
export type StrapiPagination = z.infer<typeof strapiPagination>;
