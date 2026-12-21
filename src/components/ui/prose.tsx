import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import type { ReactNode } from "react";
import { isRemovedPath } from "@/config/routes";
import { cn } from "@/lib/utils/cn";

/**
 * Estilo de texto largo (Markdown de Strapi, páginas legales). Personaliza
 * `@tailwindcss/typography` con los tokens: enlaces verdes subrayados, marcadores de
 * lista amarillos, titulares en Jost y tablas con cifras tabulares.
 */
export const proseClasses = cn(
  "prose max-w-[68ch] text-ink",
  "[--tw-prose-body:var(--kw-ink)] [--tw-prose-headings:var(--kw-ink)]",
  "[--tw-prose-links:var(--kw-green-600)] [--tw-prose-bold:var(--kw-ink)]",
  "[--tw-prose-bullets:var(--kw-yellow-600)] [--tw-prose-counters:var(--kw-green-700)]",
  "[--tw-prose-quotes:var(--kw-green-900)] [--tw-prose-quote-borders:var(--kw-yellow-500)]",
  "[--tw-prose-hr:var(--kw-stone-200)] [--tw-prose-th-borders:var(--kw-stone-300)] [--tw-prose-td-borders:var(--kw-stone-200)]",
  "prose-headings:font-display prose-headings:tracking-tight",
  "prose-a:font-semibold prose-a:underline-offset-4 hover:prose-a:text-brand-700",
  "prose-table:tabular",
);

export function Prose({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn(proseClasses, className)}>{children}</div>;
}

/**
 * Markdown del CMS. Sin HTML crudo (react-markdown lo ignora por defecto): un editor no
 * puede inyectar scripts ni estilos. Los enlaces externos abren en pestaña nueva.
 */
export function MarkdownProse({
  source,
  className,
  headingIds,
}: {
  source: string;
  className?: string;
  /** Id de cada `h2` según su línea en el Markdown, para enlazarlos desde un índice. */
  headingIds?: ReadonlyMap<number, string>;
}) {
  return (
    <Prose className={className}>
      <Markdown
        remarkPlugins={[remarkGfm]}
        components={{
          h2: ({ node, children }) => (
            <h2 id={headingIds?.get(node?.position?.start.line ?? 0)} className="scroll-mt-28">
              {children}
            </h2>
          ),
          a: ({ href = "", children }) => {
            // Un texto del CMS puede enlazar una sección retirada: queda el texto, sin enlace.
            if (isRemovedPath(href)) return <>{children}</>;
            const external = /^https?:\/\//.test(href);
            return (
              <a
                href={href}
                {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                {children}
                {external ? <span className="sr-only"> (abre en otra pestaña)</span> : null}
              </a>
            );
          },
        }}
      >
        {source}
      </Markdown>
    </Prose>
  );
}
