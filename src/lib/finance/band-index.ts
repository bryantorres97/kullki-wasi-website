/**
 * Índice de la última banda cuya cota inferior es <= `value`; -1 si `value` cae por
 * debajo de la primera cota.
 *
 * `from` debe estar ordenado ascendente. Al trabajar solo con cotas inferiores, las
 * bandas cubren la recta completa desde `from[0]` y **no puede haber huecos** — que era
 * el bug de `obtenerIndiceCapital`, donde `<= 3000` seguido de `>= 3001` rechazaba
 * $3.000,50 como "fuera de rango".
 */
export function bandIndex(from: readonly number[], value: number): number {
  if (!Number.isFinite(value)) return -1;

  let found = -1;
  for (const [i, bound] of from.entries()) {
    if (value >= bound) found = i;
    else break;
  }
  return found;
}
