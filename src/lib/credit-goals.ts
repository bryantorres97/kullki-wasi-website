import type { IllustrationName } from "@/components/brand/illustrations";

export type CreditGoal = "negocio" | "vehiculo" | "personal" | "plazo-fijo";

/**
 * Para qué pide el socio el crédito. El CMS no tiene ese campo: los créditos se asignan por
 * slug. Un crédito nuevo que no figure aquí sigue saliendo en «Ver todos».
 */
export const CREDIT_GOALS: readonly {
  key: CreditGoal;
  label: string;
  illustration: IllustrationName;
  slugs: readonly string[];
}[] = [
  {
    key: "negocio",
    label: "Hacer crecer mi negocio",
    illustration: "growth",
    slugs: [
      "credi-avanza",
      "microcredito-minorista",
      "microcredito-acumulacion-simple",
      "microcredito-acumulacion-ampliada",
    ],
  },
  { key: "vehiculo", label: "Comprar un vehículo", illustration: "car", slugs: ["credi-auto"] },
  { key: "personal", label: "Gastos personales", illustration: "card", slugs: ["consumo"] },
  {
    key: "plazo-fijo",
    label: "Efectivo con mi plazo fijo",
    illustration: "coins",
    slugs: ["credi-efectivo", "credi-inversion"],
  },
];

/** Solo los objetivos que tienen algún crédito publicado: un botón sin resultados confunde. */
export function availableGoals(slugs: readonly string[]) {
  return CREDIT_GOALS.filter((goal) => goal.slugs.some((s) => slugs.includes(s)));
}

export function matchesGoal(slug: string, goal: CreditGoal | null): boolean {
  return goal === null || !!CREDIT_GOALS.find((g) => g.key === goal)?.slugs.includes(slug);
}
