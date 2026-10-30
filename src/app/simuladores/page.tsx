import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { SimulatorUnavailable } from "@/components/simulators/primitives";
import { Simulators } from "@/components/simulators/simulators";
import { Skeleton } from "@/components/ui/misc";
import { MarkdownProse } from "@/components/ui/prose";
import { formatDate } from "@/lib/format";
import { pageMetadata } from "@/lib/seo/metadata";
import { withFallback } from "@/lib/strapi/fallback";
import { mapSimulatorsPage } from "@/mappers/simulator.mapper";
import { getRatesConfig } from "@/services/rates.service";
import { getSimulatorsPage } from "@/services/simulator.service";
import type { RatesResult } from "@/types/domain/rates";

const PATH = "/simuladores";
const RATES_UNAVAILABLE: RatesResult = { available: false, reason: "CMS no disponible" };

const loadPage = () =>
  withFallback(getSimulatorsPage, mapSimulatorsPage({ id: 0, documentId: "" }), "simulators-page");

export async function generateMetadata(): Promise<Metadata> {
  const page = await loadPage();
  return pageMetadata({
    title: page.seo.title ?? page.header.title,
    description:
      page.seo.description ??
      page.header.intro ??
      "Calcula la cuota de tu crédito o el rendimiento de tu depósito a plazo fijo.",
    path: PATH,
    image: page.seo.image?.src,
  });
}

export default async function SimulatorsPage() {
  const [page, rates] = await Promise.all([
    loadPage(),
    withFallback(getRatesConfig, RATES_UNAVAILABLE, "tasas"),
  ]);

  return (
    <>
      <div className="print:hidden">
        <PageHeader
          header={page.header}
          crumbs={[{ name: page.header.title, path: PATH }]}
          variant="plain"
        />
      </div>

      <section className="shell py-10 lg:py-14 print:py-0">
        {rates.available ? (
          <>
            {/* `useSearchParams` exige Suspense: el HTML estático lleva el esqueleto. */}
            <Suspense fallback={<SimulatorsSkeleton />}>
              <Simulators
                config={rates.config}
                creditHelp={
                  page.creditHelp ? <MarkdownProse source={page.creditHelp} /> : undefined
                }
                investmentHelp={
                  page.investmentHelp ? <MarkdownProse source={page.investmentHelp} /> : undefined
                }
              />
            </Suspense>
            <footer className="mt-12 flex flex-col gap-2 border-t border-surface-200 pt-6 text-caption text-ink-muted print:mt-6 print:text-[8pt]">
              {page.disclaimer ? (
                <MarkdownProse source={page.disclaimer} className="text-caption" />
              ) : null}
              <p>
                Tasas vigentes desde el {formatDate(rates.config.effectiveFrom)} · Fuente:{" "}
                {rates.config.source}.
              </p>
            </footer>
          </>
        ) : (
          <SimulatorUnavailable />
        )}
      </section>
    </>
  );
}

function SimulatorsSkeleton() {
  return (
    <div aria-hidden className="flex flex-col gap-10">
      <Skeleton className="h-10 w-80 max-w-full" />
      <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
        <Skeleton className="h-[34rem] lg:col-span-5" />
        <div className="flex flex-col gap-6 lg:col-span-7">
          <Skeleton className="h-40" />
          <Skeleton className="h-24" />
          <Skeleton className="h-72" />
        </div>
      </div>
    </div>
  );
}
