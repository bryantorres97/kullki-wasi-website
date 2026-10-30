import { ArrowRight, MapPin } from "lucide-react";
import Link from "next/link";
import { MountainLines } from "@/components/brand/mountain-lines";
import { SectionHeading } from "@/components/sections/section-heading";
import { countByProvince, fitProjection } from "@/lib/home";
import type { Agency } from "@/types/domain/agency";

const MAP = { width: 420, height: 480, padding: 70 };

/**
 * Presencia territorial: esquema de la red con un punto por agencia, situado con sus
 * coordenadas reales y ajustado a la zona donde están (no un mapa nacional), unido de norte
 * a sur como el corredor de la Panamericana. Al lado, las provincias con su conteo.
 */
export function AgencyTeaser({ agencies }: { agencies: Agency[] }) {
  if (agencies.length === 0) return null;
  const provinces = countByProvince(agencies);
  const located = agencies
    .filter((a) => a.lat !== undefined && a.lng !== undefined)
    .map((a) => ({ agency: a, lat: a.lat!, lng: a.lng! }));
  const project = fitProjection(located, MAP.width, MAP.height, MAP.padding);
  const pins = located
    .map(({ agency, lat, lng }) => ({ agency, ...project(lat, lng) }))
    .sort((a, b) => a.y - b.y);
  const route = pins.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <section aria-labelledby="agencias" className="section-y">
      <div className="shell grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div className="flex flex-col gap-8">
          <SectionHeading
            id="agencias"
            eyebrow="Agencias"
            title="Cerca de ti en la sierra centro"
            intro={`${agencies.length} puntos de atención en ${provinces.length} ${provinces.length === 1 ? "provincia" : "provincias"}.`}
          />
          <ul className="grid gap-x-8 gap-y-1 sm:grid-cols-2">
            {provinces.map(({ region, count }) => (
              <li
                key={region}
                className="flex items-center justify-between gap-4 border-b border-surface-200 py-3"
              >
                <span className="flex items-center gap-2 font-medium text-ink">
                  <MapPin aria-hidden className="size-4 text-brand-600" />
                  {region}
                </span>
                <span className="font-display font-bold text-brand-700 tabular">
                  {count}
                  <span className="sr-only"> {count === 1 ? "agencia" : "agencias"}</span>
                </span>
              </li>
            ))}
          </ul>
          <Link
            href="/agencias"
            className="group inline-flex h-12 items-center gap-2 self-start rounded-pill bg-brand-600 px-6 font-display font-semibold text-white transition-colors hover:bg-brand-700 focus-visible:focus-ring"
          >
            Ver todas las agencias
            <ArrowRight
              aria-hidden
              className="size-4 transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        <div className="relative mx-auto w-full max-w-md overflow-hidden rounded-lg bg-brand-50">
          <MountainLines className="pointer-events-none absolute inset-x-0 bottom-0 w-full text-brand-100" />
          <svg
            viewBox={`0 0 ${MAP.width} ${MAP.height}`}
            role="img"
            aria-label={`Esquema de la red: ${pins.map((p) => p.agency.city ?? p.agency.name).join(", ")}`}
            className="relative h-auto w-full"
          >
            {pins.length > 1 ? (
              <polyline
                points={route}
                fill="none"
                className="stroke-brand-300"
                strokeWidth={2}
                strokeDasharray="2 8"
                strokeLinecap="round"
              />
            ) : null}
            {pins.map(({ agency, x, y }) => {
              const left = x < MAP.width / 2;
              const main = agency.type === "matriz";
              return (
                <g key={agency.slug}>
                  <circle cx={x} cy={y} r={main ? 18 : 13} className="fill-accent-500/40" />
                  <circle
                    cx={x}
                    cy={y}
                    r={main ? 8 : 6}
                    className="fill-brand-600 stroke-white"
                    strokeWidth={2}
                  />
                  <text
                    x={left ? x - 22 : x + 22}
                    y={y + 5}
                    textAnchor={left ? "end" : "start"}
                    className="fill-ink font-display text-[15px] font-semibold"
                  >
                    {agency.city ?? agency.name}
                    {main ? " · Matriz" : ""}
                  </text>
                </g>
              );
            })}
          </svg>
        </div>
      </div>
    </section>
  );
}
