"use client";

import { Info } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import type { AmortizationRow } from "@/lib/finance/amortization";
import { formatUsd } from "@/lib/format";
import { cn } from "@/lib/utils/cn";

const usd = (n: number) => formatUsd(Math.max(n, 0), true);

/** Agrupa las cuotas por años (12 por grupo). */
export function byYear(rows: AmortizationRow[]): AmortizationRow[][] {
  const years: AmortizationRow[][] = [];
  for (let i = 0; i < rows.length; i += 12) years.push(rows.slice(i, i + 12));
  return years;
}

const th =
  "px-3 py-2.5 text-right font-display text-xs font-semibold tracking-wider whitespace-nowrap uppercase first:text-left";
const td = "px-3 py-2 text-right whitespace-nowrap tabular first:text-left";

function Rows({ rows, compact }: { rows: AmortizationRow[]; compact: boolean }) {
  return (
    <tbody className="[&>tr:nth-child(even)]:bg-surface-50">
      {rows.map((r) => (
        <tr key={r.month} className="border-b border-surface-200 last:border-b-0">
          <th scope="row" className={cn(td, "font-semibold")}>
            {r.month}
          </th>
          <td className={cn(td, "font-semibold text-brand-700")}>{usd(r.cuota)}</td>
          {compact ? null : (
            <>
              <td className={td}>{usd(r.capital)}</td>
              <td className={td}>{usd(r.interest)}</td>
              <td className={td}>{usd(r.seguro)}</td>
            </>
          )}
          <td className={td}>{usd(r.balance)}</td>
          {compact ? (
            <td className="px-2 py-1 text-right">
              <RowDetail row={r} />
            </td>
          ) : null}
        </tr>
      ))}
    </tbody>
  );
}

function Head({ compact }: { compact: boolean }) {
  return (
    <thead className="sticky top-0 bg-brand-50 text-brand-700">
      <tr>
        <th scope="col" className={th}>
          Nº
        </th>
        <th scope="col" className={th}>
          Cuota
        </th>
        {compact ? null : (
          <>
            <th scope="col" className={th}>
              Capital
            </th>
            <th scope="col" className={th}>
              Interés
            </th>
            <th scope="col" className={th}>
              Seguro
            </th>
          </>
        )}
        <th scope="col" className={th}>
          Saldo
        </th>
        {compact ? (
          <th scope="col" className={th}>
            <span className="sr-only">Detalle</span>
          </th>
        ) : null}
      </tr>
    </thead>
  );
}

function RowDetail({ row }: { row: AmortizationRow }) {
  return (
    <Dialog>
      <DialogTrigger
        aria-label={`Detalle de la cuota ${row.month}`}
        className="inline-flex size-9 items-center justify-center rounded-full text-brand-600 hover:bg-brand-50 focus-visible:focus-ring"
      >
        <Info aria-hidden className="size-4" />
      </DialogTrigger>
      <DialogContent title={`Cuota ${row.month}`}>
        <dl className="grid grid-cols-2 gap-4 text-sm">
          {[
            ["Cuota", row.cuota],
            ["Capital", row.capital],
            ["Interés", row.interest],
            ["Seguro de desgravamen", row.seguro],
            ["Saldo después del pago", row.balance],
          ].map(([label, value]) => (
            <div key={label as string}>
              <dt className="text-ink-muted">{label}</dt>
              <dd className="font-display text-lg font-bold tabular">{usd(value as number)}</dd>
            </div>
          ))}
        </dl>
      </DialogContent>
    </Dialog>
  );
}

/**
 * Tabla de amortización. En pantalla, por años en acordeón (el primero abierto); en móvil,
 * solo Nº · Cuota · Saldo con detalle por fila. Al imprimir, la tabla completa sin acordeón.
 */
export function AmortizationTable({ rows, caption }: { rows: AmortizationRow[]; caption: string }) {
  const years = byYear(rows);
  return (
    <>
      <Accordion type="multiple" defaultValue={["a0"]} className="print:hidden">
        {years.map((year, i) => (
          <AccordionItem key={i} value={`a${i}`}>
            <AccordionTrigger className="text-base">
              <span>
                Año {i + 1}{" "}
                <span className="font-sans text-sm font-normal text-ink-muted">
                  · cuotas {year[0]!.month} a {year[year.length - 1]!.month}
                </span>
              </span>
            </AccordionTrigger>
            <AccordionContent>
              <div className="overflow-x-auto rounded-md border border-surface-200">
                <table className="hidden w-full border-collapse text-sm md:table">
                  <caption className="sr-only">{`${caption}. Año ${i + 1}`}</caption>
                  <Head compact={false} />
                  <Rows rows={year} compact={false} />
                </table>
                <table className="w-full border-collapse text-sm md:hidden">
                  <caption className="sr-only">{`${caption}. Año ${i + 1}`}</caption>
                  <Head compact />
                  <Rows rows={year} compact />
                </table>
              </div>
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>

      <table className="hidden w-full border-collapse text-[9pt] print:table">
        <caption className="pb-2 text-left font-display font-bold">{caption}</caption>
        <Head compact={false} />
        <Rows rows={rows} compact={false} />
      </table>
    </>
  );
}
