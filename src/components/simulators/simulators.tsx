"use client";

import { Calculator, PiggyBank } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { RatesConfig } from "@/lib/finance/rates-config";
import {
  parseCreditParams,
  parseInvestmentParams,
  parseTab,
  simulatorQuery,
  type CreditParams,
  type InvestmentParams,
  type SimulatorTab,
} from "@/lib/simulator-params";
import { CreditSimulator } from "./credit-simulator";
import { InvestmentSimulator } from "./investment-simulator";

/** Espera antes de escribir la URL: arrastrar el deslizador no debe llenar el historial. */
const URL_DEBOUNCE_MS = 150;

/**
 * Pestañas Crédito / Inversión con el estado en la URL (`?tab=…&monto=…`), para que una
 * simulación se pueda compartir o recargar. El estado vive en React; la URL se actualiza con
 * `history.replaceState` (sin navegación ni scroll), que Next sincroniza con `useSearchParams`.
 */
export function Simulators({
  config,
  creditHelp,
  investmentHelp,
}: {
  config: RatesConfig;
  creditHelp?: ReactNode;
  investmentHelp?: ReactNode;
}) {
  const search = useSearchParams();
  const [tab, setTab] = useState<SimulatorTab>(() => parseTab(search));
  const [credit, setCredit] = useState<CreditParams>(() =>
    parseCreditParams(search, config.credit),
  );
  const [investment, setInvestment] = useState<InvestmentParams>(() =>
    parseInvestmentParams(search, config.investment),
  );

  useEffect(() => {
    const id = window.setTimeout(() => {
      const query = simulatorQuery(tab, credit, investment);
      if (`?${query}` !== window.location.search) {
        window.history.replaceState(null, "", `${window.location.pathname}?${query}`);
      }
    }, URL_DEBOUNCE_MS);
    return () => window.clearTimeout(id);
  }, [tab, credit, investment]);

  return (
    <Tabs value={tab} onValueChange={(v) => setTab(v as SimulatorTab)}>
      <TabsList aria-label="Tipo de simulador" className="print:hidden">
        <TabsTrigger value="credito">
          <Calculator aria-hidden className="size-5" />
          Crédito
        </TabsTrigger>
        <TabsTrigger value="inversion">
          <PiggyBank aria-hidden className="size-5" />
          Inversión a plazo fijo
        </TabsTrigger>
      </TabsList>
      <TabsContent value="credito" className="pt-8 lg:pt-10">
        <CreditSimulator
          credit={config.credit}
          params={credit}
          onChange={setCredit}
          help={creditHelp}
        />
      </TabsContent>
      <TabsContent value="inversion" className="pt-8 lg:pt-10">
        <InvestmentSimulator
          investment={config.investment}
          params={investment}
          onChange={setInvestment}
          help={investmentHelp}
        />
      </TabsContent>
    </Tabs>
  );
}
