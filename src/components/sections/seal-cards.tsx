import { Illustration, illustrationFor } from "@/components/brand/illustrations";
import { SealGlow } from "@/components/brand/icon-seal";
import { Reveal, RevealGroup } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import { cn } from "@/lib/utils/cn";
import type { Feature } from "@/types/domain/shared";

/** Tarjetas de icono centrado en sello, como los productos de la portada. */
export function SealCards({
  id,
  eyebrow,
  title,
  items,
  columns,
  className,
}: {
  id: string;
  eyebrow: string;
  title: string;
  items: Feature[];
  /** Clases de columnas a partir de `sm`, que ya usa dos. */
  columns: string;
  className?: string;
}) {
  if (items.length === 0) return null;
  return (
    <section aria-labelledby={id} className={cn("section-y", className)}>
      <div className="shell flex flex-col gap-10">
        <SectionHeading id={id} eyebrow={eyebrow} title={title} />
        <RevealGroup as="ul" className={cn("grid gap-5 sm:grid-cols-2", columns)}>
          {items.map((item) => (
            <Reveal
              as="li"
              key={item.title}
              className="group relative isolate flex flex-col items-center overflow-hidden rounded-lg border border-surface-200 bg-white px-6 pt-10 pb-8 text-center"
            >
              <SealGlow />
              <Illustration name={illustrationFor(item.icon, "badge")} className="size-28" />
              <h3 className="mt-6 font-display text-xl font-bold text-ink">{item.title}</h3>
              {item.description ? (
                <p className="mt-2 max-w-xs text-sm text-ink-muted">{item.description}</p>
              ) : null}
            </Reveal>
          ))}
        </RevealGroup>
      </div>
    </section>
  );
}
