import type { Metadata } from "next";
import { PageHeader } from "@/components/layout/page-header";
import { AgencyFinder } from "@/components/sections/agencies/agency-finder";
import { JsonLd } from "@/components/seo/json-ld";
import { PHONES } from "@/config/institution";
import { provincesOf } from "@/lib/agencies";
import { pageMetadata } from "@/lib/seo/metadata";
import { branchesSchema } from "@/lib/seo/structured-data";
import { withFallback } from "@/lib/strapi/fallback";
import { getAgencies } from "@/services/agency.service";

const PATH = "/agencias";
const TITLE = "Estamos cerca de ti";

export const metadata: Metadata = pageMetadata({
  title: "Agencias",
  description:
    "Encuentra tu agencia Kullki Wasi por región, provincia o ciudad: dirección, teléfono, mapa y enlace a Google Maps.",
  path: PATH,
});

export default async function AgenciesPage() {
  const agencies = await withFallback(getAgencies, [], "agencias");
  const provinces = provincesOf(agencies).length;

  return (
    <>
      <PageHeader
        variant="plain"
        crumbs={[{ name: "Agencias", path: PATH }]}
        header={{
          eyebrow: "Agencias",
          title: TITLE,
          intro: agencies.length
            ? `${agencies.length} agencias en ${provinces} provincias del Ecuador. Busca la tuya y ábrela en el mapa.`
            : undefined,
          links: [],
        }}
      />
      {agencies.length ? (
        <>
          <AgencyFinder agencies={agencies} />
          <JsonLd data={branchesSchema(agencies)} />
        </>
      ) : (
        <section className="shell section-y">
          <div className="flex flex-col gap-3 rounded-lg border border-dashed border-surface-400 p-8">
            <p className="font-display text-xl font-bold text-ink">
              No pudimos cargar las agencias
            </p>
            <p className="text-ink-muted">
              Inténtalo de nuevo en unos minutos o llámanos al{" "}
              <a href={`tel:${PHONES.mainE164}`} className="font-semibold text-brand-700 underline">
                {PHONES.main}
              </a>
              .
            </p>
          </div>
        </section>
      )}
    </>
  );
}
