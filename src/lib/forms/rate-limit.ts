/**
 * Límite de envíos por IP en memoria, ventana deslizante.
 *
 * Es una primera barrera, no la definitiva: vive en el proceso, así que se reinicia con
 * cada despliegue y no se comparte entre instancias. El límite real va en el proxy/CDN
 * (fase 10). Aun así frena el caso común: un script que repite el mismo POST.
 */
export function createRateLimiter({ limit, windowMs }: { limit: number; windowMs: number }) {
  const hits = new Map<string, number[]>();

  return {
    /** Registra un intento y devuelve si está permitido. */
    allow(key: string, now = Date.now()): boolean {
      const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
      if (recent.length >= limit) {
        hits.set(key, recent);
        return false;
      }
      recent.push(now);
      hits.set(key, recent);
      // Poda ocasional para que el mapa no crezca sin límite con IPs que no vuelven.
      if (hits.size > 10_000) {
        for (const [k, times] of hits) {
          if (times.every((t) => now - t >= windowMs)) hits.delete(k);
        }
      }
      return true;
    },
  };
}
