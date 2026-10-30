import { MEMBERS, SEPS_SEGMENT } from "@/config/institution";
import type { CreditProduct, RatesConfig } from "@/lib/finance/rates-config";
import { formatStatNumber } from "@/lib/utils/stat-value";
import type { Agency } from "@/types/domain/agency";
import type { Stat } from "@/types/domain/shared";

/**
 * Lógica pura de la portada: lo que se puede equivocar sin que se note (cifras, conteos,
 * proyección del mapa) vive aquí y tiene tests; los componentes solo pintan.
 */

/** «13,99 %» → `{ value: "13,99", suffix: "%" }`. Lo que no sea cifra + unidad, entero. */
export function splitFigure(figure: string): { value: string; suffix?: string } {
  const match = /^\s*([\d.,]+)\s*(%|USD|meses|días)?\s*$/i.exec(figure);
  if (!match) return { value: figure.trim() };
  return { value: match[1]!, suffix: match[2] };
}

export type TrustKey = "years" | "members" | "agencies" | "segment";

export interface TrustFigure {
  key: TrustKey;
  /** Valor para `CountUp` (se anima si es numérico). */
  value: string;
  label: string;
  icon: string;
}

const KEYWORDS: Record<TrustKey, RegExp> = {
  years: /año/i,
  members: /soci/i,
  agencies: /agencia/i,
  segment: /segmento|seps/i,
};

/**
 * Cifras de la banda de confianza. Los VALORES salen del código (años calculados, socios de
 * `institution.ts`, agencias contadas en el CMS): son datos institucionales que un editor no
 * debe poder inflar. El CMS solo puede cambiar la etiqueta y el icono de cada cifra; se
 * empareja por palabra clave de su etiqueta.
 */
export function trustFigures({
  years,
  agencies,
  stats,
}: {
  years: number;
  agencies: number;
  stats: Stat[];
}): TrustFigure[] {
  const base: TrustFigure[] = [
    { key: "years", value: String(years), label: "años de servicio", icon: "calendar" },
    {
      key: "members",
      value: `${formatStatNumber(MEMBERS, 0)}+`,
      label: "socios confían en nosotros",
      icon: "users",
    },
    { key: "agencies", value: String(agencies), label: "agencias", icon: "map-pin" },
    { key: "segment", value: SEPS_SEGMENT, label: "Segmento SEPS", icon: "landmark" },
  ];
  return base.map((figure) => {
    const override = stats.find((stat) => KEYWORDS[figure.key].test(stat.label));
    return override
      ? { ...figure, label: override.label, icon: override.icon ?? figure.icon }
      : figure;
  });
}

/** Agencias de atención (matriz y agencias), sin cajeros ni corresponsales. */
export const isBranch = (agency: Agency) => agency.type === "matriz" || agency.type === "agencia";

export interface ProvinceCount {
  region: string;
  count: number;
}

/** Conteo por provincia, de más a menos agencias; empate, alfabético. */
export function countByProvince(agencies: Agency[]): ProvinceCount[] {
  const counts = new Map<string, number>();
  for (const agency of agencies) counts.set(agency.region, (counts.get(agency.region) ?? 0) + 1);
  return [...counts]
    .map(([region, count]) => ({ region, count }))
    .sort((a, b) => b.count - a.count || a.region.localeCompare(b.region, "es"));
}

/** Producto de crédito con la tasa más baja: el que anuncia «desde X %». */
export function cheapestCredit(config: RatesConfig): CreditProduct | undefined {
  return [...config.credit.products].sort((a, b) => a.annualRate - b.annualRate)[0];
}

// ─────────────────────────── Esquema de agencias ───────────────────────────

export interface MapPoint {
  x: number;
  y: number;
}

/**
 * Proyecta coordenadas a un lienzo ajustado a las propias agencias (no a todo el país): la
 * red está concentrada en la sierra centro y en un mapa nacional los puntos se amontonan.
 * Equirectangular con la misma escala en ambos ejes, centrada, con `padding` px de margen.
 */
export function fitProjection(
  points: readonly { lat: number; lng: number }[],
  width: number,
  height: number,
  padding: number,
): (lat: number, lng: number) => MapPoint {
  if (points.length === 0) return () => ({ x: width / 2, y: height / 2 });
  const lats = points.map((p) => p.lat);
  const lngs = points.map((p) => p.lng);
  const [south, north] = [Math.min(...lats), Math.max(...lats)];
  const [west, east] = [Math.min(...lngs), Math.max(...lngs)];
  // Un solo punto o puntos alineados: se evita dividir por cero con un rango mínimo.
  const spanLng = Math.max(east - west, 0.2);
  const spanLat = Math.max(north - south, 0.2);
  const scale = Math.min((width - 2 * padding) / spanLng, (height - 2 * padding) / spanLat);
  const offsetX = (width - spanLng * scale) / 2;
  const offsetY = (height - spanLat * scale) / 2;
  const midLng = (west + east) / 2 - spanLng / 2;
  const midLat = (north + south) / 2 + spanLat / 2;
  return (lat, lng) => ({
    x: Math.round((offsetX + (lng - midLng) * scale) * 10) / 10,
    y: Math.round((offsetY + (midLat - lat) * scale) * 10) / 10,
  });
}
