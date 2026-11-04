"use client";

import { CheckCircle2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { NEW_TAB } from "@/components/layout/nav-link";
import { Skeleton } from "@/components/ui/misc";
import { COMPLAINTS_FORM_URL } from "@/config/institution";
import { cn } from "@/lib/utils/cn";

/** Sin señal del iframe en este tiempo, se ofrece abrir el formulario aparte. */
const SLOW_LOAD_MS = 15_000;

/**
 * Formulario de Google incrustado. Su origen no permite medirlo ni leerlo, así que:
 * - el alto es fijo, medido con el formulario real (ver `FORM_HEIGHT`);
 * - cada envío se deduce de la navegación del iframe: formulario → confirmación → «Enviar
 *   otra respuesta» → formulario. Un número par de cargas significa confirmación en pantalla.
 *
 * Se monta solo en el navegador: el `load` de un iframe del HTML inicial puede llegar antes
 * de hidratar y el conteo quedaría desfasado.
 */
export function ComplaintFormEmbed({ maxResponseDays }: { maxResponseDays?: number }) {
  const [loads, setLoads] = useState(0);
  const [slow, setSlow] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const confirming = loads > 0 && loads % 2 === 0;

  useEffect(() => {
    if (loads > 0) return;
    const timer = window.setTimeout(() => setSlow(true), SLOW_LOAD_MS);
    return () => window.clearTimeout(timer);
  }, [loads]);

  // El botón Enviar queda al final de un iframe muy alto y la respuesta aparece arriba.
  useEffect(() => {
    if (loads > 1) container.current?.scrollIntoView({ block: "start" });
  }, [loads]);

  return (
    <div ref={container} className="relative scroll-mt-24">
      {confirming ? (
        <div role="status" className="flex items-start gap-3 bg-brand-50 p-5 text-ink lg:p-6">
          <CheckCircle2 aria-hidden className="mt-0.5 size-6 shrink-0 text-brand-600" />
          <div className="flex flex-col gap-1">
            <p className="font-display text-lg font-bold">¿Ves el mensaje de confirmación?</p>
            <p className="text-sm">
              Entonces tu caso quedó registrado. Te contactaremos al teléfono que indicaste
              {maxResponseDays ? ` en un plazo máximo de ${maxResponseDays} días hábiles` : ""}.
            </p>
          </div>
        </div>
      ) : null}

      {loads === 0 ? (
        <div role="status" className="absolute inset-x-0 top-0 flex flex-col gap-4 p-4 lg:p-6">
          <span className="sr-only">Cargando el formulario</span>
          <Skeleton className="h-28 rounded-md" />
          <Skeleton className="h-40 rounded-md" />
          <Skeleton className="h-28 rounded-md" />
          <Skeleton className="h-28 rounded-md" />
          {slow ? (
            <p className="rounded-md bg-surface-100 p-4 text-sm text-ink">
              El formulario está tardando más de lo normal.{" "}
              <a
                href={COMPLAINTS_FORM_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-brand-700 underline"
              >
                Ábrelo aquí<span className="sr-only">{NEW_TAB}</span>
              </a>
              .
            </p>
          ) : null}
        </div>
      ) : null}

      <iframe
        src={`${COMPLAINTS_FORM_URL}?embedded=true`}
        title="Formulario de quejas y reclamos"
        onLoad={() => setLoads((n) => n + 1)}
        className={cn(
          "block w-full transition-opacity duration-300",
          loads === 0 && "opacity-0",
          // Alto real + margen: 2429 px en la columna de 286 (pantalla de 320), 2150 en la de 358
          // y 1878 en la de 640. Las respuestas largas y los errores de validación hacen crecer
          // el formulario; entonces se desplaza dentro del iframe.
          confirming ? "h-96" : "h-[2500px] min-[360px]:h-[2360px] sm:h-[2000px]",
        )}
      />
    </div>
  );
}
