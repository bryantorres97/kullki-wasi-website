"use client";

import { useEffect, useImperativeHandle, useRef, type Ref } from "react";

const SCRIPT_URL = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
/** Nombre del campo oculto que el widget añade al formulario y lee la server action. */
export const TURNSTILE_FIELD = "cf-turnstile-response";

interface TurnstileApi {
  render(el: HTMLElement, options: Record<string, unknown>): string;
  reset(id: string): void;
  remove(id: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let loading: Promise<TurnstileApi> | null = null;

/** Carga el script una sola vez por página, aunque haya varios formularios. */
function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  loading ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () =>
      window.turnstile ? resolve(window.turnstile) : reject(new Error("turnstile"));
    script.onerror = () => {
      loading = null;
      reject(new Error("No se pudo cargar Turnstile"));
    };
    document.head.append(script);
  });
  return loading;
}

export interface TurnstileHandle {
  /** Pide un token nuevo (cada token sirve para un solo envío). */
  reset(): void;
}

/**
 * Verificación anti-bots de Cloudflare en modo explícito: se monta al entrar en pantalla
 * del formulario y deja el token en el campo oculto `cf-turnstile-response`. Sin clave
 * pública configurada no pinta nada (y el servidor rechazará el envío).
 */
export function Turnstile({ ref }: { ref?: Ref<TurnstileHandle> }) {
  const container = useRef<HTMLDivElement>(null);
  const widget = useRef<string | null>(null);
  const siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

  useImperativeHandle(ref, () => ({
    reset: () => {
      if (widget.current) window.turnstile?.reset(widget.current);
    },
  }));

  useEffect(() => {
    if (!siteKey || !container.current) return;
    let cancelled = false;
    loadTurnstile()
      .then((api) => {
        if (cancelled || !container.current) return;
        widget.current = api.render(container.current, {
          sitekey: siteKey,
          language: "es",
          theme: "light",
          "response-field-name": TURNSTILE_FIELD,
        });
      })
      .catch((error) => console.error("[Turnstile]", error));
    return () => {
      cancelled = true;
      if (widget.current) window.turnstile?.remove(widget.current);
      widget.current = null;
    };
  }, [siteKey]);

  if (!siteKey) return null;
  return <div ref={container} className="min-h-[65px]" />;
}
