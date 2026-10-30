"use client";

import { ArrowRight, X } from "lucide-react";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import type { Announcement } from "@/types/domain/site";

/** Hash corto y estable del texto: si el mensaje cambia, la barra vuelve a aparecer. */
export function announcementKey(text: string): string {
  let hash = 5381;
  for (let i = 0; i < text.length; i++) hash = ((hash << 5) + hash + text.charCodeAt(i)) | 0;
  return `kw-announcement-${(hash >>> 0).toString(36)}`;
}

const ELEMENT_ID = "kw-announcement";
const CHANGE_EVENT = "kw-announcement-change";

function isDismissed(key: string): boolean {
  try {
    return localStorage.getItem(key) === "1";
  } catch {
    // Almacenamiento bloqueado: la barra simplemente se muestra.
    return false;
  }
}

function subscribe(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(CHANGE_EVENT, onChange);
  };
}

/**
 * Franja superior desde `site-settings.announcement`. Cerrable; el cierre se recuerda en
 * `localStorage` por mensaje.
 *
 * Un script en línea la oculta antes del primer pintado si ya se cerró: esperar a la
 * hidratación provocaría que la barra apareciera y saltara el layout en cada visita.
 */
export function AnnouncementBar({ announcement }: { announcement: Announcement }) {
  const key = announcementKey(announcement.text);
  const dismissed = useSyncExternalStore(
    subscribe,
    () => isDismissed(key),
    () => false,
  );

  if (dismissed) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(key, "1");
    } catch {}
    window.dispatchEvent(new Event(CHANGE_EVENT));
  };

  return (
    <>
      <div id={ELEMENT_ID} className="relative bg-brand-900 text-white" suppressHydrationWarning>
        <div className="shell flex min-h-9 items-center justify-center gap-2 py-1.5 pr-12 text-center text-sm">
          {announcement.href ? (
            <Link
              href={announcement.href}
              className="group inline-flex items-center gap-2 rounded-sm font-medium underline-offset-4 hover:underline focus-visible:focus-ring"
            >
              <span>{announcement.text}</span>
              <ArrowRight
                aria-hidden
                className="size-4 shrink-0 text-accent-500 transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          ) : (
            <p className="font-medium">{announcement.text}</p>
          )}
        </div>
        <button
          type="button"
          onClick={dismiss}
          className="absolute top-1/2 right-2 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-full text-white/80 transition-colors hover:bg-white/10 hover:text-white focus-visible:focus-ring"
        >
          <X aria-hidden className="size-4" />
          <span className="sr-only">Cerrar aviso</span>
        </button>
      </div>
      <script
        dangerouslySetInnerHTML={{
          __html: `try{if(localStorage.getItem(${JSON.stringify(key)})==="1")document.getElementById("${ELEMENT_ID}").hidden=true}catch(e){}`,
        }}
      />
    </>
  );
}
