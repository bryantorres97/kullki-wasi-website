/** Punto en píxeles de pantalla, como lo devuelve `map.project` de Leaflet. */
export interface ScreenPoint {
  x: number;
  y: number;
}

/**
 * Agrupa puntos que en pantalla quedan a menos de `radius` píxeles del primero de un grupo.
 * Voraz y en el orden recibido: con las ~25 agencias basta y el resultado es estable entre
 * renders (el mismo orden da los mismos grupos).
 */
export function clusterPoints<T>(
  items: readonly T[],
  project: (item: T) => ScreenPoint,
  radius: number,
): T[][] {
  const groups: { anchor: ScreenPoint; members: T[] }[] = [];
  for (const item of items) {
    const point = project(item);
    const group = groups.find(
      ({ anchor }) => Math.hypot(anchor.x - point.x, anchor.y - point.y) < radius,
    );
    if (group) group.members.push(item);
    else groups.push({ anchor: point, members: [item] });
  }
  return groups.map((group) => group.members);
}
