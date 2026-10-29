"use client";

import { useState } from "react";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";

const money = new Intl.NumberFormat("es-EC", { maximumFractionDigits: 0 });

/** Patrón de los simuladores: deslizador como atajo + campo numérico como vía exacta. */
export function SliderDemo() {
  const [amount, setAmount] = useState(5000);
  return (
    <div className="grid gap-4 sm:grid-cols-[1fr_12rem] sm:items-end">
      <Field label="Monto del crédito" hint="Entre USD 500 y USD 50.000">
        <Slider
          min={500}
          max={50000}
          step={100}
          value={[amount]}
          onValueChange={([v]) => setAmount(v ?? 500)}
          valueText={`USD ${money.format(amount)}`}
        />
      </Field>
      <Field label="Monto exacto">
        <Input
          type="number"
          inputMode="numeric"
          min={500}
          max={50000}
          prefix="USD"
          value={amount}
          onChange={(e) => setAmount(Number(e.target.value))}
        />
      </Field>
    </div>
  );
}
