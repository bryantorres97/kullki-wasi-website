import { FolderOpen } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { DocumentList } from "@/components/sections/institutional/document-list";
import { PersonCard } from "@/components/sections/institutional/person-card";
import { SubnavCards } from "@/components/sections/institutional/subnav-cards";
import { SectionHeading } from "@/components/sections/section-heading";
import { MarkdownProse } from "@/components/ui/prose";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { SEPS_SEGMENT } from "@/config/institution";
import { cachedYearsOfService } from "@/lib/clock";
import {
  institutionalMetadata,
  loadGovernancePage,
  moreAboutExcept,
} from "@/lib/institutional-pages";

const PATH = "/nosotros/gobernanza";

export const generateMetadata = (): Promise<Metadata> =>
  institutionalMetadata(loadGovernancePage, PATH);

export default async function GovernancePage() {
  const [page, years] = await Promise.all([loadGovernancePage(), cachedYearsOfService()]);
  const figures = [
    { value: String(years), label: "años de vida institucional" },
    { value: SEPS_SEGMENT, label: "segmento de la SEPS" },
    // Con cero documentos la cifra no informa: se omite.
    ...(page.documents.length
      ? [{ value: String(page.documents.length), label: "documentos públicos" }]
      : []),
  ];

  return (
    <>
      <PageHeader
        header={page.header}
        crumbs={[
          { name: "Nosotros", path: "/nosotros" },
          { name: page.header.title, path: PATH },
        ]}
        variant="plain"
      />

      <section aria-label="Gobernanza en cifras" className="border-b border-surface-200">
        <dl className="shell grid grid-cols-3 gap-4 py-8">
          {figures.map((f) => (
            <div key={f.label} className="flex flex-col gap-1">
              <dt className="order-2 text-sm text-ink-muted">{f.label}</dt>
              <dd className="order-1 font-display text-display-sm font-extrabold text-brand-700 tabular">
                {f.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {page.groups.length ? (
        <section aria-labelledby="estructura" className="section-y">
          <div className="shell flex flex-col gap-10">
            <SectionHeading
              id="estructura"
              eyebrow="Estructura de gobierno"
              title="Quiénes dirigen la cooperativa"
            />
            <Tabs defaultValue={page.groups[0]!.body}>
              <TabsList aria-label="Órganos de gobierno">
                {page.groups.map((g) => (
                  <TabsTrigger key={g.body} value={g.body}>
                    {g.label}
                  </TabsTrigger>
                ))}
              </TabsList>
              {page.groups.map((g) => (
                <TabsContent key={g.body} value={g.body} className="pt-8">
                  <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {g.people.map((person) => (
                      <li key={`${person.name}-${person.role}`}>
                        <PersonCard person={person} />
                      </li>
                    ))}
                  </ul>
                </TabsContent>
              ))}
            </Tabs>
          </div>
        </section>
      ) : null}

      <section aria-label="Documentos de gobierno" className="bg-surface-50 section-y">
        <div className="shell grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16">
          <div className="flex flex-col gap-4">
            {page.intro ? (
              <MarkdownProse source={page.intro} />
            ) : (
              <h2 className="text-display-sm text-ink">Documentos de gobierno</h2>
            )}
          </div>
          {page.documents.length ? (
            <DocumentList documents={page.documents} />
          ) : (
            <div className="flex flex-col items-start gap-4 rounded-lg border border-dashed border-surface-400 bg-white p-8">
              <FolderOpen aria-hidden className="size-8 text-brand-600" />
              <p className="text-ink">
                Estamos preparando la publicación del estatuto, los reglamentos y el código de
                ética.
              </p>
              <p className="text-sm text-ink-muted">
                Mientras tanto, la información financiera y regulatoria está en{" "}
                <Link
                  href="/transparencia"
                  className="font-semibold text-brand-700 underline underline-offset-4"
                >
                  Transparencia
                </Link>
                .
              </p>
            </div>
          )}
        </div>
      </section>

      <SubnavCards title="Conoce más de la cooperativa" items={moreAboutExcept(PATH)} />
    </>
  );
}
