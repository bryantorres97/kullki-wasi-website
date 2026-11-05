import type { ReactNode } from "react";
import type { Feature } from "@/types/domain/shared";

/** Un paso numerado, para usar dentro de un `<ol>`. `children`: su acción, si tiene. */
export function StepCard({
  step,
  number,
  children,
}: {
  step: Feature;
  number: number;
  children?: ReactNode;
}) {
  return (
    <li className="flex flex-col items-start gap-4 rounded-lg border border-surface-200 bg-white p-7">
      <span
        aria-hidden
        className="flex size-10 items-center justify-center rounded-pill bg-accent-500 font-display text-lg font-extrabold text-ink tabular"
      >
        {number}
      </span>
      <h3 className="font-display text-xl font-bold text-ink">{step.title}</h3>
      {step.description ? <p className="text-ink-muted">{step.description}</p> : null}
      {children}
    </li>
  );
}
