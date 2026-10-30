import { revalidateTag } from "next/cache";
import { getRevalidateSecret } from "@/config/env";
import {
  extractSecret,
  mismatchHint,
  planFor,
  secretMatches,
  type WebhookPayload,
} from "@/lib/strapi/revalidation";

/**
 * Webhook `website-revalidate` de Strapi → invalidación de etiquetas de caché.
 *
 * `revalidateTag(tag, "max")`: stale-while-revalidate. La primera visita tras publicar aún
 * recibe la versión anterior y dispara la regeneración; la siguiente ya ve la nueva. Es la
 * forma recomendada en 16.4 para un webhook externo (`updateTag` es solo para server
 * actions) y evita que un visitante espere los 3–8 s que tarda Strapi en responder.
 */
export async function POST(request: Request): Promise<Response> {
  const expected = getRevalidateSecret();
  if (!expected) {
    // Sin secreto el sitio sigue refrescándose por `cacheLife`: se degrada, no se cae.
    console.error("🚨 [Revalidate] REVALIDATE_SECRET no está configurado; webhook rechazado.");
    return Response.json({ error: "Revalidación no configurada" }, { status: 503 });
  }

  const provided = extractSecret(request.headers);
  if (!secretMatches(provided, expected)) {
    console.warn(`[Revalidate] Secreto inválido: ${mismatchHint(provided, expected)}.`);
    return Response.json({ error: "No autorizado" }, { status: 401 });
  }

  let payload: WebhookPayload;
  try {
    payload = (await request.json()) as WebhookPayload;
  } catch {
    return Response.json({ error: "Cuerpo JSON inválido" }, { status: 400 });
  }

  const { tags, unmapped } = planFor(payload);
  for (const tag of tags) revalidateTag(tag, "max");

  if (unmapped) {
    // 200 igualmente: reintentar no lo arreglaría. El log es lo que avisa de que hay un
    // content type nuevo sin conectar a `TAGS_BY_MODEL`.
    console.warn(
      `[Revalidate] Modelo sin etiquetas: "${payload?.model ?? "(sin modelo)"}" (evento ${payload?.event ?? "?"}). ` +
        "Añádelo a TAGS_BY_MODEL en src/lib/strapi/revalidation.ts.",
    );
  }

  return Response.json({ revalidated: tags.length > 0, tags, unmapped });
}
