import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { SectionSlant } from "@/components/brand/section-slant";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils/cn";
import type { CtaBand as CtaBandData } from "@/types/domain/shared";

/**
 * Banda de cierre (`shared.cta-band`). Verde y oscura con corte diagonal superior; amarilla
 * plana. Va justo antes del pie, así que no corta por abajo.
 */
export function CtaBand({
  band,
  bleed = false,
}: {
  band: CtaBandData;
  /** Sube sobre la sección anterior, que debe reservar el corte con `pb-slant`. */
  bleed?: boolean;
}) {
  const yellow = band.tone === "yellow";
  const content = (
    <Reveal className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
      <div className="flex max-w-2xl flex-col gap-3">
        <h2 className={cn("text-display-md", yellow ? "text-ink" : "text-white")}>{band.title}</h2>
        {band.text ? (
          <p className={cn("text-body-lg", yellow ? "text-ink" : "text-white/90")}>{band.text}</p>
        ) : null}
      </div>
      {band.links.length ? (
        <div className="flex flex-wrap gap-3">
          {band.links.map((link, i) => {
            const variant = yellow
              ? i === 0
                ? "primary"
                : "outline"
              : i === 0
                ? "accent"
                : "outline-light";
            return (
              <Button
                key={`${link.href}-${link.label}`}
                asChild
                size="lg"
                variant={variant}
                icon={i === 0 ? <ArrowRight /> : undefined}
              >
                {link.external ? (
                  <a href={link.href} target="_blank" rel="noopener noreferrer">
                    {link.label}
                    <span className="sr-only"> (abre en otra pestaña)</span>
                  </a>
                ) : (
                  <Link href={link.href}>{link.label}</Link>
                )}
              </Button>
            );
          })}
        </div>
      ) : null}
    </Reveal>
  );

  if (yellow) {
    return (
      <section className="bg-accent-500 section-y">
        <div className="shell">{content}</div>
      </section>
    );
  }

  return (
    <SectionSlant
      tone={band.tone === "dark" ? "dark" : "green"}
      cut="top"
      pattern="mountain"
      bleed={bleed ? "top" : undefined}
    >
      {content}
    </SectionSlant>
  );
}
