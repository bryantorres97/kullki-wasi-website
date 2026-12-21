import { SectionSlant } from "@/components/brand/section-slant";
import { CountUp } from "@/components/motion/count-up";
import { Reveal, RevealGroup } from "@/components/motion/reveal";
import { FIGURES_AS_OF } from "@/config/institution";
import type { TrustFigure } from "@/lib/home";
import { resolveIcon } from "@/lib/icons";

const asOf = new Intl.DateTimeFormat("es-EC", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/**
 * Banda oscura con las cifras institucionales. Los valores llegan ya resueltos desde código
 * (`trustFigures`), nunca desde un campo libre del CMS.
 */
export function TrustStats({
  figures,
  bleed,
}: {
  figures: TrustFigure[];
  /** `bottom` si la sección siguiente tiene fondo propio y reserva el corte con `pt-slant`. */
  bleed?: "bottom";
}) {
  return (
    <SectionSlant tone="dark" pattern="glow" cut="both" bleed={bleed} aria-labelledby="cifras">
      <h2 id="cifras" className="sr-only">
        Kullki Wasi en cifras
      </h2>
      <RevealGroup as="ul" className="grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
        {figures.map((figure) => {
          const Icon = resolveIcon(figure.icon);
          return (
            <Reveal
              as="li"
              key={figure.key}
              className="flex flex-col gap-3 border-l-2 border-accent-500 pl-5"
            >
              <Icon aria-hidden className="size-7 text-accent-500" strokeWidth={1.75} />
              <CountUp
                value={figure.value}
                className="font-display text-display-lg font-extrabold whitespace-nowrap text-accent-500 tabular"
              />
              <span className="text-body-lg font-medium text-white">{figure.label}</span>
            </Reveal>
          );
        })}
      </RevealGroup>
      <p className="mt-12 text-caption text-white/70">
        Datos institucionales al {asOf.format(new Date(FIGURES_AS_OF))}.
      </p>
    </SectionSlant>
  );
}
