"use client";

import { List, LocateFixed, Map as MapIcon, Search } from "lucide-react";
import { useDeferredValue, useMemo, useRef, useState } from "react";
import { AgencyMapLazy } from "@/components/maps/agency-map-lazy";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import {
  type Coordinates,
  ZONE_LABELS,
  filterAgencies,
  groupByProvince,
  provincesOf,
  sortByDistance,
  zonesOf,
} from "@/lib/agencies";
import { cn } from "@/lib/utils/cn";
import type { Agency, AgencyZone } from "@/types/domain/agency";
import { AgencyCard } from "./agency-card";

/** Radix no admite un valor vacío en `Select`. */
const ALL = "todas";

type GeoState = "idle" | "loading" | "error";

const toggleClass = (active: boolean) =>
  cn(
    "inline-flex h-10 items-center gap-2 rounded-pill px-4 font-display text-sm font-semibold transition-colors focus-visible:focus-ring",
    active ? "bg-brand-600 text-white" : "bg-surface-100 text-ink-muted hover:text-ink",
  );

/**
 * Buscador de agencias: filtros, lista por provincia y mapa sincronizados. La lista llega en
 * el HTML inicial con todas las agencias, así que se puede usar sin JavaScript.
 */
export function AgencyFinder({ agencies }: { agencies: Agency[] }) {
  const [zone, setZone] = useState<AgencyZone | null>(null);
  const [province, setProvince] = useState(ALL);
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [view, setView] = useState<"lista" | "mapa">("lista");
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
  const selected = results.some((a) => a.id === selectedId) ? selectedId : null;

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

  function selectFromMap(id: string | null) {
    setSelectedId(id);
    if (id && window.matchMedia("(min-width: 1024px)").matches) {
      const slug = agencies.find((a) => a.id === id)?.slug;
      document.getElementById(`agencia-${slug}`)?.scrollIntoView({ block: "nearest" });
    }
  }

  function showOnMap(id: string) {
    setSelectedId(id);
    setView("mapa");
    // En móvil el mapa sustituye a la lista: se lleva a la vista al aparecer.
    if (!window.matchMedia("(min-width: 1024px)").matches) {
      requestAnimationFrame(() => mapPanel.current?.scrollIntoView({ block: "start" }));
    }
  }

  const card = (agency: Agency, km?: number) => (
    <li key={agency.id}>
      <AgencyCard
        agency={agency}
        km={km}
        selected={agency.id === selected}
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
            variant={origin ? "primary" : "outline"}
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

      <div role="group" aria-label="Vista" className="flex gap-2 lg:hidden">
        <button
          type="button"
          aria-pressed={view === "lista"}
          onClick={() => setView("lista")}
          className={toggleClass(view === "lista")}
        >
          <List aria-hidden className="size-4" />
          Lista
        </button>
        <button
          type="button"
          aria-pressed={view === "mapa"}
          onClick={() => setView("mapa")}
          className={toggleClass(view === "mapa")}
        >
          <MapIcon aria-hidden className="size-4" />
          Mapa
        </button>
      </div>

      <div className="grid gap-8 lg:grid-cols-12">
        <div
          id="lista-agencias"
          className={cn(
            "flex scroll-mt-28 flex-col gap-8 lg:col-span-5 lg:block lg:space-y-8",
            view === "mapa" && "hidden",
          )}
        >
          {results.length === 0 ? (
            <div className="flex flex-col gap-3 rounded-lg border border-dashed border-surface-400 p-8">
              <p className="font-display text-xl font-bold text-ink">
                Sin agencias con esos filtros
              </p>
              <p className="text-ink-muted">Prueba con otra provincia u otra palabra.</p>
            </div>
          ) : nearest ? (
            <ul className="flex flex-col gap-4">
              {nearest.map(({ agency, km }) => card(agency, km))}
            </ul>
          ) : (
            groups.map((group) => (
              <section key={group.province} className="flex flex-col gap-4">
                <h3 className="flex items-baseline justify-between gap-4 border-b border-surface-200 pb-2 font-display text-lg font-bold text-brand-700">
                  {group.province}
                  <span className="text-sm font-semibold text-ink-muted tabular">
                    {group.agencies.length}
                    <span className="sr-only">
                      {group.agencies.length === 1 ? " agencia" : " agencias"}
                    </span>
                  </span>
                </h3>
                <ul className="flex flex-col gap-4">{group.agencies.map((a) => card(a))}</ul>
              </section>
            ))
          )}
        </div>

        <div
          ref={mapPanel}
          className={cn(
            "h-[70svh] min-h-96 scroll-mt-24 lg:sticky lg:top-24 lg:col-span-7 lg:block lg:h-[calc(100svh-7rem)]",
            view === "lista" && "hidden",
          )}
        >
          <a
            href="#lista-agencias"
            className="sr-only focus:not-sr-only focus:mb-2 focus:inline-block focus-visible:focus-ring"
          >
            Saltar el mapa
          </a>
          <div role="region" aria-label="Mapa de agencias" className="h-full">
            <AgencyMapLazy agencies={results} selectedId={selected} onSelect={selectFromMap} />
          </div>
        </div>
      </div>
    </section>
  );
}
