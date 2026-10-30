import { WHATSAPP } from "@/config/institution";

/** `wa.me` con el mensaje inicial ya escrito. `number` son solo dígitos con código de país. */
export function whatsappHref(number: string, message: string): string {
  return `https://wa.me/${number.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

const DEFAULT_MESSAGE = "Hola, quisiera información sobre los servicios de Kullki Wasi.";

/**
 * Número de atención: el de `site-settings` gana al de `config/institution.ts`. Sin
 * ninguno, `undefined` y no se pinta ni el botón flotante ni la línea del pie.
 */
export function resolveWhatsapp(
  fromCms: string | undefined,
): { number: string; message: string } | undefined {
  const number = fromCms ?? WHATSAPP?.number;
  if (!number || number.replace(/\D/g, "").length < 8) return undefined;
  return { number, message: WHATSAPP?.message ?? DEFAULT_MESSAGE };
}
