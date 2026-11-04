"use client";

import L, { type Map as LeafletMap, type Marker as LeafletMarker } from "leaflet";
import "leaflet/dist/leaflet.css";
import { ExternalLink, Maximize2, Palmtree } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import { NEW_TAB } from "@/components/layout/nav-link";
import { Button } from "@/components/ui/button";
import { type Coordinates, isOffshore } from "@/lib/agencies";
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

const PIN = L.icon({
  iconUrl: "/brand/map-pin.png",
  iconSize: [34, 46],
  iconAnchor: [17, 46],
  popupAnchor: [0, -42],
});

type LocatedAgency = Agency & Coordinates;

const isLocated = (agency: Agency): agency is LocatedAgency =>
  agency.lat !== undefined && agency.lng !== undefined;

const prefersMotion = () => !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export interface AgencyMapProps {
  agencies: readonly Agency[];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}

/**
 * Mapa de las agencias filtradas. Es complementario: toda su información está en la lista.
 * El encuadre sigue a los filtros y a la agencia elegida. Galápagos queda fuera del encuadre
 * general (encogería el continente) y tiene su propio botón.
 */
export default function AgencyMap({ agencies, selectedId, onSelect }: AgencyMapProps) {
  const [map, setMap] = useState<LeafletMap | null>(null);
  const markers = useRef(new Map<string, LeafletMarker>());

  const located = useMemo(() => agencies.filter(isLocated), [agencies]);
  const offshore = located.find(isOffshore);
  const hasMainland = located.some((agency) => !isOffshore(agency));

  const fitAll = useCallback(() => {
    if (!map || located.length === 0) return;
    const mainland = located.filter((agency) => !isOffshore(agency));
    const points = mainland.length ? mainland : located;
    map.fitBounds(L.latLngBounds(points.map((p): [number, number] => [p.lat, p.lng])), {
      padding: [56, 56],
      maxZoom: AGENCY_ZOOM,
      animate: prefersMotion(),
    });
  }, [map, located]);

  useEffect(() => {
    if (!map) return;
    const selected = located.find((agency) => agency.id === selectedId);
    if (!selected) {
      fitAll();
      return;
    }
    // En móvil el mapa acaba de hacerse visible: Leaflet debe medirse antes de moverse.
    map.invalidateSize();
    map.flyTo([selected.lat, selected.lng], AGENCY_ZOOM, { animate: prefersMotion() });
    markers.current.get(selected.id)?.openPopup();
  }, [map, located, selectedId, fitAll]);

  // El contenedor está oculto en móvil hasta elegir «Mapa»: al aparecer hay que encuadrar.
  useEffect(() => {
    if (!map) return;
    const container = map.getContainer();
    let wasHidden = container.clientWidth === 0;
    const observer = new ResizeObserver(() => {
      const hidden = container.clientWidth === 0;
      if (hidden) {
        wasHidden = true;
        return;
      }
      map.invalidateSize();
      if (wasHidden && selectedId === null) fitAll();
      wasHidden = false;
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [map, selectedId, fitAll]);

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
        {located.map((agency) => (
          <Marker
            key={agency.id}
            position={[agency.lat, agency.lng]}
            icon={PIN}
            title={agency.name}
            alt={agency.name}
            ref={(marker) => {
              if (marker) markers.current.set(agency.id, marker);
              else markers.current.delete(agency.id);
            }}
            eventHandlers={{ click: () => onSelect(agency.id) }}
          >
            <Popup autoPan={false} minWidth={220}>
              <div className="flex flex-col gap-1.5">
                <p className="font-display text-base font-bold text-ink">{agency.name}</p>
                {agency.address ? <p className="text-ink-muted">{agency.address}</p> : null}
                {agency.phone && agency.phoneHref ? (
                  <a href={agency.phoneHref}>{agency.phone}</a>
                ) : null}
                {agency.mobilePhone && agency.mobileHref ? (
                  <a href={agency.mobileHref}>{agency.mobilePhone}</a>
                ) : null}
                {agency.mapsHref ? (
                  <a
                    href={agency.mapsHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1.5"
                  >
                    Abrir en Google Maps
                    <ExternalLink aria-hidden className="size-3.5" />
                    <span className="sr-only">{NEW_TAB}</span>
                  </a>
                ) : null}
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      <div className="absolute top-3 right-3 z-[1000] flex flex-col items-end gap-2">
        {located.length > 1 ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="bg-white"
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
            className="bg-white"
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
