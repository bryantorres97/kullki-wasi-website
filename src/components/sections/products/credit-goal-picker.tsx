"use client";

import { useState } from "react";
import { Illustration } from "@/components/brand/illustrations";
import { CreditCard } from "@/components/sections/products/credit-components";
import { availableGoals, matchesGoal, type CreditGoal } from "@/lib/credit-goals";
import { cn } from "@/lib/utils/cn";
import type { Product } from "@/types/domain/product";

/** «¿Para qué lo necesitas?»: objetivos ilustrados que filtran las tarjetas de crédito. */
export function CreditGoalPicker({ products }: { products: Product[] }) {
  const [goal, setGoal] = useState<CreditGoal | null>(null);
  const goals = availableGoals(products.map((p) => p.slug));
  const shown = products.filter((p) => matchesGoal(p.slug, goal));

  return (
    <div className="flex flex-col gap-8">
      {goals.length > 1 ? (
        <div className="flex flex-col gap-4">
          <p id="objetivo-credito" className="font-display text-lg font-bold text-ink">
            ¿Para qué lo necesitas?
          </p>
          <div
            role="group"
            aria-labelledby="objetivo-credito"
            className="grid grid-cols-2 gap-3 md:grid-cols-[repeat(auto-fit,minmax(0,1fr))]"
          >
            {goals.map((g) => {
              const active = goal === g.key;
              return (
                <button
                  key={g.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setGoal(active ? null : g.key)}
                  className={cn(
                    "group flex flex-col items-center gap-2 rounded-lg border-2 p-4 text-center font-display font-semibold transition-[border-color,background-color,box-shadow] focus-visible:focus-ring",
                    active
                      ? "text-brand-900 border-brand-600 bg-brand-50 shadow-card"
                      : "border-surface-200 bg-white text-ink hover:border-brand-600",
                  )}
                >
                  <Illustration name={g.illustration} className="size-16" />
                  {g.label}
                </button>
              );
            })}
          </div>
          {goal ? (
            <button
              type="button"
              onClick={() => setGoal(null)}
              className="self-start rounded-sm font-display text-sm font-semibold text-brand-700 underline underline-offset-4 focus-visible:focus-ring"
            >
              Ver todos los créditos
            </button>
          ) : null}
        </div>
      ) : null}

      <ul aria-live="polite" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((product) => (
          <li key={product.slug} className="motion-safe:animate-pop-in">
            <CreditCard product={product} />
          </li>
        ))}
      </ul>
    </div>
  );
}
