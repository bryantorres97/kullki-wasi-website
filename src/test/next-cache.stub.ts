// Fuera de Next, `cacheTag`/`cacheLife` no tienen dónde registrarse. En los tests unitarios
// se sustituyen por espías: así se puede comprobar qué etiqueta declara cada service.
import { vi } from "vitest";

export const cacheTag = vi.fn();
export const cacheLife = vi.fn();
export const revalidateTag = vi.fn();
export const updateTag = vi.fn();
