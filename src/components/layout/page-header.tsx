import Image, { type StaticImageData } from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Eyebrow } from "@/components/brand/eyebrow";
import { MountainLines } from "@/components/brand/mountain-lines";
import { JsonLd } from "@/components/seo/json-ld";
import { Button } from "@/components/ui/button";
import { Breadcrumbs, type Crumb } from "@/components/ui/misc";
import { breadcrumbSchema } from "@/lib/seo/structured-data";
import { cn } from "@/lib/utils/cn";
import type {
  Image as CmsImage,
  Link as CmsLink,
  PageHeader as PageHeaderData,
} from "@/types/domain/shared";

export interface PageHeaderProps {
  header: PageHeaderData;
  /** Miga de pan SIN la portada: se antepone «Inicio». La última es la página actual. */
  crumbs: Crumb[];
  /**
   * `poster` = foto a sangre con velo verde y corte diagonal; `plain` = fondo verde 50 con
   * montañas. Por defecto, `poster` si hay imagen (del CMS o `fallbackPoster`).
   */
  variant?: "poster" | "plain";
  /** Foto local si el editor no subió una (fotografía provisional de `config/photos`). */
  fallbackPoster?: { src: StaticImageData; alt: string };
  /** Columna derecha en escritorio (sello de tasa, cifras); debajo del texto en móvil. */
  aside?: ReactNode;
}

const HOME: Crumb = { name: "Inicio", path: "/" };

/**
 * Cabecera de todas las páginas internas, alimentada por `shared.page-header`. Emite el
 * JSON-LD `BreadcrumbList` con los mismos datos que la miga visible.
 */
export function PageHeader({ header, crumbs, variant, fallbackPoster, aside }: PageHeaderProps) {
  const poster = header.poster ?? fallbackPoster;
  const mode = variant ?? (poster ? "poster" : "plain");
  const trail = [HOME, ...crumbs];
  const dark = mode === "poster" && !!poster;

  return (
    <header
      className={cn(
        "relative isolate overflow-hidden",
        dark
          ? "bg-brand-900 pt-10 pb-[calc(4vw+3.5rem)] text-white slant-bottom lg:pt-14 lg:pb-[calc(4vw+5rem)]"
          : "bg-brand-50 pt-10 pb-14 text-ink lg:pt-14 lg:pb-20",
      )}
    >
      {dark ? (
        <>
          <PosterImage poster={poster} />
          {/* Un solo tono a distinta opacidad: denso bajo el texto, ligero donde están las personas. */}
          <span
            aria-hidden
            className="absolute inset-0 -z-10 bg-brand-900/75 lg:bg-transparent lg:bg-linear-to-r lg:from-brand-900/90 lg:via-brand-900/65 lg:to-brand-900/20"
          />
        </>
      ) : (
        <MountainLines className="pointer-events-none absolute -right-12 bottom-0 -z-10 w-[min(70vw,560px)] text-brand-100" />
      )}

      <div className="shell flex flex-col gap-6">
        <Breadcrumbs items={trail} tone={dark ? "dark" : "light"} />
        <div
          className={cn(
            "flex flex-col gap-6",
            aside && "lg:grid lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:gap-16",
          )}
        >
          <div className="flex flex-col gap-6">
            <div className="flex max-w-3xl flex-col gap-4">
              {header.eyebrow ? (
                <Eyebrow tone={dark ? "light" : "brand"}>{header.eyebrow}</Eyebrow>
              ) : null}
              <h1 className="text-display-lg">{header.title}</h1>
              {header.intro ? (
                <p className={cn("text-body-lg", dark ? "text-white/90" : "text-ink-muted")}>
                  {header.intro}
                </p>
              ) : null}
            </div>
            {header.links.length ? <HeaderLinks links={header.links} dark={dark} /> : null}
          </div>
          {aside}
        </div>
      </div>

      <JsonLd data={breadcrumbSchema(trail)} />
    </header>
  );
}

function PosterImage({ poster }: { poster: CmsImage | { src: StaticImageData; alt: string } }) {
  return (
    <Image
      src={poster.src}
      // Decorativa: el H1 ya dice de qué trata la página y el velo la vuelve textura.
      alt=""
      fill
      priority
      // Es el LCP de las páginas internas. En móvil el velo es uniforme y basta una imagen
      // más pequeña que la pantalla; en escritorio el lado derecho queda casi descubierto,
      // así que la calidad sube a 75.
      sizes="(max-width: 768px) 60vw, 100vw"
      quality={75}
      className="-z-20 object-cover"
    />
  );
}

function HeaderLinks({ links, dark }: { links: CmsLink[]; dark: boolean }) {
  return (
    <div className="flex flex-wrap gap-3">
      {links.map((link, i) => {
        // El primer enlace es la acción principal; el resto, secundarias.
        const variant =
          i === 0 ? (dark ? "accent" : "primary") : dark ? "outline-light" : "outline";
        return (
          <Button key={`${link.href}-${link.label}`} asChild variant={variant}>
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
  );
}

/** Esqueleto de `PageHeader` para los `loading.tsx` de cada grupo de rutas. */
export function PageHeaderSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Cargando"
      className="bg-brand-50 pt-10 pb-14 lg:pt-14 lg:pb-20"
    >
      <div className="shell flex flex-col gap-6">
        <div className="h-4 w-48 animate-pulse rounded-sm bg-brand-100" />
        <div className="flex max-w-3xl flex-col gap-4">
          <div className="h-4 w-32 animate-pulse rounded-sm bg-brand-100" />
          <div className="h-12 w-4/5 animate-pulse rounded-md bg-brand-100" />
          <div className="h-5 w-3/5 animate-pulse rounded-sm bg-brand-100" />
        </div>
      </div>
    </div>
  );
}
