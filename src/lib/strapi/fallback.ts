/**
 * Ejecuta un loader del CMS y, si falla, registra el motivo y devuelve el valor de reserva.
 *
 * Para el chasis y las secciones opcionales de una página: que el CMS no responda no debe
 * tumbar el header ni dejar la portada en blanco. Las páginas cuyo contenido ES el CMS
 * (una ficha de producto) no lo usan: ahí el error lo maneja `error.tsx`.
 */
export async function withFallback<T>(
  load: () => Promise<T>,
  fallback: T,
  what: string,
): Promise<T> {
  try {
    return await load();
  } catch (error) {
    console.error(`[cms] ${what} no disponible; se usa el valor de reserva.`, error);
    return fallback;
  }
}
