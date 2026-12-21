import { Quote } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import { PageHeader } from "@/components/layout/page-header";
import { DocumentLibrary } from "@/components/sections/documents/document-library";
import { PersonCard } from "@/components/sections/institutional/person-card";
import { SubnavCards } from "@/components/sections/institutional/subnav-cards";
import { SectionHeading } from "@/components/sections/section-heading";
import { Pill } from "@/components/ui/pill";
import { MarkdownProse } from "@/components/ui/prose";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  institutionalMetadata,
  loadDocumentCategories,
  loadGovernancePage,
  moreAboutExcept,
} from "@/lib/institutional-pages";

const PATH = "/nosotros/gobernanza";

export const generateMetadata = (): Promise<Metadata> =>
  institutionalMetadata(loadGovernancePage, PATH);

export default async function GovernancePage() {
  const [page, categories] = await Promise.all([
    loadGovernancePage(),
    loadDocumentCategories("gobernanza"),
  ]);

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

      {page.manager ? (
        <section aria-labelledby="mensaje-gerencia" className="section-y">
          <div className="shell grid items-start gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-16">
            <div className="flex flex-col items-start gap-4">
              {/* 6:7 con anclaje arriba deja fuera la placa con el nombre que trae la foto;
                  el nombre ya va debajo como texto. */}
              {page.manager.photo ? (
                <div className="relative aspect-[6/7] w-full max-w-sm overflow-hidden rounded-xl bg-glow">
                  <Image
                    src={page.manager.photo.src}
                    alt={page.manager.photo.alt}
                    fill
                    sizes="(min-width: 1024px) 24rem, 90vw"
                    className="object-cover object-top"
                  />
                </div>
              ) : null}
              <Pill tone="dark">{page.manager.name}</Pill>
              <Pill tone="yellow" size="sm">
                {page.manager.role}
              </Pill>
            </div>
            <div className="flex flex-col gap-6">
              <h2 id="mensaje-gerencia" className="text-display-md text-ink">
                Mensaje de la gerencia
              </h2>
              <Quote aria-hidden className="size-10 text-accent-500" />
              <MarkdownProse source={page.manager.message} />
            </div>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="documentos" className="bg-surface-50 section-y">
        <div className="shell flex flex-col gap-10">
          <SectionHeading
            id="documentos"
            eyebrow="Documentos"
            title="Documentos institucionales"
            intro={page.intro ? <MarkdownProse source={page.intro} /> : undefined}
          />
          {categories.length ? (
            <DocumentLibrary categories={categories} searchLabel="Buscar en Gobernanza" />
          ) : (
            <p className="text-ink-muted">Los documentos se publicarán en esta sección.</p>
          )}
        </div>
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

      <SubnavCards title="Conoce más de la cooperativa" items={moreAboutExcept(PATH)} />
    </>
  );
}
