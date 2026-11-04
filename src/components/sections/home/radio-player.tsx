"use client";

import { LoaderCircle, Pause, Play, Radio } from "lucide-react";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { Eyebrow } from "@/components/brand/eyebrow";
import { Reveal } from "@/components/motion/reveal";
import { cn } from "@/lib/utils/cn";

type Status = "idle" | "loading" | "playing" | "error";

/**
 * Tarjeta de Radio Kullki Wasi en vivo con `<audio>` nativo. El stream no se toca hasta que la persona
 * pulsa play (`preload="none"`): ni datos móviles ni conexiones abiertas por defecto.
 */
export function RadioPlayer({ streamUrl }: { streamUrl: string }) {
  const audio = useRef<HTMLAudioElement>(null);
  const [status, setStatus] = useState<Status>("idle");

  useEffect(() => {
    const el = audio.current;
    return () => el?.pause();
  }, []);

  const toggle = async () => {
    const el = audio.current;
    if (!el) return;
    if (status === "playing" || status === "loading") {
      el.pause();
      // Soltar el stream: un directo pausado sigue descargando si se conserva el src.
      el.removeAttribute("src");
      el.load();
      setStatus("idle");
      return;
    }
    el.src = streamUrl;
    setStatus("loading");
    try {
      await el.play();
    } catch {
      setStatus("error");
    }
  };

  const playing = status === "playing";

  return (
    <section aria-labelledby="radio" className="section-y">
      <div className="shell">
        <Reveal className="relative isolate grid overflow-hidden rounded-xl bg-brand-900 text-white shadow-card md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <span aria-hidden className="pointer-events-none absolute inset-0 -z-10 bg-glow-dark" />

          {/* Foto de estudio virada a verde: el original (azules y violetas) choca con la marca. */}
          <div className="relative min-h-56 overflow-hidden bg-brand-700 md:min-h-full">
            <Image
              src="/images/radio/estudio.png"
              alt=""
              fill
              sizes="(min-width: 768px) 40vw, 100vw"
              className={cn(
                "object-cover photo-duotone transition-transform duration-[2s] ease-out-soft",
                playing && "scale-105",
              )}
            />
            <span
              aria-hidden
              className="absolute inset-0 bg-linear-to-t from-brand-900/70 to-transparent md:bg-linear-to-r md:from-transparent md:to-brand-900"
            />
            <span className="absolute top-5 left-5 inline-flex animate-float items-center gap-2 rounded-pill bg-white/95 px-4 py-2 font-display text-sm font-bold text-ink shadow-card">
              <span aria-hidden className="relative flex size-2.5">
                <span
                  className={cn(
                    "absolute inset-0 rounded-full bg-danger",
                    playing && "animate-pulse-ring",
                  )}
                />
                <span className="relative size-2.5 rounded-full bg-danger" />
              </span>
              En vivo
            </span>
          </div>

          <div className="flex flex-col gap-5 p-8 lg:p-12">
            <Eyebrow tone="light">Radio en línea</Eyebrow>
            <div className="flex items-center gap-4">
              <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-full bg-white/10 text-accent-500">
                <Radio aria-hidden className="size-7" />
              </span>
              <h2 id="radio" className="text-display-md">
                Radio Kullki Wasi
              </h2>
            </div>
            <p className="max-w-lg text-body-lg text-white/85">
              Música, información y educación financiera las 24 horas. Escúchanos desde cualquier
              lugar, sin descargar nada.
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-6">
              <button
                type="button"
                onClick={toggle}
                aria-pressed={playing}
                className="inline-flex h-14 items-center gap-3 rounded-pill bg-accent-500 px-8 font-display text-lg font-semibold text-ink transition-[background-color,transform] hover:-translate-y-0.5 hover:bg-accent-600 focus-visible:focus-ring"
              >
                {status === "loading" ? (
                  <LoaderCircle aria-hidden className="size-5 animate-spin" />
                ) : playing ? (
                  <Pause aria-hidden className="size-5" />
                ) : (
                  <Play aria-hidden className="size-5" />
                )}
                {playing || status === "loading" ? "Pausar" : "Escuchar en vivo"}
              </button>
              <Equalizer active={playing} />
            </div>
            <p
              role="status"
              className={cn("text-sm text-accent-300", status !== "error" && "sr-only")}
            >
              {status === "error" ? "La transmisión no está disponible en este momento." : ""}
            </p>
          </div>
        </Reveal>
      </div>
      <audio
        ref={audio}
        preload="none"
        onPlaying={() => setStatus("playing")}
        onWaiting={() => setStatus((s) => (s === "idle" ? s : "loading"))}
        onError={() => setStatus((s) => (s === "idle" ? s : "error"))}
      />
    </section>
  );
}

/** Ecualizador decorativo. Con `prefers-reduced-motion` las barras quedan quietas (globals.css). */
function Equalizer({ active }: { active: boolean }) {
  return (
    <span aria-hidden className="flex h-10 items-end gap-1">
      {[0.9, 0.5, 1, 0.7, 0.4].map((h, i) => (
        <span
          key={i}
          className={cn(
            "w-1.5 origin-bottom rounded-pill bg-accent-500",
            active ? "animate-equalizer" : "opacity-40",
          )}
          style={{ height: `${h * 100}%`, animationDelay: `${i * 120}ms` }}
        />
      ))}
    </span>
  );
}
