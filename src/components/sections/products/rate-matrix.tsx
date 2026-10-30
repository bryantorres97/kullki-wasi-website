"use client";

import Link from "next/link";
import { useState } from "react";
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { investmentDayBandLabel, type InvestmentBands } from "@/lib/finance/rates-config";
import { formatRate } from "@/lib/format";
import { capitalBandLabel, matrixCell } from "@/lib/products";
import { cn } from "@/lib/utils/cn";

/**
 * Matriz capital × plazo. Al pasar el cursor o enfocar una tasa se resaltan su fila y su
 * columna y la barra superior describe la celda en palabras («USD 10.001 – 20.000 ·
 * 91 – 120 días · 6,00 %»). Cada tasa es un enlace al simulador con ese monto y plazo.
 *
 * Dentro del simulador (`onSelect`) las tasas son botones que eligen la celda, y `selected`
 * la marca como la de la simulación en curso.
 */
export function RateMatrix({
  bands,
  caption,
  selected,
  onSelect,
}: {
  bands: InvestmentBands;
  caption: string;
  selected?: { row: number; col: number };
  onSelect?: (cell: { row: number; col: number }) => void;
}) {
  const [hovered, setHovered] = useState<{ row: number; col: number } | null>(null);
  const active = hovered ?? selected ?? null;
  const setActive = setHovered;
  const activeCell = active ? matrixCell(bands, active.row, active.col) : undefined;

  return (
    <div className="flex flex-col gap-4">
      <p
        aria-live="polite"
        className="flex min-h-12 items-center rounded-md bg-brand-900 px-5 py-3 font-display text-sm font-semibold text-white"
      >
        {activeCell ? (
          <>
            <span className="tabular">{activeCell.description}</span>
            <span className="ml-auto hidden pl-4 text-accent-500 sm:inline">
              {onSelect ? "Tasa aplicada" : "Simular este plazo →"}
            </span>
          </>
        ) : (
          <span className="text-white/80">Elige una tasa para ver el detalle y simularla.</span>
        )}
      </p>
      <Table caption={caption} onMouseLeave={() => setActive(null)}>
        <TableHead>
          <TableRow>
            <TableHeader scope="col" className="sticky left-0 bg-brand-50">
              Monto <span className="sr-only">por plazo</span>
            </TableHeader>
            {bands.daysFrom.map((_, col) => (
              <TableHeader
                key={col}
                scope="col"
                numeric
                className={cn(active?.col === col && "bg-accent-500 text-ink")}
              >
                {investmentDayBandLabel(bands, col)}
              </TableHeader>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {bands.capitalFrom.map((_, row) => (
            <TableRow key={row}>
              <TableHeader
                scope="row"
                className={cn(
                  "sticky left-0 bg-white text-sm tracking-normal normal-case",
                  active?.row === row && "bg-accent-500 text-ink",
                )}
              >
                {capitalBandLabel(bands, row)}
              </TableHeader>
              {bands.daysFrom.map((_, col) => {
                const cell = matrixCell(bands, row, col);
                const isActive = active?.row === row && active?.col === col;
                const inCross = active && (active.row === row || active.col === col);
                return (
                  <td
                    key={col}
                    className={cn(
                      "p-0 text-right transition-colors",
                      inCross && "bg-brand-50",
                      isActive && "bg-brand-600",
                    )}
                  >
                    {cell ? (
                      onSelect ? (
                        <button
                          type="button"
                          onClick={() => onSelect({ row, col })}
                          onMouseEnter={() => setActive({ row, col })}
                          onFocus={() => setActive({ row, col })}
                          onBlur={() => setActive(null)}
                          aria-pressed={selected?.row === row && selected?.col === col}
                          aria-label={cell.description}
                          className={cellClass(isActive)}
                        >
                          {formatRate(cell.rate)} %
                        </button>
                      ) : (
                        <Link
                          href={cell.href}
                          onMouseEnter={() => setActive({ row, col })}
                          onFocus={() => setActive({ row, col })}
                          onBlur={() => setActive(null)}
                          aria-label={`${cell.description}. Simular este plazo`}
                          className={cellClass(isActive)}
                        >
                          {formatRate(cell.rate)} %
                        </Link>
                      )
                    ) : (
                      <span className="block px-4 py-3 text-ink-muted">—</span>
                    )}
                  </td>
                );
              })}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}

const cellClass = (isActive: boolean) =>
  cn(
    "block w-full px-4 py-3 text-right font-semibold whitespace-nowrap tabular focus-visible:focus-ring focus-visible:outline-none",
    isActive ? "text-white" : "text-ink hover:text-brand-700",
  );
