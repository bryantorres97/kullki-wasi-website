import { env } from "@/config/env";

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

/**
 * Verifica el token de Cloudflare Turnstile. Ante cualquier fallo (token vacío, red,
 * respuesta ilegible) devuelve `false`: un formulario que no se puede verificar no se envía.
 */
export async function verifyTurnstile(
  token: string | null | undefined,
  ip?: string,
): Promise<boolean> {
  if (!token) return false;
  const body = new URLSearchParams({ secret: env.turnstileSecretKey, response: token });
  if (ip) body.set("remoteip", ip);
  try {
    const res = await fetch(VERIFY_URL, {
      method: "POST",
      body,
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });
    const json = (await res.json()) as { success?: unknown; "error-codes"?: unknown };
    if (json.success !== true)
      console.warn("[Turnstile] Verificación rechazada:", json["error-codes"]);
    return json.success === true;
  } catch (error) {
    console.error("🚨 [Turnstile] No se pudo verificar:", error);
    return false;
  }
}
