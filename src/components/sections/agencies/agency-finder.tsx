"use client";

import {
  ExternalLink,
  LayoutGrid,
  List,
  LocateFixed,
  MapPin,
  Phone,
  Search,
  X,
} from "lucide-react";
import { useDeferredValue, useMemo, useRef, useState } from "react";
import { NEW_TAB } from "@/components/layout/nav-link";
import { AgencyMapLazy } from "@/components/maps/agency-map-lazy";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Pill } from "@/components/ui/pill";
import { Select } from "@/components/ui/select";
import {
  type Coordinates,
  TYPE_LABELS,
  ZONE_LABELS,
  filterAgencies,
  formatDistance,
  groupByProvince,
  provincesOf,
  sortByDistance,
  zonesOf,
} from "@/lib/agencies";
import { useStoredChoice } from "@/lib/use-stored-choice";
import { cn } from "@/lib/utils/cn";
import type { Agency, AgencyZone } from "@/types/domain/agency";
import { AgencyCard, type AgencyLayout } from "./agency-card";

/** Radix no admite un valor vacío en `Select`. */
const ALL = "todas";
const LAYOUTS: readonly AgencyLayout[] = ["grid", "list"];

type GeoState = "idle" | "loading" | "error";

const toggleClass = (active: boolean) =>
  cn(
    "inline-flex h-10 items-center gap-2 rounded-pill px-4 font-display text-sm font-semibold transition-colors focus-visible:focus-ring",
    active ? "bg-brand-600 text-white" : "bg-surface-100 text-ink-muted hover:text-ink",
  );

const reduceMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Buscador de agencias: filtros arriba, mapa a todo el ancho y debajo las fichas en
 * cuadrícula o lista (la elección se recuerda). Mapa y fichas comparten la selección: un pin
 * abre la ficha flotante y resalta su tarjeta; «Ver en el mapa» sube al mapa y la centra.
 * Las fichas llegan en el HTML inicial, así que la página se usa sin JavaScript.
 */
export function AgencyFinder({ agencies }: { agencies: Agency[] }) {
  const [zone, setZone] = useState<AgencyZone | null>(null);
  const [province, setProvince] = useState(ALL);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [layout, setLayout] = useStoredChoice("kw-agency-layout", LAYOUTS, "grid");
  const [origin, setOrigin] = useState<Coordinates | null>(null);
  const [geo, setGeo] = useState<GeoState>("idle");
  const deferredQuery = useDeferredValue(query);
  const mapPanel = useRef<HTMLDivElement>(null);

  const zones = useMemo(() => zonesOf(agencies), [agencies]);
  const provinces = useMemo(
    () => provincesOf(zone ? filterAgencies(agencies, { zone }) : agencies),
    [agencies, zone],
  );
  const results = useMemo(
    () =>
      filterAgencies(agencies, {
        zone: zone ?? undefined,
        province: province === ALL ? undefined : province,
        query: deferredQuery,
      }),
    [agencies, zone, province, deferredQuery],
  );
  const nearest = useMemo(
    () => (origin ? sortByDistance(results, origin) : null),
    [results, origin],
  );
  const groups = useMemo(() => groupByProvince(results), [results]);
  // Una agencia que los filtros dejan fuera deja de estar seleccionada.
  const selected = results.find((a) => a.id === selectedId) ?? null;
  const selectedKm = selected ? nearest?.find((n) => n.agency.id === selected.id)?.km : undefined;

  const hasFilters = zone !== null || province !== ALL || query !== "";

  function chooseZone(next: AgencyZone | null) {
    setZone(next);
    // La provincia elegida puede no pertenecer a la nueva región.
    if (next && !filterAgencies(agencies, { zone: next, province }).length) setProvince(ALL);
  }

  function clearFilters() {
    setZone(null);
    setProvince(ALL);
    setQuery("");
  }

  function locate() {
    setGeo("loading");
    if (!("geolocation" in navigator)) {
      setGeo("error");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setOrigin({ lat: coords.latitude, lng: coords.longitude });
        setGeo("idle");
      },
      () => setGeo("error"),
      { timeout: 10_000, maximumAge: 300_000 },
    );
  }

  function showOnMap(id: string) {
    setSelectedId(id);
    mapPanel.current?.scrollIntoView({
      block: "start",
      behavior: reduceMotion() ? "auto" : "smooth",
    });
  }

  function showCard(agency: Agency) {
    const card = document.getElementById(`agencia-${agency.slug}`);
    card?.scrollIntoView({ block: "center", behavior: reduceMotion() ? "auto" : "smooth" });
    card?.querySelector<HTMLElement>("a, button")?.focus({ preventScroll: true });
  }

  const listClass =
    layout === "grid" ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3" : "flex flex-col gap-3";
  const card = (agency: Agency, km?: number) => (
    <li key={agency.id}>
      <AgencyCard
        agency={agency}
        km={km}
        layout={layout}
        selected={agency.id === selected?.id}
        onShowOnMap={() => showOnMap(agency.id)}
      />
    </li>
  );

  return (
    <section aria-labelledby="buscar-agencia" className="shell flex flex-col gap-8 section-y">
      <h2 id="buscar-agencia" className="sr-only">
        Buscar una agencia
      </h2>

      <div className="flex flex-col gap-5 rounded-lg bg-surface-50 p-5 lg:p-6">
        <div className="grid gap-4 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
          <Field label="Buscar">
            <div className="relative">
              <Search
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-brand-600"
              />
              <Input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Nombre, ciudad o dirección"
                className="pl-10"
              />
            </div>
          </Field>
          <Field label="Provincia">
            <Select
              value={province}
              onValueChange={setProvince}
              options={[
                { value: ALL, label: "Todas las provincias" },
                ...provinces.map((p) => ({ value: p, label: p })),
              ]}
            />
          </Field>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div role="group" aria-label="Región" className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={zone === null}
              onClick={() => chooseZone(null)}
              className={toggleClass(zone === null)}
            >
              Todas
            </button>
            {zones.map((z) => (
              <button
                key={z}
                type="button"
                aria-pressed={zone === z}
                onClick={() => chooseZone(z)}
                className={toggleClass(zone === z)}
              >
                {ZONE_LABELS[z]}
              </button>
            ))}
          </div>
          <Button
            type="button"
            size="sm"
            variant={origin ? "primary" : "accent"}
            loading={geo === "loading"}
            aria-pressed={origin !== null}
            onClick={() => (origin ? setOrigin(null) : locate())}
          >
            {geo === "loading" ? null : <LocateFixed aria-hidden className="size-4" />}
            {origin ? "Ordenadas por cercanía" : "Usar mi ubicación"}
          </Button>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink-muted">
          <p role="status">
            {results.length === 1 ? "1 agencia" : `${results.length} agencias`}
            {hasFilters ? " con estos filtros" : ""}
          </p>
          {hasFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="font-semibold text-brand-700 underline underline-offset-4 focus-visible:focus-ring"
            >
              Limpiar filtros
            </button>
          ) : null}
          {geo === "error" ? (
            <p role="alert" className="text-danger">
              No pudimos obtener tu ubicación. Revisa el permiso del navegador o busca por ciudad.
            </p>
          ) : null}
        </div>
      </div>

      <div ref={mapPanel} className="relative flex scroll-mt-24 flex-col gap-4">
        <a
          href="#lista-agencias"
          className="sr-only focus:not-sr-only focus:inline-block focus-visible:focus-ring"
        >
          Saltar el mapa
        </a>
        <div
          role="region"
          aria-label="Mapa de agencias"
          className="h-[55svh] min-h-80 lg:h-[min(68svh,640px)]"
        >
          <AgencyMapLazy
            agencies={results}
            selectedId={selected?.id ?? null}
            onSelect={setSelectedId}
            origin={origin}
          />
        </div>
        {selected ? (
          <SelectedAgency
            agency={selected}
            km={selectedKm}
            onClose={() => setSelectedId(null)}
            onShowCard={() => showCard(selected)}
          />
        ) : (
          <p className="text-sm text-ink-muted lg:absolute lg:bottom-4 lg:left-4 lg:z-[1000] lg:rounded-pill lg:bg-white lg:px-4 lg:py-2 lg:shadow-card">
            Toca un pin para ver la agencia; los círculos con número agrupan varias.
          </p>
        )}
      </div>

      <div id="lista-agencias" className="flex scroll-mt-28 flex-col gap-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-surface-200 pb-4">
          <h3 className="font-display text-display-sm text-ink">
            {nearest ? "Las más cercanas a ti" : "Todas las agencias"}
          </h3>
          <div role="group" aria-label="Mostrar como" className="flex gap-2">
            <button
              type="button"
              aria-pressed={layout === "grid"}
              onClick={() => setLayout("grid")}
              className={toggleClass(layout === "grid")}
            >
              <LayoutGrid aria-hidden className="size-4" />
              Cuadrícula
            </button>
            <button
              type="button"
              aria-pressed={layout === "list"}
              onClick={() => setLayout("list")}
              className={toggleClass(layout === "list")}
            >
              <List aria-hidden className="size-4" />
              Lista
            </button>
          </div>
        </div>

        {results.length === 0 ? (
          <div className="flex flex-col gap-3 rounded-lg border border-dashed border-surface-400 p-8">
            <p className="font-display text-xl font-bold text-ink">Sin agencias con esos filtros</p>
            <p className="text-ink-muted">Prueba con otra provincia u otra palabra.</p>
          </div>
        ) : nearest ? (
          <ul className={listClass}>{nearest.map(({ agency, km }) => card(agency, km))}</ul>
        ) : (
          groups.map((group) => (
            <section key={group.province} className="flex flex-col gap-4">
              <h4 className="flex items-baseline gap-3 font-display text-lg font-bold text-brand-700">
                {group.province}
                <span className="rounded-pill bg-brand-50 px-2.5 text-sm font-semibold text-brand-700 tabular">
                  {group.agencies.length}
                  <span className="sr-only">
                    {group.agencies.length === 1 ? " agencia" : " agencias"}
                  </span>
                </span>
              </h4>
              <ul className={listClass}>{group.agencies.map((a) => card(a))}</ul>
            </section>
          ))
        )}
      </div>
    </section>
  );
}

/** Ficha de la agencia elegida: sobre el mapa en escritorio, debajo de él en móvil. */
function SelectedAgency({
  agency,
  km,
  onClose,
  onShowCard,
}: {
  agency: Agency;
  km?: number;
  onClose: () => void;
  onShowCard: () => void;
}) {
  return (
    <aside
      aria-label={`Agencia elegida: ${agency.name}`}
      className="relative flex flex-col gap-3 rounded-lg border border-brand-300 bg-white p-5 shadow-card motion-safe:animate-pop-in lg:absolute lg:bottom-4 lg:left-4 lg:z-[1000] lg:w-96"
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute top-3 right-3 inline-flex size-9 items-center justify-center rounded-full text-ink-muted hover:bg-surface-100 hover:text-ink focus-visible:focus-ring"
      >
        <X aria-hidden className="size-5" />
        <span className="sr-only">Cerrar la ficha</span>
      </button>
      <div className="flex flex-col gap-2 pr-10">
        <p className="font-display text-xl font-bold text-ink">{agency.name}</p>
        <div className="flex flex-wrap gap-2">
          {agency.type !== "agencia" ? (
            <Pill tone="yellow" size="sm">
              {TYPE_LABELS[agency.type]}
            </Pill>
          ) : null}
          <Pill tone="soft" size="sm">
            {agency.region}
          </Pill>
          {km !== undefined ? (
            <Pill tone="outline" size="sm">
              a {formatDistance(km)}
            </Pill>
          ) : null}
        </div>
      </div>
      {agency.address ? (
        <p className="flex items-start gap-2 text-sm text-ink">
          <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-600" />
          {agency.address}
        </p>
      ) : null}
      {agency.phone && agency.phoneHref ? (
        <a
          href={agency.phoneHref}
          className="flex items-center gap-2 text-sm font-semibold text-brand-700 underline"
        >
          <Phone aria-hidden className="size-4 shrink-0 text-brand-600" />
          {agency.phone}
        </a>
      ) : null}
      <div className="flex flex-wrap gap-2 pt-1">
        {agency.mapsHref ? (
          <Button asChild size="sm" icon={<ExternalLink aria-hidden />}>
            <a href={agency.mapsHref} target="_blank" rel="noopener noreferrer">
              Cómo llegar<span className="sr-only">{NEW_TAB}</span>
            </a>
          </Button>
        ) : null}
        <Button type="button" size="sm" variant="outline" onClick={onShowCard}>
          Ver la ficha completa
        </Button>
      </div>
    </aside>
  );
}
