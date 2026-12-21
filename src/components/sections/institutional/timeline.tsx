import Image from "next/image";
import { Pill } from "@/components/ui/pill";
import { cn } from "@/lib/utils/cn";
import type { Milestone } from "@/types/domain/institutional";

/**
 * Hitos en una línea vertical. En escritorio alternan a izquierda y derecha del eje; en
 * móvil, una sola columna con el eje a la izquierda. El año va en píldora amarilla. Con
 * movimiento permitido, el eje se dibuja al bajar y cada hito aparece al llegar a él.
 */
export function Timeline({ milestones }: { milestones: readonly Milestone[] }) {
  if (milestones.length === 0) return null;
  return (
    <ol className="timeline relative flex flex-col gap-10 before:absolute before:inset-y-2 before:left-4 before:w-0.5 before:origin-top before:bg-brand-300 md:before:left-1/2 md:before:-translate-x-1/2">
      {milestones.map((m, i) => (
        <li
          key={`${m.year}-${m.title}`}
          className={cn(
            "timeline__item relative grid gap-3 pl-12 md:w-1/2 md:pl-0",
            i % 2 === 0 ? "md:pr-12 md:text-right" : "md:ml-auto md:pl-12",
          )}
        >
          <span
            aria-hidden
            className={cn(
              "absolute top-2 left-[0.6875rem] size-3 rounded-full bg-brand-600 ring-4 ring-white",
              i % 2 === 0 ? "md:right-[-0.375rem] md:left-auto" : "md:left-[-0.375rem]",
            )}
          />
          <p className={cn("flex", i % 2 === 0 && "md:justify-end")}>
            <Pill tone="yellow" seal>
              <span className="tabular">{m.year}</span>
            </Pill>
          </p>
          <h3 className="font-display text-xl font-bold text-ink">{m.title}</h3>
          {m.description ? <p className="text-ink-muted">{m.description}</p> : null}
          {m.image ? (
            <div className="relative mt-2 aspect-video overflow-hidden rounded-lg bg-surface-100">
              <Image
                src={m.image.src}
                alt={m.image.alt}
                fill
                sizes="(min-width: 768px) 40vw, 90vw"
                className="object-cover"
              />
            </div>
          ) : null}
        </li>
      ))}
    </ol>
  );
}
