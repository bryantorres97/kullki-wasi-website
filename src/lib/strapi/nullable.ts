/**
 * Helpers para leer campos que Strapi puede devolver vacíos.
 *
 * Existen para que los mappers puedan escribirse en una línea sin perder la guarda: la
 * alternativa era un `??` disperso por cada campo, que es justo lo que se olvidaba poner y
 * dejaba que un campo vacío en el panel tumbara la página.
 */

/** Texto del CMS que puede venir nulo o en blanco. */
export const text = (value: string | null | undefined, fallback = ""): string =>
  value != null && value.trim() !== "" ? value : fallback;

/** Texto que, si falta, no debe renderizarse en absoluto. */
export const optionalText = (value: string | null | undefined): string | undefined =>
  value != null && value.trim() !== "" ? value : undefined;

/** Colección que puede llegar sin poblar. */
export const list = <T>(value: T[] | null | undefined): T[] => value ?? [];

/** Número del CMS que puede venir nulo. */
export const num = (value: number | null | undefined, fallback: number): number =>
  typeof value === "number" && Number.isFinite(value) ? value : fallback;

/** Coordenada geográfica que Strapi entrega como texto. */
export const coord = (value: string | null | undefined): number | undefined => {
  if (value == null) return undefined;
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : undefined;
};
