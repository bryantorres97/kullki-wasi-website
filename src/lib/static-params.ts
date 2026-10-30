/**
 * `generateStaticParams` con Cache Components debe devolver al menos un parámetro: una lista
 * vacía rompe el build (`empty-generate-static-params`). Una colección recién vaciada en el
 * CMS no puede tumbar el despliegue, así que se devuelve un marcador que la página resuelve
 * con `notFound()` (el service no encuentra ese slug).
 */
export const PLACEHOLDER_PARAM = "__vacio__";

export function paramsFrom<K extends string>(
  key: K,
  values: readonly string[],
): Record<K, string>[] {
  const list = values.length ? values : [PLACEHOLDER_PARAM];
  return list.map((value) => ({ [key]: value }) as Record<K, string>);
}
