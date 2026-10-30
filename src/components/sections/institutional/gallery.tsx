"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import Image from "next/image";
import { useRef, useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import type { Image as CmsImage } from "@/types/domain/shared";

/** Desplazamiento horizontal mínimo (px) para que un gesto cuente como deslizar. */
const SWIPE_PX = 50;

/**
 * Galería en rejilla con visor a pantalla completa: flechas del teclado, botones y gesto
 * de deslizar para pasar de foto; Esc o el botón cierran (los da `Dialog`).
 */
export function Gallery({ images, label }: { images: readonly CmsImage[]; label: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const touchX = useRef<number | null>(null);
  if (images.length === 0) return null;

  const go = (delta: number) =>
    setOpen((i) => (i === null ? i : (i + delta + images.length) % images.length));
  const current = open === null ? null : images[open];

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {images.map((img, i) => (
          <li key={img.src} className={i === 0 && images.length > 2 ? "col-span-2 row-span-2" : ""}>
            <button
              type="button"
              onClick={() => setOpen(i)}
              aria-label={`Ampliar foto ${i + 1} de ${images.length}${img.alt ? `: ${img.alt}` : ""}`}
              className="group relative block aspect-square size-full overflow-hidden rounded-lg bg-surface-100 focus-visible:focus-ring focus-visible:outline-none"
            >
              <Image
                src={img.src}
                alt=""
                fill
                sizes={i === 0 ? "(min-width: 640px) 40vw, 100vw" : "(min-width: 640px) 20vw, 50vw"}
                className="object-cover transition-transform duration-500 ease-out-soft group-hover:scale-105"
              />
            </button>
          </li>
        ))}
      </ul>

      <Dialog open={open !== null} onOpenChange={(o) => !o && setOpen(null)}>
        <DialogContent
          title={label}
          description={open !== null ? `Foto ${open + 1} de ${images.length}` : undefined}
          className="max-w-5xl"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") go(1);
            if (e.key === "ArrowLeft") go(-1);
          }}
          onTouchStart={(e) => (touchX.current = e.touches[0]?.clientX ?? null)}
          onTouchEnd={(e) => {
            const start = touchX.current;
            const end = e.changedTouches[0]?.clientX;
            touchX.current = null;
            if (start === null || end === undefined || Math.abs(end - start) < SWIPE_PX) return;
            go(end < start ? 1 : -1);
          }}
        >
          {current ? (
            <figure className="flex flex-col gap-3">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md bg-surface-100">
                <Image
                  src={current.src}
                  alt={current.alt}
                  fill
                  sizes="(min-width: 1024px) 64rem, 100vw"
                  className="object-contain"
                />
              </div>
              {current.alt ? (
                <figcaption className="text-sm text-ink-muted">{current.alt}</figcaption>
              ) : null}
            </figure>
          ) : null}
          {images.length > 1 ? (
            <div className="flex justify-between gap-3">
              <button type="button" onClick={() => go(-1)} className={NAV}>
                <ChevronLeft aria-hidden className="size-5" /> Anterior
              </button>
              <button type="button" onClick={() => go(1)} className={NAV}>
                Siguiente <ChevronRight aria-hidden className="size-5" />
              </button>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </>
  );
}

const NAV =
  "inline-flex items-center gap-1 rounded-pill border border-brand-600 px-4 py-2 font-display text-sm font-semibold text-brand-700 hover:bg-brand-50 focus-visible:focus-ring";
