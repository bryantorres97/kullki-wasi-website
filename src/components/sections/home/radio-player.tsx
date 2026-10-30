"use client";

import { LoaderCircle, Pause, Play, Radio } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils/cn";

type Status = "idle" | "loading" | "playing" | "error";

/**
 * Radio Kullki Wasi en vivo con `<audio>` nativo. El stream no se toca hasta que la persona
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
    <section aria-labelledby="radio" className="bg-ink text-white">
      <div className="shell flex flex-col gap-5 py-8 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-full bg-white/10 text-accent-500">
            <Radio aria-hidden className="size-6" />
          </span>
          <div className="flex flex-col">
            <h2 id="radio" className="font-display text-xl font-bold">
              Radio Kullki Wasi
            </h2>
            <p className="flex items-center gap-2 text-sm text-white/80">
              <span
                aria-hidden
                className={cn(
                  "size-2 rounded-full",
                  playing ? "animate-pulse bg-danger" : "bg-white/40",
                )}
              />
              En vivo · música, noticias y educación financiera
            </p>
          </div>
        </div>

        <div className="flex items-center gap-5">
          <Equalizer active={playing} />
          <button
            type="button"
            onClick={toggle}
            aria-pressed={playing}
            className="inline-flex h-12 items-center gap-2 rounded-pill bg-accent-500 px-6 font-display font-semibold text-ink transition-colors hover:bg-accent-600 focus-visible:focus-ring"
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
        </div>
        <p role="status" className={cn("text-sm text-accent-300", status !== "error" && "sr-only")}>
          {status === "error" ? "La transmisión no está disponible en este momento." : ""}
        </p>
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
    <span aria-hidden className="flex h-8 items-end gap-1">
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
