import Image from "next/image";
import Link from "next/link";
import { Eyebrow } from "@/components/brand/eyebrow";
import { Button } from "@/components/ui/button";
import type { Promo } from "@/types/domain/home";

/**
 * Campaña con vigencia (becas, rifas). La página decide si está vigente con
 * `isPromoActive`; aquí solo se pinta.
 */
export function PromoSpotlight({ promo }: { promo: Promo }) {
  return (
    <section aria-labelledby="promocion" className="section-y pt-0">
      <div className="shell">
        <article className="grid overflow-hidden rounded-lg border-t-[6px] border-accent-500 bg-white shadow-card md:grid-cols-2">
          {promo.image ? (
            <div className="relative aspect-[16/10] bg-surface-100 md:aspect-auto md:min-h-80">
              <Image
                src={promo.image.src}
                alt={promo.image.alt}
                fill
                sizes="(min-width: 768px) 50vw, 100vw"
                className="object-cover"
              />
            </div>
          ) : null}
          <div className="flex flex-col justify-center gap-4 p-8 lg:p-12">
            <Eyebrow>Campaña vigente</Eyebrow>
            <h2 id="promocion" className="text-display-md text-ink">
              {promo.title}
            </h2>
            {promo.text ? <p className="text-body-lg text-ink-muted">{promo.text}</p> : null}
            {promo.links.length ? (
              <div className="flex flex-wrap gap-3 pt-2">
                {promo.links.map((link, i) => (
                  <Button key={link.href} asChild variant={i === 0 ? "primary" : "outline"}>
                    {link.external ? (
                      <a href={link.href} target="_blank" rel="noopener noreferrer">
                        {link.label}
                        <span className="sr-only"> (abre en otra pestaña)</span>
                      </a>
                    ) : (
                      <Link href={link.href}>{link.label}</Link>
                    )}
                  </Button>
                ))}
              </div>
            ) : null}
          </div>
        </article>
      </div>
    </section>
  );
}
