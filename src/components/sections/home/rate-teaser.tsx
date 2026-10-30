import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Eyebrow } from "@/components/brand/eyebrow";
import { RateSeal } from "@/components/brand/rate-seal";
import { productHref } from "@/config/routes";
import { cheapestCredit } from "@/lib/home";
import type { RatesResult } from "@/types/domain/rates";
import { MiniCreditSimulator } from "./mini-credit-simulator";

const rate = new Intl.NumberFormat("es-EC", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const date = new Intl.DateTimeFormat("es-EC", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

/**
 * «Tasa del mes» + mini-simulador. Cifra y límites salen del `RatesConfig` validado; si las
 * tasas no están disponibles no se muestra ninguna cifra, solo el camino a los créditos.
 */
export function RateTeaser({ rates }: { rates: RatesResult }) {
  const product = rates.available ? cheapestCredit(rates.config) : undefined;

  if (!rates.available || !product) {
    return (
      <section aria-labelledby="tasa-del-mes" className="bg-brand-700 py-16 text-white">
        <div className="shell flex flex-col items-start gap-4 md:flex-row md:items-center md:justify-between">
          <h2 id="tasa-del-mes" className="text-display-sm">
            Encuentra el crédito que se ajusta a tus planes
          </h2>
          <Link
            href="/productos/creditos"
            className="inline-flex h-12 items-center gap-2 rounded-pill bg-accent-500 px-6 font-display font-semibold text-ink hover:bg-accent-600 focus-visible:focus-ring"
          >
            Ver créditos
            <ArrowRight aria-hidden className="size-4" />
          </Link>
        </div>
      </section>
    );
  }

  const { config } = rates;

  return (
    <section
      aria-labelledby="tasa-del-mes"
      className="relative isolate overflow-hidden bg-brand-gradient text-white"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 pattern-chumbi-dark opacity-50"
      />
      <div className="shell grid gap-12 section-y lg:grid-cols-[1fr_minmax(0,28rem)] lg:items-center lg:gap-20">
        <div className="flex flex-col gap-6">
          <Eyebrow tone="light">Tasa del mes</Eyebrow>
          <h2 id="tasa-del-mes" className="text-display-lg">
            {product.label}
          </h2>
          <RateSeal
            size="lg"
            prefix="Desde"
            value={rate.format(product.annualRate)}
            suffix="%"
            label="Tasa de interés nominal anual"
          />
          <p className="max-w-lg text-body-lg text-white/90">
            Montos de {money(product.minAmount)} a {money(product.maxAmount)}, con plazos de hasta{" "}
            {product.maxTermMonths} meses. Calcula tu cuota y compárala sin compromiso.
          </p>
          <Link
            href={productHref("credit", product.slug)}
            className="group inline-flex items-center gap-2 self-start rounded-sm font-display font-semibold text-accent-500 underline-offset-4 hover:underline focus-visible:focus-ring"
          >
            Conocer {product.label}
            <ArrowRight
              aria-hidden
              className="size-4 transition-transform group-hover:translate-x-0.5"
            />
          </Link>
        </div>

        <div className="flex flex-col gap-3">
          <MiniCreditSimulator product={product} credit={config.credit} />
          <p className="text-caption text-white/80">
            Cálculo referencial. Tasa vigente desde el {date.format(new Date(config.effectiveFrom))}
            {config.source ? ` · ${config.source}` : ""}.
          </p>
        </div>
      </div>
    </section>
  );
}

const usd = new Intl.NumberFormat("es-EC", { maximumFractionDigits: 0 });
const money = (n: number) => `USD ${usd.format(n)}`;
