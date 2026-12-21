import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { Illustration, illustrationFor } from "@/components/brand/illustrations";
import { Pill } from "@/components/ui/pill";
import { productFigure, productTitleTransition } from "@/lib/products";
import { cn } from "@/lib/utils/cn";
import type { Product } from "@/types/domain/product";

/**
 * Tarjeta de catálogo. Con logo del producto (cuentas de ahorro), el logo manda sobre la
 * foto: son piezas de marca hechas para reconocerse. Sin logo, foto de portada; sin nada,
 * el icono del producto sobre verde 50.
 */
export function ProductCard({
  product,
  headingLevel = 3,
  layout = "card",
}: {
  product: Product;
  headingLevel?: 2 | 3;
  /** `wide`: imagen y texto lado a lado a todo el ancho, para una categoría de un solo producto. */
  layout?: "card" | "wide";
}) {
  const wide = layout === "wide";
  const sizes = wide
    ? "(min-width: 768px) 40vw, 90vw"
    : "(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 90vw";
  const figure = productFigure(product);
  const Heading = `h${headingLevel}` as const;

  return (
    <article
      className={cn(
        "group relative flex h-full flex-col overflow-hidden rounded-lg border border-surface-200 bg-white transition-[transform,box-shadow] duration-300 ease-out-soft hover:-translate-y-1 hover:shadow-card has-[a:focus-visible]:focus-ring",
        wide && "md:grid md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]",
      )}
    >
      <div
        className={cn(
          "relative aspect-[16/10] overflow-hidden",
          wide && "md:aspect-auto md:min-h-64",
          product.logo ? "bg-brand-50" : "bg-surface-100",
        )}
      >
        {product.logo ? (
          <Image
            src={product.logo.src}
            alt=""
            fill
            sizes={sizes}
            className="object-contain p-8 transition-transform duration-500 ease-out-soft group-hover:scale-105"
          />
        ) : product.cover ? (
          <Image
            src={product.cover.src}
            alt=""
            fill
            sizes={sizes}
            className="object-cover transition-transform duration-500 ease-out-soft group-hover:scale-105"
          />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center bg-glow">
            <Illustration
              name={illustrationFor(product.icon, "savings")}
              className="size-28 transition-transform duration-500 ease-out-soft group-hover:scale-105"
            />
          </span>
        )}
        {figure ? (
          <Pill tone="yellow" seal className="absolute bottom-3 left-3 tabular">
            {figure.value}
            {figure.suffix ? ` ${figure.suffix}` : ""}
          </Pill>
        ) : null}
      </div>
      <div className={cn("flex flex-1 flex-col gap-2 p-6", wide && "md:justify-center md:p-10")}>
        <Heading className="font-display text-lg font-bold text-ink">
          <Link
            href={product.href}
            className="group-hover:text-brand-700 after:absolute after:inset-0 focus-visible:outline-none"
          >
            {/* Mismo nombre que el H1 de la ficha: el título viaja de la tarjeta a la cabecera. */}
            <ViewTransition
              name={productTitleTransition(product.href)}
              share="morph"
              default="none"
            >
              <span className="inline-block w-fit">{product.name}</span>
            </ViewTransition>
          </Link>
        </Heading>
        {(product.tagline ?? product.summary) ? (
          <p className="line-clamp-3 text-sm text-ink-muted">
            {product.tagline ?? product.summary}
          </p>
        ) : null}
        <span
          aria-hidden
          className="mt-auto inline-flex items-center gap-1.5 pt-2 font-display text-sm font-semibold text-brand-600"
        >
          Conocer más
          <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
        </span>
      </div>
    </article>
  );
}
