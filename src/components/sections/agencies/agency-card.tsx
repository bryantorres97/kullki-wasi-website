import { Clock, ExternalLink, LocateFixed, MapPin, MessageCircle, Phone } from "lucide-react";
import { NEW_TAB } from "@/components/layout/nav-link";
import { Button } from "@/components/ui/button";
import { Pill } from "@/components/ui/pill";
import { TYPE_LABELS, ZONE_LABELS, formatDistance } from "@/lib/agencies";
import { cn } from "@/lib/utils/cn";
import type { Agency } from "@/types/domain/agency";

export type AgencyLayout = "grid" | "list";

/**
 * Ficha de agencia. En cuadrícula se apila; en lista ocupa una fila (nombre, datos y
 * acciones en columnas desde `md`). La elegida en el mapa se resalta en verde.
 */
export function AgencyCard({
  agency,
  km,
  selected,
  onShowOnMap,
  layout = "grid",
}: {
  agency: Agency;
  layout?: AgencyLayout;
  /** Distancia desde el socio, si compartió su ubicación. */
  km?: number;
  selected: boolean;
  onShowOnMap: () => void;
}) {
  const hasCoords = agency.lat !== undefined && agency.lng !== undefined;

  return (
    <article
      id={`agencia-${agency.slug}`}
      className={cn(
        "flex h-full scroll-mt-28 flex-col gap-4 rounded-lg border bg-white p-5 transition-[border-color,box-shadow,background-color] duration-300 ease-out-soft",
        layout === "list" &&
          "md:grid md:grid-cols-[minmax(0,14rem)_minmax(0,1fr)_auto] md:items-center md:gap-6",
        selected
          ? "border-brand-600 bg-brand-50 shadow-card ring-1 ring-brand-600"
          : "border-surface-200 hover:border-brand-300 hover:shadow-card",
      )}
    >
      <div className="flex flex-col gap-2">
        <h3 className="font-display text-lg font-bold text-ink">{agency.name}</h3>
        <div className="flex flex-wrap items-center gap-2">
          {agency.type !== "agencia" ? (
            <Pill tone="yellow" size="sm">
              {TYPE_LABELS[agency.type]}
            </Pill>
          ) : null}
          {agency.zone ? (
            <Pill tone="soft" size="sm">
              {ZONE_LABELS[agency.zone]}
            </Pill>
          ) : null}
          {km !== undefined ? (
            <Pill tone="outline" size="sm">
              a {formatDistance(km)}
            </Pill>
          ) : null}
        </div>
      </div>

      <ul className="flex flex-col gap-2 text-sm text-ink">
        {agency.address ? (
          <li className="flex items-start gap-2">
            <MapPin aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-600" />
            <span>
              {agency.address}
              {agency.city ? `, ${agency.city}` : ""}
            </span>
          </li>
        ) : null}
        {agency.phone ? (
          <li className="flex items-start gap-2">
            <Phone aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-600" />
            {agency.phoneHref ? (
              <a href={agency.phoneHref} className="font-semibold text-brand-700 underline">
                {agency.phone}
              </a>
            ) : (
              agency.phone
            )}
          </li>
        ) : null}
        {agency.mobilePhone ? (
          <li className="flex items-start gap-2">
            <Phone aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-600" />
            {agency.mobileHref ? (
              <a href={agency.mobileHref} className="font-semibold text-brand-700 underline">
                {agency.mobilePhone}
              </a>
            ) : (
              agency.mobilePhone
            )}
          </li>
        ) : null}
        {agency.whatsapp ? (
          <li className="flex items-start gap-2">
            <MessageCircle aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-600" />
            <a
              href={`https://wa.me/${agency.whatsapp}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-brand-700 underline"
            >
              WhatsApp<span className="sr-only">{NEW_TAB}</span>
            </a>
          </li>
        ) : null}
        {agency.openingHours ? (
          <li className="flex items-start gap-2">
            <Clock aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-600" />
            {agency.openingHours}
          </li>
        ) : null}
      </ul>

      <div
        className={cn(
          "flex flex-wrap gap-2",
          layout === "grid" ? "mt-auto" : "md:flex-col md:items-stretch",
        )}
      >
        {agency.mapsHref ? (
          <Button asChild size="sm" icon={<ExternalLink aria-hidden />}>
            <a href={agency.mapsHref} target="_blank" rel="noopener noreferrer">
              Abrir en Google Maps<span className="sr-only">{NEW_TAB}</span>
            </a>
          </Button>
        ) : null}
        {hasCoords ? (
          <Button
            type="button"
            size="sm"
            variant="outline"
            aria-pressed={selected}
            onClick={onShowOnMap}
          >
            <LocateFixed aria-hidden className="size-4" />
            Ver en el mapa<span className="sr-only"> de {agency.name}</span>
          </Button>
        ) : null}
      </div>
    </article>
  );
}
