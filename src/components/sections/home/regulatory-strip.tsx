import { CosedeBadge, SepsBadge } from "@/components/brand/badges";

/** Confianza regulatoria antes del cierre. El monto COSEDE llega de `site-settings`. */
export function RegulatoryStrip({ coverage }: { coverage?: string }) {
  return (
    <section aria-labelledby="regulacion" className="border-y border-surface-200 bg-surface-50">
      <div className="shell flex flex-col gap-6 py-10 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex max-w-md flex-col gap-1">
          <h2 id="regulacion" className="font-display text-xl font-bold text-ink">
            Tu dinero, protegido y supervisado
          </h2>
          <p className="text-ink-muted">
            {coverage
              ? `Tus depósitos están protegidos hasta ${coverage} por el Seguro de Depósitos.`
              : "Tus depósitos están protegidos por el Seguro de Depósitos."}
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <CosedeBadge coverage={coverage} />
          <SepsBadge />
        </div>
      </div>
    </section>
  );
}
