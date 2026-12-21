"use client";

import L, { type DivIcon, type Map as LeafletMap } from "leaflet";
import "leaflet/dist/leaflet.css";
import { Maximize2, Palmtree } from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { MapContainer, Marker, TileLayer } from "react-leaflet";
import { Button } from "@/components/ui/button";
import { type Coordinates, isOffshore } from "@/lib/agencies";
import { clusterPoints } from "@/lib/map-clusters";
import "@/styles/leaflet.css";
import type { Agency } from "@/types/domain/agency";

/** Sin clave: CARTO, la opción del sitio heredado, ya la exige y sirve sus mosaicos con aviso. */
const TILES = {
  url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
  maxZoom: 19,
};

const ECUADOR: [number, number] = [-1.45, -78.62];
const AGENCY_ZOOM = 16;
/** Desde este zoom cada agencia tiene su pin: ya no se tocan. */
const CLUSTER_UNTIL_ZOOM = 14;
/** Distancia en píxeles por debajo de la cual dos pines se agrupan. */
const CLUSTER_RADIUS = 46;

/** Pin de marca: gota verde con la casa del isotipo. El elegido es amarillo y más grande. */
const PIN_SVG =
  '<svg viewBox="0 0 32 42" aria-hidden="true" focusable="false"><path class="kw-pin__drop" d="M16 41C16 41 2 26.5 2 15a14 14 0 0 1 28 0c0 11.5-14 26-14 26Z"/><path class="kw-pin__house" d="M16 7.5 24 14v8.5H8V14Z"/><rect class="kw-pin__door" x="13.5" y="16.5" width="5" height="6" rx="1"/></svg>';

const pinIcon = (selected: boolean): DivIcon =>
  L.divIcon({
    className: "kw-pin-wrap",
    html: `<span class="kw-pin${selected ? " kw-pin--selected" : ""}">${PIN_SVG}</span>`,
    iconSize: selected ? [40, 52] : [32, 42],
    iconAnchor: selected ? [20, 52] : [16, 42],
  });

const PIN = pinIcon(false);
const PIN_SELECTED = pinIcon(true);
const clusterIcons = new Map<number, DivIcon>();
const clusterIcon = (count: number) => {
  let icon = clusterIcons.get(count);
  if (!icon) {
    icon = L.divIcon({
      className: "kw-pin-wrap",
      html: `<span class="kw-cluster" aria-hidden="true">${count}</span>`,
      iconSize: [44, 44],
      iconAnchor: [22, 22],
    });
    clusterIcons.set(count, icon);
  }
  return icon;
};
const ORIGIN = L.divIcon({
  className: "kw-pin-wrap",
  html: '<span class="kw-origin" aria-hidden="true"></span>',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

type LocatedAgency = Agency & Coordinates;

const isLocated = (agency: Agency): agency is LocatedAgency =>
  agency.lat !== undefined && agency.lng !== undefined;

const prefersMotion = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export interface AgencyMapProps {
  agencies: readonly Agency[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  /** Ubicación del socio, si la compartió: se marca y el encuadre incluye las más cercanas. */
  origin?: Coordinates | null;
}

/**
 * Mapa de las agencias filtradas. Es complementario: toda su información está en las
 * tarjetas. El encuadre sigue a los filtros y a la agencia elegida; los pines que se tocan
 * se agrupan en un círculo con el número de agencias, que acerca al pulsarlo. Galápagos
 * queda fuera del encuadre general (encogería el continente) y tiene su propio botón.
 */
export default function AgencyMap({ agencies, selectedId, onSelect, origin }: AgencyMapProps) {
  const [map, setMap] = useState<LeafletMap | null>(null);
  const [zoom, setZoom] = useState(7);

  const located = useMemo(() => agencies.filter(isLocated), [agencies]);
  const offshore = located.find(isOffshore);
  const hasMainland = located.some((agency) => !isOffshore(agency));

  const fitAll = useCallback(() => {
    if (!map || located.length === 0) return;
    const mainland = located.filter((agency) => !isOffshore(agency));
    let points: Coordinates[] = mainland.length ? mainland : located;
    // Con la ubicación del socio, el encuadre son él y sus tres agencias más cercanas.
    if (origin) {
      const near = [...points]
        .sort(
          (a, b) =>
            map.distance([a.lat, a.lng], [origin.lat, origin.lng]) -
            map.distance([b.lat, b.lng], [origin.lat, origin.lng]),
        )
        .slice(0, 3);
      points = [origin, ...near];
    }
    map.fitBounds(L.latLngBounds(points.map((p): [number, number] => [p.lat, p.lng])), {
      padding: [56, 56],
      maxZoom: AGENCY_ZOOM,
      animate: prefersMotion(),
    });
  }, [map, located, origin]);

  useEffect(() => {
    if (!map) return;
    const selected = located.find((agency) => agency.id === selectedId);
    if (!selected) {
      fitAll();
      return;
    }
    map.invalidateSize();
    map.flyTo([selected.lat, selected.lng], Math.max(map.getZoom(), AGENCY_ZOOM - 1), {
      animate: prefersMotion(),
      duration: 0.8,
    });
  }, [map, located, selectedId, fitAll]);

  useEffect(() => {
    if (!map) return;
    const sync = () => setZoom(map.getZoom());
    sync();
    map.on("zoomend", sync);
    // El contenedor cambia de tamaño con la ventana: Leaflet debe medirse de nuevo.
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => {
      map.off("zoomend", sync);
      observer.disconnect();
    };
  }, [map]);

  // La rueda solo hace zoom tras entrar al mapa: si no, atrapa el desplazamiento de la página.
  useEffect(() => {
    if (!map) return;
    const enable = () => map.scrollWheelZoom.enable();
    const disable = () => map.scrollWheelZoom.disable();
    map.on("focus click", enable);
    map.on("blur mouseout", disable);
    return () => {
      map.off("focus click", enable);
      map.off("blur mouseout", disable);
    };
  }, [map]);

  // La agencia elegida nunca se agrupa: siempre tiene su pin destacado.
  const groups = useMemo(() => {
    if (!map) return [];
    const rest = located.filter((agency) => agency.id !== selectedId);
    if (zoom >= CLUSTER_UNTIL_ZOOM) return rest.map((agency) => [agency]);
    return clusterPoints(rest, (p) => map.project([p.lat, p.lng], zoom), CLUSTER_RADIUS);
  }, [map, located, selectedId, zoom]);
  const selected = located.find((agency) => agency.id === selectedId);

  function openCluster(members: LocatedAgency[]) {
    if (!map) return;
    const bounds = L.latLngBounds(members.map((p): [number, number] => [p.lat, p.lng]));
    map.flyToBounds(bounds, {
      padding: [64, 64],
      maxZoom: CLUSTER_UNTIL_ZOOM + 1,
      animate: prefersMotion(),
      duration: 0.6,
    });
  }

  return (
    <div className="relative isolate h-full overflow-hidden rounded-lg border border-surface-200">
      <MapContainer
        ref={setMap}
        center={ECUADOR}
        zoom={7}
        scrollWheelZoom={false}
        className="agency-map h-full w-full"
      >
        <TileLayer {...TILES} />
        {groups.map((members) => {
          const [first] = members;
          if (!first) return null;
          if (members.length === 1) {
            return (
              <Marker
                key={first.id}
                position={[first.lat, first.lng]}
                icon={PIN}
                title={first.name}
                alt={first.name}
                eventHandlers={{ click: () => onSelect(first.id) }}
              />
            );
          }
          const lat = members.reduce((sum, p) => sum + p.lat, 0) / members.length;
          const lng = members.reduce((sum, p) => sum + p.lng, 0) / members.length;
          const label = `${members.length} agencias: ${members.map((p) => p.name).join(", ")}. Acercar`;
          return (
            <Marker
              key={members.map((p) => p.id).join("|")}
              position={[lat, lng]}
              icon={clusterIcon(members.length)}
              title={label}
              alt={label}
              eventHandlers={{ click: () => openCluster(members) }}
            />
          );
        })}
        {selected ? (
          <Marker
            key={`sel-${selected.id}`}
            position={[selected.lat, selected.lng]}
            icon={PIN_SELECTED}
            title={selected.name}
            alt={`${selected.name} (elegida)`}
            zIndexOffset={1000}
          />
        ) : null}
        {origin ? (
          <Marker
            position={[origin.lat, origin.lng]}
            icon={ORIGIN}
            title="Tu ubicación"
            alt="Tu ubicación"
            keyboard={false}
            interactive={false}
          />
        ) : null}
      </MapContainer>

      <div className="absolute top-3 right-3 z-[1000] flex flex-col items-end gap-2">
        {located.length > 1 ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="bg-white shadow-card"
            onClick={() => {
              onSelect(null);
              fitAll();
            }}
          >
            <Maximize2 aria-hidden className="size-4" />
            Ver todas
          </Button>
        ) : null}
        {offshore && hasMainland ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="bg-white shadow-card"
            onClick={() => onSelect(offshore.id)}
          >
            <Palmtree aria-hidden className="size-4" />
            Ver Galápagos
          </Button>
        ) : null}
      </div>
    </div>
  );
}
