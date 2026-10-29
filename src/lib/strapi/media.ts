import { env } from "@/config/env";

/**
 * Convierte una ruta de media de Strapi en una URL absoluta.
 *
 * Vivía en `services/home.service.ts`, desde donde la importaban los mappers: una utilidad
 * genérica de URLs colgando del servicio de la portada invertía la dirección de las capas
 * y hacía imposible tocar ese servicio sin arrastrar medio proyecto.
 *
 * `startsWith` y no `includes`: con `includes`, una ruta relativa que llevara `http://`
 * dentro de un parámetro —`/uploads/redirect?to=http://…`— se tomaba por absoluta y se
 * servía sin el host del CMS.
 */
export const toAbsoluteMediaUrl = (url: string): string => {
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  return `${env.strapiUrl}${url}`;
};
