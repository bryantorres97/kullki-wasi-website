import { MarkdownProse } from "@/components/ui/prose";
import { cn } from "@/lib/utils/cn";

/**
 * Texto introductorio del listado (`intro` del CMS, Markdown con sus propios H2). Sin
 * texto, no se pinta.
 */
export function CategoryIntro({ intro, className }: { intro?: string; className?: string }) {
  if (!intro) return null;
  return (
    <section aria-label="Presentación" className={cn("shell section-y", className)}>
      <MarkdownProse source={intro} className="max-w-3xl" />
    </section>
  );
}

/** Aviso de catálogo vacío: el CMS no respondió o aún no hay productos publicados. */
export function EmptyCatalog({ what }: { what: string }) {
  return (
    <div className="shell section-y">
      <p role="status" className="max-w-2xl text-body-lg text-ink-muted">
        No pudimos cargar {what} en este momento. Intenta de nuevo en unos minutos o acércate a
        cualquiera de nuestras agencias.
      </p>
    </div>
  );
}
