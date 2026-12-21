import { ArrowRight, Check, Navigation } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { MountainLines } from "@/components/brand/mountain-lines";
import { PlayOnView } from "@/components/motion/play-on-view";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import { Button } from "@/components/ui/button";
import { PHOTOS } from "@/config/photos";
import { ZONE_LABELS, zonesOf } from "@/lib/agencies";
import { coverageMap } from "@/lib/ecuador-map";
import { countByProvince } from "@/lib/home";
import type { Agency } from "@/types/domain/agency";

/** Qué se hace en una agencia: las operaciones de ventanilla de toda cooperativa. */
const AT_THE_AGENCY = ["Abre tu cuenta", "Deposita y retira", "Solicita tu crédito"];

/** Pin de marca con la punta en (0, 0). */
const PIN = "M0 0C-1.5-4.5-9-9.5-9-16a9 9 0 0 1 18 0c0 6.5-7.5 11.5-9 16Z";

/**
 * Invitación a visitar una agencia. A la izquierda la promesa, las cifras de la red (contadas
 * del CMS) y las acciones; a la derecha el mapa del Ecuador con las provincias que de verdad
 * tienen agencia resaltadas y un pin por agencia, más la foto de bienvenida. Los pines caen uno
 * tras otro al entrar en pantalla (`.agency-pins`), salvo con movimiento reducido.
 */
export function AgencyTeaser({ agencies }: { agencies: Agency[] }) {
  if (agencies.length === 0) return null;
  const provinces = countByProvince(agencies);
  const zones = zonesOf(agencies).map((z) => ZONE_LABELS[z]);
  const map = coverageMap(agencies);
  const main = agencies.find((a) => a.type === "matriz");
  const mainPin = map.pins.find((p) => p.agency.type === "matriz");
  const figures = [
    { value: agencies.length, label: agencies.length === 1 ? "agencia" : "agencias" },
    { value: provinces.length, label: provinces.length === 1 ? "provincia" : "provincias" },
    { value: zones.length, label: zones.length === 1 ? "región" : "regiones" },
  ];
  const list = new Intl.ListFormat("es");

  return (
    <section
      aria-labelledby="agencias"
      className="relative isolate overflow-hidden bg-brand-900 section-y text-white"
    >
      <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-glow-dark" />
      <MountainLines className="pointer-events-none absolute -bottom-6 -left-16 -z-10 w-[min(80vw,560px)] text-white/10" />

      <div className="shell grid items-center gap-14 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-10">
        <Reveal className="flex flex-col gap-8">
          <SectionHeading
            id="agencias"
            tone="dark"
            eyebrow="Agencias"
            title="Te esperamos en tu agencia más cercana"
            intro={`Atención en persona, cerca de tu casa o de tu negocio, en ${list.format(zones)}.`}
          />

          <dl className="grid grid-cols-3 gap-4">
            {figures.map((f) => (
              <div key={f.label} className="flex flex-col gap-1 border-l-2 border-accent-500 pl-4">
                <dt className="order-2 text-sm text-white/80">{f.label}</dt>
                <dd className="order-1 font-display text-display-md leading-none font-extrabold text-accent-500 tabular">
                  {f.value}
                </dd>
              </div>
            ))}
          </dl>

          <ul className="flex flex-wrap gap-x-6 gap-y-3">
            {AT_THE_AGENCY.map((item) => (
              <li key={item} className="flex items-center gap-2 font-display font-semibold">
                <span className="inline-flex size-6 items-center justify-center rounded-full bg-accent-500 text-brand-900">
                  <Check aria-hidden className="size-4" strokeWidth={3} />
                </span>
                {item}
              </li>
            ))}
          </ul>

          <div className="flex flex-wrap gap-3">
            <Button asChild size="lg" variant="accent" icon={<ArrowRight />}>
              <Link href="/agencias">Encuentra tu agencia</Link>
            </Button>
            {main?.mapsHref ? (
              <Button asChild size="lg" variant="outline-light" icon={<Navigation />}>
                <a href={main.mapsHref} target="_blank" rel="noopener noreferrer">
                  Cómo llegar a la matriz
                  <span className="sr-only"> en Google Maps (abre en otra pestaña)</span>
                </a>
              </Button>
            ) : null}
          </div>
        </Reveal>

        <div className="relative pb-10 sm:pb-0 lg:pl-10">
          <PlayOnView amount={0.3} className="agency-pins relative ml-auto w-full sm:w-[88%]">
            <svg
              viewBox={`0 0 ${map.width} ${map.height}`}
              role="img"
              aria-label={`Mapa del Ecuador con agencias en ${list.format(provinces.map((p) => p.region))}`}
              className="h-auto w-full overflow-visible"
            >
              {[...map.provinces, ...map.islands].map((p, i) => (
                <polygon
                  key={i}
                  points={p.points}
                  className={
                    p.covered ? "fill-brand-500 stroke-brand-900" : "fill-white/15 stroke-brand-900"
                  }
                  strokeWidth={2}
                  strokeLinejoin="round"
                />
              ))}
              {map.pins.map(({ agency, x, y }, i) =>
                agency.type === "matriz" ? null : (
                  <g
                    key={agency.slug}
                    transform={`translate(${x} ${y}) scale(1.35)`}
                    className="agency-pin"
                    style={{ "--i": i } as CSSProperties}
                  >
                    <title>{agency.name}</title>
                    <path d={PIN} className="fill-white stroke-brand-900" strokeWidth={1.5} />
                    <circle cy={-16} r={3.5} className="fill-brand-600" />
                  </g>
                ),
              )}
              {mainPin ? (
                <g transform={`translate(${mainPin.x} ${mainPin.y})`}>
                  <title>{mainPin.agency.name}</title>
                  <circle
                    cy={-30}
                    r={30}
                    className="origin-center animate-pulse-ring fill-accent-500/40 [transform-box:fill-box]"
                  />
                  <path
                    d={PIN}
                    transform="scale(1.9)"
                    className="fill-accent-500 stroke-brand-900"
                    strokeWidth={1.2}
                  />
                  <circle cy={-30} r={6} className="fill-brand-900" />
                  <g transform="translate(30 -56)">
                    <rect width={210} height={46} rx={23} className="fill-white" />
                    <text
                      x={105}
                      y={30}
                      textAnchor="middle"
                      className="fill-brand-900 font-display text-[22px] font-bold"
                    >
                      Matriz · {mainPin.agency.city ?? "Ambato"}
                    </text>
                  </g>
                </g>
              ) : null}
              {map.islands.length ? (
                <text
                  x={112}
                  y={110}
                  textAnchor="middle"
                  className="fill-white/85 font-display text-[24px] font-semibold"
                >
                  Galápagos
                </text>
              ) : null}
            </svg>
          </PlayOnView>

          <Reveal className="absolute right-0 bottom-0 w-[34%] max-w-60 sm:right-auto sm:left-0">
            <figure className="overflow-hidden rounded-lg border-4 border-white shadow-card">
              <Image
                src={PHOTOS.agenciasBienvenida.src}
                alt={PHOTOS.agenciasBienvenida.alt}
                sizes="(min-width: 1024px) 15rem, 34vw"
                className="aspect-[4/5] h-auto w-full object-cover object-[30%_center]"
              />
              <figcaption className="bg-white px-3 py-2 text-center font-display text-sm font-bold text-brand-900">
                ¡Bienvenidos!
              </figcaption>
            </figure>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
