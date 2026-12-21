import { CheckCircle2, ClipboardList, ExternalLink, Scale } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { Illustration, illustrationFor } from "@/components/brand/illustrations";
import { NEW_TAB } from "@/components/layout/nav-link";
import { PageHeader } from "@/components/layout/page-header";
import { ComplaintFormEmbedLazy } from "@/components/sections/complaints/complaint-form-embed-lazy";
import { SectionHeading } from "@/components/sections/section-heading";
import { Pill } from "@/components/ui/pill";
import { MarkdownProse } from "@/components/ui/prose";
import { COMPLAINTS_FORM_URL } from "@/config/institution";
import { institutionalMetadata } from "@/lib/institutional-pages";
import { withFallback } from "@/lib/strapi/fallback";
import { mapComplaintsPage } from "@/mappers/support.mapper";
import { getComplaintsPage } from "@/services/support.service";

const PATH = "/quejas-reclamos";

const loadPage = () =>
  withFallback(getComplaintsPage, mapComplaintsPage({ id: 0, documentId: "" }), "complaints-page");

export const generateMetadata = (): Promise<Metadata> => institutionalMetadata(loadPage, PATH);

export default async function ComplaintsPage() {
  const page = await loadPage();

  return (
    <>
      <PageHeader
        variant="plain"
        crumbs={[{ name: page.header.title, path: PATH }]}
        header={{
          ...page.header,
          links: [
            { label: "Ir al formulario", href: "#formulario", external: false, variant: "primary" },
          ],
        }}
      />

      <section className="shell grid items-start gap-10 section-y lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:gap-14">
        <aside className="flex flex-col gap-10 lg:sticky lg:top-24">
          {page.steps.length ? (
            <div className="flex flex-col gap-5">
              <h2 className="font-display text-display-sm text-ink">Cómo funciona</h2>
              <ol className="flex flex-col gap-5">
                {page.steps.map((step, i) => (
                  <li key={step.title} className="flex gap-4">
                    <span
                      aria-hidden
                      className="flex size-9 shrink-0 items-center justify-center rounded-full bg-brand-50 font-display font-bold text-brand-700 tabular"
                    >
                      {i + 1}
                    </span>
                    <div className="flex flex-col gap-1">
                      <h3 className="font-display text-base font-bold text-ink">{step.title}</h3>
                      {step.description ? (
                        <p className="text-sm text-ink-muted">{step.description}</p>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ol>
              {page.maxResponseDays ? (
                <Pill tone="yellow" className="self-start">
                  Respuesta en máximo {page.maxResponseDays} días hábiles
                </Pill>
              ) : null}
            </div>
          ) : null}

          <div className="flex flex-col gap-4 rounded-lg bg-surface-50 p-6">
            <h2 className="flex items-center gap-2 font-display text-lg font-bold text-ink">
              <ClipboardList aria-hidden className="size-5 text-brand-600" />
              Ten a la mano
            </h2>
            <ul className="flex flex-col gap-3 text-sm text-ink">
              {[
                "Tu nombre, cédula y teléfono de contacto",
                "Tu número de socio, si lo tienes (es opcional)",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-600" />
                  {item}
                </li>
              ))}
              <li className="flex items-start gap-2">
                <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-600" />
                <span>
                  La{" "}
                  <Link
                    href="/agencias"
                    target="_blank"
                    className="font-semibold text-brand-700 underline"
                  >
                    agencia<span className="sr-only">{NEW_TAB}</span>
                  </Link>{" "}
                  y los datos de la persona que te atendió
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 aria-hidden className="mt-0.5 size-4 shrink-0 text-brand-600" />
                El detalle de lo que ocurrió
              </li>
            </ul>
            <p className="border-t border-surface-200 pt-4 text-sm text-ink-muted">
              La pregunta de sugerencia también es obligatoria. Si no tienes ninguna, escribe
              «Ninguna».
            </p>
          </div>
        </aside>

        <div
          id="formulario"
          className="scroll-mt-24 overflow-hidden rounded-xl border border-surface-200 bg-white shadow-card"
        >
          <div className="flex flex-col gap-3 bg-brand-900 p-5 text-white sm:flex-row sm:items-center sm:justify-between lg:p-6">
            <div className="flex flex-col gap-1">
              <h2 className="font-display text-xl font-bold">Cuéntanos qué pasó</h2>
              <p className="text-sm text-white/80">8 preguntas · No necesitas cuenta de Google</p>
            </div>
            <a
              href={COMPLAINTS_FORM_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-accent-500 underline underline-offset-4 focus-visible:focus-ring"
            >
              Abrir en otra pestaña
              <ExternalLink aria-hidden className="size-4" />
              <span className="sr-only">{NEW_TAB}</span>
            </a>
          </div>
          <ComplaintFormEmbedLazy maxResponseDays={page.maxResponseDays} />
          <p className="border-t border-surface-200 bg-surface-50 p-4 text-caption text-ink-muted">
            Este formulario funciona con Google Forms: tus respuestas se guardan en ese servicio y
            las revisa la cooperativa.
          </p>
        </div>
      </section>

      {page.alternativeChannels.length || page.legalBasis ? (
        <section aria-labelledby="otros-canales" className="bg-surface-50 section-y">
          <div className="shell flex flex-col gap-10">
            <SectionHeading
              id="otros-canales"
              eyebrow="Otros canales"
              title="¿Prefieres hablar con nosotros?"
            />
            {page.alternativeChannels.length ? (
              <ul className="grid gap-5 md:grid-cols-3">
                {page.alternativeChannels.map((channel) => (
                  <li
                    key={channel.title}
                    className="flex flex-col gap-3 rounded-lg border border-surface-200 bg-white p-6"
                  >
                    <Illustration
                      name={illustrationFor(channel.icon, "support")}
                      className="size-16"
                    />
                    <h3 className="font-display text-lg font-bold text-ink">{channel.title}</h3>
                    {channel.description ? (
                      <p className="text-sm break-words text-ink-muted">{channel.description}</p>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : null}
            {page.legalBasis ? (
              <div className="flex items-start gap-3 border-t border-surface-200 pt-8">
                <Scale aria-hidden className="mt-1 size-5 shrink-0 text-brand-600" />
                <MarkdownProse source={page.legalBasis} className="max-w-3xl" />
              </div>
            ) : null}
          </div>
        </section>
      ) : null}
    </>
  );
}
