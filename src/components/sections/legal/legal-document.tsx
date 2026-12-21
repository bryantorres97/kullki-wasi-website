import { FileClock } from "lucide-react";
import { PageHeader } from "@/components/layout/page-header";
import { PrintButton } from "@/components/ui/print-button";
import { MarkdownProse } from "@/components/ui/prose";
import { EMAIL, LEGAL_NAME, PHONES } from "@/config/institution";
import { formatDate } from "@/lib/format";
import { isLegalDraft } from "@/lib/legal";
import { headings } from "@/lib/markdown";
import type { LegalPage } from "@/types/domain/support";

/** Con menos apartados el índice ocupa más de lo que ayuda. */
const MIN_HEADINGS = 3;

const linkClass =
  "font-semibold text-brand-700 underline underline-offset-4 focus-visible:focus-ring";

/** Plantilla de las páginas legales: índice, texto del CMS e impresión en A4. */
export function LegalDocument({ page, path }: { page: LegalPage; path: string }) {
  const draft = isLegalDraft(page.body);
  const index = draft ? [] : headings(page.body);

  return (
    <>
      <PageHeader
        variant="plain"
        crumbs={[{ name: page.title, path }]}
        header={{
          eyebrow: "Información legal",
          title: page.title,
          intro:
            !draft && page.updatedOn
              ? `Última actualización: ${formatDate(page.updatedOn)}`
              : undefined,
          links: [],
        }}
      />

      <div className="shell section-y print:py-6">
        {draft ? (
          <div className="flex max-w-3xl flex-col gap-4 rounded-xl border border-surface-200 bg-surface-50 p-6 lg:p-8">
            <FileClock aria-hidden className="size-10 text-brand-600" />
            <h2 className="font-display text-display-sm text-ink">Documento en revisión</h2>
            <p className="text-ink-muted">
              {LEGAL_NAME} está revisando este documento y lo publicará aquí. Si necesitas esta
              información, llámanos al{" "}
              <a href={`tel:${PHONES.mainE164}`} className={linkClass}>
                {PHONES.main}
              </a>{" "}
              o escríbenos a{" "}
              <a href={`mailto:${EMAIL}`} className={linkClass}>
                {EMAIL}
              </a>
              .
            </p>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_280px] lg:gap-16 print:block">
            <div className="flex flex-col gap-6 lg:sticky lg:top-28 lg:col-start-2 lg:row-start-1 lg:self-start print:hidden">
              {index.length >= MIN_HEADINGS ? (
                <nav aria-labelledby="indice" className="flex flex-col gap-3">
                  <h2 id="indice" className="font-display font-bold text-ink">
                    En este documento
                  </h2>
                  <ol className="flex flex-col gap-1 border-l-2 border-surface-200">
                    {index.map((heading) => (
                      <li key={heading.id}>
                        <a
                          href={`#${heading.id}`}
                          className="block py-1.5 pl-4 text-sm text-ink-muted hover:text-brand-700 hover:underline focus-visible:focus-ring"
                        >
                          {heading.title}
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              ) : null}
              <PrintButton className="self-start" />
            </div>
            <MarkdownProse
              source={page.body}
              headingIds={new Map(index.map((heading) => [heading.line, heading.id]))}
              className="lg:col-start-1 lg:row-start-1"
            />
          </div>
        )}
      </div>
    </>
  );
}
