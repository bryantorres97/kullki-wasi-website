"use client";

import { motion, type Variants } from "motion/react";
import { createContext, use, type ReactNode } from "react";

/**
 * Entrada en scroll: fade-up 16px, 400ms, ease-out, una sola vez. `RevealGroup` escalona a
 * sus `Reveal` hijos 60ms. Solo transform/opacity.
 *
 * El marcado es idéntico en servidor y cliente (no se ramifica con `useReducedMotion`, que
 * vale `null` al renderizar en el servidor y provocaría un desajuste de hidratación). Con
 * `prefers-reduced-motion` o sin JS, `[data-reveal]` se fuerza a su estado final por CSS
 * (`globals.css` y el `<noscript>` del layout).
 */

const EASE = [0.22, 1, 0.36, 1] as const;

const item: Variants = {
  hidden: { opacity: 0, y: 16 },
  shown: { opacity: 1, y: 0, transition: { duration: 0.4, ease: EASE } },
};

const group: Variants = {
  hidden: {},
  shown: { transition: { staggerChildren: 0.06 } },
};

const VIEWPORT = { once: true, margin: "0px 0px -10% 0px" } as const;

const InGroup = createContext(false);

export function Reveal({
  children,
  className,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "li" | "section";
}) {
  const inGroup = use(InGroup);
  const Comp = motion[as];
  // Dentro de un RevealGroup hereda el disparo del grupo; suelto, se dispara solo.
  const trigger = inGroup ? {} : { initial: "hidden", whileInView: "shown", viewport: VIEWPORT };
  return (
    <Comp data-reveal="" className={className} variants={item} {...trigger}>
      {children}
    </Comp>
  );
}

export function RevealGroup({
  children,
  className,
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "ul" | "ol";
}) {
  const Comp = motion[as];
  return (
    <InGroup value>
      <Comp
        className={className}
        variants={group}
        initial="hidden"
        whileInView="shown"
        viewport={VIEWPORT}
      >
        {children}
      </Comp>
    </InGroup>
  );
}
