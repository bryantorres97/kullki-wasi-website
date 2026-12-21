"use client";

import { useReducedMotion } from "motion/react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { getImageProps } from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useState, type KeyboardEvent } from "react";
import { MountainLines } from "@/components/brand/mountain-lines";
import { cn } from "@/lib/utils/cn";
import type { Slide } from "@/types/domain/home";

/** Proporción de los banners de marketing (2846×965) si la imagen no trae medidas. */
const BANNER_RATIO = 2846 / 965;

/**
 * Banners de campaña. Los diseña marketing con el texto, las cifras y hasta el QR dentro de
 * la imagen, así que se muestran completos y sin velo; el titular del CMS va debajo, en la
 * barra de control, como texto real (accesible e indexable) junto al CTA.
 *
 * Avance automático con barras de progreso: cada barra es una animación CSS y el cambio de
 * slide ocurre en su `animationend`, así que pausar es solo `animation-play-state`. Se pausa
 * con hover, con el foco dentro, con la pestaña oculta y con el botón de pausa (WCAG 2.2.2).
 * Con `prefers-reduced-motion` no avanza solo.
 */
export function HeroSlider({ slides, intervalMs }: { slides: Slide[]; intervalMs: number }) {
  const reduceMotion = useReducedMotion();
  const [index, setIndex] = useState(0);
  const [stopped, setStopped] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(false);
  // Las demás diapositivas no se piden hasta que la página termina de cargar: en 4G
  // competían con el banner principal (el LCP) por el ancho de banda.
  const [warm, setWarm] = useState(false);

  const count = slides.length;
  const multiple = count > 1;
  const paused = stopped || hovered || focused || hidden || !!reduceMotion;

  const go = useCallback((to: number) => setIndex(((to % count) + count) % count), [count]);

  useEffect(() => {
    const start = () => setWarm(true);
    if (document.readyState === "complete") {
      const id = window.setTimeout(start, 0);
      return () => window.clearTimeout(id);
    }
    window.addEventListener("load", start, { once: true });
    return () => window.removeEventListener("load", start);
  }, []);

  useEffect(() => {
    const onVisibility = () => setHidden(document.visibilityState === "hidden");
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const onKeyDown = (event: KeyboardEvent) => {
    if (!multiple) return;
    if (event.key === "ArrowRight") go(index + 1);
    else if (event.key === "ArrowLeft") go(index - 1);
    else return;
    event.preventDefault();
  };

  const current = slides[index]!;

  return (
    <section
      aria-roledescription="carrusel"
      aria-label="Campañas destacadas"
      className="relative isolate bg-brand-900 text-white"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      onKeyDown={onKeyDown}
    >
      <div className="relative overflow-hidden">
        {slides.map((slide, i) => (
          <div
            key={i}
            role="group"
            aria-roledescription="diapositiva"
            aria-label={`${i + 1} de ${count}`}
            aria-hidden={i !== index}
            inert={i !== index}
            className={cn(
              "transition-opacity duration-700 ease-out-soft",
              i === 0 ? "relative" : "absolute inset-0",
              i === index ? "z-10 opacity-100" : "z-0 opacity-0",
            )}
          >
            {i === 0 || i === index || warm ? (
              <SlidePicture slide={slide} priority={i === 0} />
            ) : null}
          </div>
        ))}
      </div>

      <div className="relative overflow-hidden">
        <MountainLines className="pointer-events-none absolute -right-10 -bottom-6 w-[min(60vw,460px)] text-white/10" />
        <div className="relative shell flex flex-col gap-5 pt-6 pb-20 lg:flex-row lg:items-center lg:gap-10 lg:pt-7 lg:pb-24">
          <div aria-live={paused ? "polite" : "off"} className="min-w-0 flex-1">
            <p className="font-display text-xl font-bold text-balance lg:text-2xl">
              {current.heading}
            </p>
            {current.subheading ? <p className="mt-1 text-white/85">{current.subheading}</p> : null}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {current.links.slice(0, 2).map((link, i) => (
              <SlideLink key={link.href} link={link} primary={i === 0} />
            ))}
          </div>

          {multiple ? (
            <div className="flex items-center gap-2 lg:ml-4">
              <ControlButton label="Diapositiva anterior" onClick={() => go(index - 1)}>
                <ChevronLeft aria-hidden className="size-5" />
              </ControlButton>
              <ControlButton
                label={stopped ? "Reanudar el carrusel" : "Pausar el carrusel"}
                onClick={() => setStopped((s) => !s)}
              >
                {stopped ? (
                  <Play aria-hidden className="size-4" />
                ) : (
                  <Pause aria-hidden className="size-4" />
                )}
              </ControlButton>
              <ControlButton label="Diapositiva siguiente" onClick={() => go(index + 1)}>
                <ChevronRight aria-hidden className="size-5" />
              </ControlButton>
            </div>
          ) : null}
        </div>

        {multiple ? (
          <div className="absolute inset-x-0 top-0 shell">
            <ol className="flex gap-2 pt-0" aria-label="Elegir diapositiva">
              {slides.map((slide, i) => (
                <li key={i} className="flex-1">
                  <button
                    type="button"
                    onClick={() => go(i)}
                    aria-current={i === index ? "true" : undefined}
                    className="group block w-full py-2 focus-visible:focus-ring"
                  >
                    <span className="sr-only">
                      Ir a la diapositiva {i + 1}: {slide.heading}
                    </span>
                    <span
                      aria-hidden
                      className="block h-1 overflow-hidden rounded-pill bg-white/25 group-hover:bg-white/40"
                    >
                      {i < index ? <span className="block h-full w-full bg-accent-500" /> : null}
                      {i === index ? (
                        <span
                          key={`${index}-${reduceMotion}`}
                          className="block h-full w-full origin-left bg-accent-500"
                          style={
                            reduceMotion
                              ? undefined
                              : {
                                  animation: `kw-progress ${intervalMs}ms linear forwards`,
                                  animationPlayState: paused ? "paused" : "running",
                                }
                          }
                          onAnimationEnd={() => go(index + 1)}
                        />
                      ) : null}
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        ) : null}
      </div>
    </section>
  );
}

/**
 * `<picture>` con la versión móvil si el CMS la tiene. Los banners apaisados en un móvil se
 * leen pequeños; marketing debe subir `imageMobile` cuadrada para cada campaña.
 */
function SlidePicture({ slide, priority }: { slide: Slide; priority: boolean }) {
  const { image, imageMobile } = slide;
  const width = image.width ?? 2846;
  const height = image.height ?? Math.round(width / BANNER_RATIO);
  const common = {
    alt: image.alt || slide.heading,
    priority,
    fetchPriority: priority ? "high" : "low",
  } as const;

  const desktop = getImageProps({ ...common, src: image.src, width, height, sizes: "100vw" }).props;
  const mobile = imageMobile
    ? getImageProps({
        ...common,
        src: imageMobile.src,
        width: imageMobile.width ?? 1080,
        height: imageMobile.height ?? 1080,
        sizes: "100vw",
      }).props
    : null;

  return (
    <picture>
      {/* Con sus medidas, el navegador reserva la proporción de la versión móvil (suele ser
          cuadrada) y el carrusel no salta al cargarla. */}
      {mobile ? (
        <source
          media="(max-width: 639px)"
          srcSet={mobile.srcSet}
          width={mobile.width}
          height={mobile.height}
        />
      ) : null}
      <img {...desktop} alt={desktop.alt} className="block h-auto w-full" />
    </picture>
  );
}

function SlideLink({ link, primary }: { link: Slide["links"][number]; primary: boolean }) {
  const className = cn(
    "group/cta inline-flex h-12 items-center gap-2 rounded-pill px-6 font-display font-semibold transition-colors focus-visible:focus-ring",
    primary
      ? "bg-accent-500 text-ink hover:bg-accent-600"
      : "border-2 border-white/80 text-white hover:bg-white hover:text-brand-900",
  );
  const arrow = (
    <ChevronRight
      aria-hidden
      className="size-4 transition-transform group-hover/cta:translate-x-0.5"
    />
  );
  return link.external ? (
    <a href={link.href} target="_blank" rel="noopener noreferrer" className={className}>
      {link.label}
      {arrow}
      <span className="sr-only"> (abre en otra pestaña)</span>
    </a>
  ) : (
    <Link href={link.href} className={className}>
      {link.label}
      {arrow}
    </Link>
  );
}

function ControlButton({
  label,
  onClick,
  children,
}: {
  label: string;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="inline-flex size-11 items-center justify-center rounded-full border border-white/30 text-white transition-colors hover:bg-white hover:text-brand-900 focus-visible:focus-ring"
    >
      {children}
    </button>
  );
}
