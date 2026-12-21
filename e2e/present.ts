import type { Locator } from "@playwright/test";

/**
 * Cuántos elementos hay, tras esperar hasta `timeout` a que aparezca el primero. Las pruebas que
 * se omiten cuando el CMS no tiene un dato no pueden contar justo después de `goto`: con
 * `<ViewTransition>` React revela el contenido en streaming con un fundido, un instante
 * después del evento `load`, y un `count()` inmediato daba 0 bajo carga.
 */
export async function present(locator: Locator, timeout = 5000): Promise<number> {
  await locator
    .first()
    .waitFor({ state: "visible", timeout })
    .catch(() => {});
  return locator.count();
}
