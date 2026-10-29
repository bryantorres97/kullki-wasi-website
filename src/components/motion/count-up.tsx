"use client";

import { animate, useInView, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { formatStatNumber, parseStatValue } from "@/lib/utils/stat-value";

/**
 * Contador para cifras institucionales («50.000», «$120,5», «24/7»). Solo anima lo que
 * `parseStatValue` reconoce como número; el resto se muestra tal cual. 1,2 s, una vez.
 *
 * El HTML del servidor trae ya la cifra final: sin JS, en buscadores y con
 * `prefers-reduced-motion` se ve el dato correcto, nunca un 0.
 */
export function CountUp({ value, className }: { value: string; className?: string }) {
  const parsed = parseStatValue(value);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -10% 0px" });
  const reduce = useReducedMotion();
  const [display, setDisplay] = useState<string | null>(null);

  useEffect(() => {
    if (parsed.kind !== "numeric" || reduce || !inView) return;
    const controls = animate(0, parsed.value, {
      duration: 1.2,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (v) => setDisplay(formatStatNumber(v, parsed.fractionDigits)),
      onComplete: () => setDisplay(null),
    });
    return () => controls.stop();
    // `parsed` se deriva de `value`; depender de `value` evita reiniciar en cada render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [inView, reduce, value]);

  if (parsed.kind === "literal") return <span className={className}>{parsed.text}</span>;

  const final = formatStatNumber(parsed.value, parsed.fractionDigits);
  return (
    <span ref={ref} className={className}>
      {/* El lector de pantalla lee siempre el valor final, no los intermedios. */}
      <span aria-hidden className="tabular">
        {parsed.prefix}
        {display ?? final}
        {parsed.suffix}
      </span>
      <span className="sr-only">
        {parsed.prefix}
        {final}
        {parsed.suffix}
      </span>
    </span>
  );
}
