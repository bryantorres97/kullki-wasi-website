import type { RatesConfig } from "@/lib/finance/rates-config";

/**
 * Resultado de leer las tasas del CMS. No hay valor de reserva: si la configuración no
 * pasa la validación estricta, la UI muestra "temporalmente no disponible" con el teléfono
 * del call center. Calcular una cuota con datos parciales sería peor que no calcularla.
 */
export type RatesResult =
  { available: true; config: RatesConfig } | { available: false; reason: string };
