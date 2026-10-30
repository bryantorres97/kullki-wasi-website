"use client";

import { ArrowRight, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import type { Popup } from "@/types/domain/home";

export const POPUP_DELAY_MS = 1500;
const SMALL_VIEWPORT = "(max-width: 639px)";

/** Clave de sesión por imagen: una campaña nueva vuelve a mostrarse aunque ya se cerrara otra. */
export const popupSessionKey = (popup: Popup) => `kw-popup:${popup.image.src}`;

function alreadySeen(key: string): boolean {
  try {
    return sessionStorage.getItem(key) === "1";
  } catch {
    return false;
  }
}

function markSeen(key: string) {
  try {
    sessionStorage.setItem(key, "1");
  } catch {}
}

/**
 * Popup de campaña: aparece 1,5 s después de cargar, una vez por sesión. En pantallas
 * pequeñas un modal tapa todo, así que se usa un aviso inferior que no bloquea.
 */
export function CampaignDialog({ popup }: { popup: Popup }) {
  const [mode, setMode] = useState<"none" | "dialog" | "banner">("none");
  const key = popupSessionKey(popup);

  useEffect(() => {
    if (alreadySeen(key)) return;
    const timer = window.setTimeout(() => {
      markSeen(key);
      setMode(window.matchMedia(SMALL_VIEWPORT).matches ? "banner" : "dialog");
    }, POPUP_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [key]);

  const close = () => setMode("none");

  if (mode === "banner") {
    return (
      <div
        role="region"
        aria-label="Campaña destacada"
        className="fixed inset-x-3 bottom-3 z-40 flex animate-slide-in-bottom items-center gap-3 rounded-lg bg-brand-900 p-3 text-white shadow-card"
      >
        <div className="relative size-16 shrink-0 overflow-hidden rounded-md">
          <Image src={popup.image.src} alt="" fill sizes="64px" className="object-cover" />
        </div>
        <p className="min-w-0 flex-1 text-sm font-semibold">
          {popup.href ? (
            <Link href={popup.href} onClick={close} className="underline underline-offset-4">
              {popup.image.alt || "Conoce nuestra campaña"}
            </Link>
          ) : (
            popup.image.alt || "Conoce nuestra campaña"
          )}
        </p>
        <button
          type="button"
          onClick={close}
          className="inline-flex size-10 shrink-0 items-center justify-center rounded-full hover:bg-white/10 focus-visible:focus-ring"
        >
          <X aria-hidden className="size-5" />
          <span className="sr-only">Cerrar aviso</span>
        </button>
      </div>
    );
  }

  return (
    <Dialog open={mode === "dialog"} onOpenChange={(open) => !open && close()}>
      <DialogContent
        title={popup.image.alt || "Campaña destacada"}
        hideTitle
        className="max-w-2xl gap-0 overflow-hidden p-0 sm:p-0"
      >
        <div className="relative bg-surface-100">
          <Image
            src={popup.image.src}
            alt={popup.image.alt}
            width={popup.image.width ?? 1200}
            height={popup.image.height ?? 1200}
            sizes="(min-width: 672px) 672px, 100vw"
            className="h-auto max-h-[75dvh] w-full object-contain"
          />
        </div>
        {popup.href ? (
          <div className="flex justify-end bg-white p-4">
            <Link
              href={popup.href}
              onClick={close}
              className="group inline-flex h-11 items-center gap-2 rounded-pill bg-brand-600 px-6 font-display font-semibold text-white hover:bg-brand-700 focus-visible:focus-ring"
            >
              Conocer más
              <ArrowRight
                aria-hidden
                className="size-4 transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}
